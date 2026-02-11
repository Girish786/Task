/**
 * Infrastructure Layer: WebSocket Manager
 * Handles all WebSocket operations with exponential backoff reconnection
 */

import {
  WebSocketMessage,
  CRYPTO_PAIRS,
  ReconnectionConfig,
  DEFAULT_RECONNECTION_CONFIG,
} from "../../domain/models/Ticker";

export type OnMessageCallback = (message: WebSocketMessage) => void;
export type OnConnectCallback = () => void;
export type OnDisconnectCallback = () => void;
export type OnErrorCallback = (error: any) => void;

export interface IWebSocketManager {
  connect(): Promise<void>;
  disconnect(): void;
  isConnected(): boolean;
  subscribe(pairs: string[]): void;
  unsubscribe(pairs: string[]): void;
  onMessage(callback: OnMessageCallback): void;
  onConnect(callback: OnConnectCallback): void;
  onDisconnect(callback: OnDisconnectCallback): void;
  onError(callback: OnErrorCallback): void;
}

export class WebSocketManager implements IWebSocketManager {
  private ws: WebSocket | null = null;
  private url: string = "wss://stream.binance.com:9443/ws";
  private messageCallbacks: OnMessageCallback[] = [];
  private connectCallbacks: OnConnectCallback[] = [];
  private disconnectCallbacks: OnDisconnectCallback[] = [];
  private errorCallbacks: OnErrorCallback[] = [];
  private reconnectionAttempts: number = 0;
  private reconnectionConfig: ReconnectionConfig;
  private reconnectionTimeout: NodeJS.Timeout | null = null;
  private isManuallyDisconnected: boolean = false;
  private messageId: number = 1;
  private subscribedPairs: Set<string> = new Set();

  constructor(config?: Partial<ReconnectionConfig>) {
    this.reconnectionConfig = {
      ...DEFAULT_RECONNECTION_CONFIG,
      ...config,
    };
  }

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.ws) {
        resolve();
        return;
      }

      try {
        this.isManuallyDisconnected = false;
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          console.log("[WebSocket] Connected");
          this.reconnectionAttempts = 0;
          this.subscribeToDefaultPairs();
          this.connectCallbacks.forEach((cb) => cb());
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data);
            this.messageCallbacks.forEach((cb) => cb(message));
          } catch (error) {
            console.error("[WebSocket] Failed to parse message:", error);
          }
        };

        this.ws.onerror = (error) => {
          console.error("[WebSocket] Error:", error);
          this.errorCallbacks.forEach((cb) => cb(error));
          reject(error);
        };

        this.ws.onclose = () => {
          console.log("[WebSocket] Disconnected");
          this.ws = null;
          this.disconnectCallbacks.forEach((cb) => cb());

          if (!this.isManuallyDisconnected) {
            this.attemptReconnection();
          }
        };
      } catch (error) {
        console.error("[WebSocket] Failed to create WebSocket:", error);
        reject(error);
      }
    });
  }

  private attemptReconnection(): void {
    if (this.reconnectionAttempts >= this.reconnectionConfig.maxRetries) {
      console.error(
        "[WebSocket] Max reconnection attempts reached. Giving up."
      );
      this.errorCallbacks.forEach((cb) =>
        cb(new Error("Max reconnection attempts reached"))
      );
      return;
    }

    const delayMs = Math.min(
      this.reconnectionConfig.initialDelayMs *
        Math.pow(this.reconnectionConfig.backoffMultiplier, this.reconnectionAttempts),
      this.reconnectionConfig.maxDelayMs
    );

    this.reconnectionAttempts++;

    console.log(
      `[WebSocket] Attempting reconnection (${this.reconnectionAttempts}/${this.reconnectionConfig.maxRetries}) after ${delayMs}ms`
    );

    this.reconnectionTimeout = setTimeout(() => {
      this.connect().catch((error) => {
        console.error("[WebSocket] Reconnection failed:", error);
      });
    }, delayMs);
  }

  disconnect(): void {
    this.isManuallyDisconnected = true;
    this.subscribedPairs.clear();

    if (this.reconnectionTimeout) {
      clearTimeout(this.reconnectionTimeout);
      this.reconnectionTimeout = null;
    }

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  subscribe(pairs: string[]): void {
    if (!this.isConnected()) {
      console.warn("[WebSocket] Cannot subscribe: WebSocket not connected");
      return;
    }

    const newPairs = pairs.filter((p) => !this.subscribedPairs.has(p));
    if (newPairs.length === 0) return;

    const subscriptionStreams = newPairs.map((pair) => `${pair}@ticker`);
    newPairs.forEach((p) => this.subscribedPairs.add(p));

    const payload = {
      method: "SUBSCRIBE",
      params: subscriptionStreams,
      id: this.messageId++,
    };

    try {
      this.ws!.send(JSON.stringify(payload));
      console.log("[WebSocket] Subscribed to:", subscriptionStreams);
    } catch (error) {
      console.error("[WebSocket] Failed to subscribe:", error);
    }
  }

  unsubscribe(pairs: string[]): void {
    if (!this.isConnected()) {
      console.warn("[WebSocket] Cannot unsubscribe: WebSocket not connected");
      return;
    }

    const unsubscribeStreams = pairs.map((pair) => `${pair}@ticker`);
    pairs.forEach((p) => this.subscribedPairs.delete(p));

    const payload = {
      method: "UNSUBSCRIBE",
      params: unsubscribeStreams,
      id: this.messageId++,
    };

    try {
      this.ws!.send(JSON.stringify(payload));
      console.log("[WebSocket] Unsubscribed from:", unsubscribeStreams);
    } catch (error) {
      console.error("[WebSocket] Failed to unsubscribe:", error);
    }
  }

  onMessage(callback: OnMessageCallback): void {
    this.messageCallbacks.push(callback);
  }

  onConnect(callback: OnConnectCallback): void {
    this.connectCallbacks.push(callback);
  }

  onDisconnect(callback: OnDisconnectCallback): void {
    this.disconnectCallbacks.push(callback);
  }

  onError(callback: OnErrorCallback): void {
    this.errorCallbacks.push(callback);
  }

  private subscribeToDefaultPairs(): void {
    this.subscribe(CRYPTO_PAIRS);
  }
}

// Singleton instance
let wsManagerInstance: WebSocketManager | null = null;

export function getWebSocketManager(): WebSocketManager {
  if (!wsManagerInstance) {
    wsManagerInstance = new WebSocketManager();
  }
  return wsManagerInstance;
}
