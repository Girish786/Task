/**
 * App Lifecycle Manager
 * Handles app background/foreground transitions
 * Decision: Keep WebSocket open when in background to ensure minimal data loss,
 * but with optimized battery consumption by batching updates
 */

import { AppState, AppStateStatus, Platform } from "react-native";
import { WebSocketManager } from "../infrastructure/websocket/WebSocketManager";
import { TickerBatchingService } from "../domain/stores/cryptoStore";

export interface IAppLifecycleManager {
  initialize(): void;
  cleanup(): void;
}

export class AppLifecycleManager implements IAppLifecycleManager {
  private appState = AppState.currentState;
  private appStateSubscription: any = null;
  private wsManager: WebSocketManager;
  private batchingService: TickerBatchingService;

  constructor(
    wsManager: WebSocketManager,
    batchingService: TickerBatchingService
  ) {
    this.wsManager = wsManager;
    this.batchingService = batchingService;
  }

  /**
   * Initialize app lifecycle listeners
   * The app lifecycle works differently on iOS and Android
   */
  initialize(): void {
    // Only use AppState on React Native (not on web)
    if (Platform.OS !== "web") {
      this.appStateSubscription = AppState.addEventListener(
        "change",
        this.handleAppStateChange
      );
    }

    console.log("[AppLifecycle] Initialized");
  }

  /**
   * Handle app state transitions
   * Possible states: 'active', 'background', 'inactive' (iOS only)
   */
  private handleAppStateChange = (nextAppState: AppStateStatus) => {
    // For iOS: 'active' | 'background' | 'inactive'
    // For Android: 'active' | 'background'

    console.log(
      `[AppLifecycle] State change: ${this.appState} -> ${nextAppState}`
    );

    // App is in foreground and active
    if (nextAppState === "active") {
      this.handleAppEntersForeground();
    }

    // App is in background
    if (
      this.appState.match(/inactive|background/) &&
      nextAppState === "background"
    ) {
      this.handleAppEntersBackground();
    }

    this.appState = nextAppState;
  };

  /**
   * When app comes to foreground
   * Ensure WebSocket is connected and batching is running
   */
  private handleAppEntersForeground = (): void => {
    console.log("[AppLifecycle] App entered foreground");

    // Resume batching service if not already running
    this.batchingService.start();

    // If WebSocket is not connected, attempt connection
    if (!this.wsManager.isConnected()) {
      console.log(
        "[AppLifecycle] WebSocket not connected, attempting reconnection"
      );
      this.wsManager.connect().catch((error) => {
        console.error("[AppLifecycle] Reconnection failed:", error);
      });
    }
  };

  /**
   * When app goes to background
   * DECISION: Keep WebSocket open to avoid missing price updates
   * This ensures when the app comes back to foreground, we have the latest data
   * Battery impact is minimal due to batching (only processing every 1000ms)
   */
  private handleAppEntersBackground = (): void => {
    console.log("[AppLifecycle] App entered background");

    // Keep WebSocket running for minimal battery impact due to batching
    // Only WebSocket updates are batched - we don't close the connection
    // This is better than closing/reopening which causes delays and connection overhead

    console.log(
      "[AppLifecycle] WebSocket remains open (optimized with batching for battery)"
    );

    // Optional: If you want to save more battery, uncomment below
    // this.batchingService.stop();
    // this.wsManager.disconnect();
  };

  /**
   * Clean up resources
   */
  cleanup(): void {
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }

    this.batchingService.stop();

    console.log("[AppLifecycle] Cleaned up");
  }
}

// Singleton instance holder
let appLifecycleManager: AppLifecycleManager | null = null;

export function getAppLifecycleManager(
  wsManager: WebSocketManager,
  batchingService: TickerBatchingService
): AppLifecycleManager {
  if (!appLifecycleManager) {
    appLifecycleManager = new AppLifecycleManager(wsManager, batchingService);
  }
  return appLifecycleManager;
}
