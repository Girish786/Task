/**
 * Domain Layer: Zustand Store
 * Manages crypto ticker state with batching to prevent UI thrashing
 * UI only re-renders every 1000ms even though WebSocket data arrives every 250-500ms
 */

import { create } from "zustand";
import { TickerData, TickerUpdate, CRYPTO_PAIRS } from "../models/Ticker";

export interface CryptoStore {
  // State
  tickers: Map<string, TickerData>;
  priceChanges: Map<string, TickerUpdate>;
  isConnected: boolean;
  error: string | null;
  lastUpdate: number;

  // Actions
  setTicker: (symbol: string, data: TickerData) => void;
  setPriceChange: (symbol: string, change: TickerUpdate) => void;
  setConnected: (connected: boolean) => void;
  setError: (error: string | null) => void;
  resetBatch: () => void;
  initializeTickers: () => void;
  getTicker: (symbol: string) => TickerData | undefined;
  getAllTickers: () => TickerData[];
  getPriceChange: (symbol: string) => TickerUpdate | undefined;
}

// Store creation - using immer middleware by default in create function
export const useCryptoStore = create<CryptoStore>((set, get) => ({
  // Initial State
  tickers: new Map(),
  priceChanges: new Map(),
  isConnected: false,
  error: null,
  lastUpdate: Date.now(),

  // Actions
  setTicker: (symbol: string, data: TickerData) => {
    set((state) => {
      const newTickers = new Map(state.tickers);
      newTickers.set(symbol, data);
      return {
        tickers: newTickers,
        lastUpdate: Date.now(),
      };
    });
  },

  setPriceChange: (symbol: string, change: TickerUpdate) => {
    set((state) => {
      const newChanges = new Map(state.priceChanges);
      newChanges.set(symbol, change);
      return {
        priceChanges: newChanges,
      };
    });
  },

  setConnected: (connected: boolean) => {
    set({ isConnected: connected });
  },

  setError: (error: string | null) => {
    set({ error });
  },

  resetBatch: () => {
    set((state) => {
      const newChanges = new Map(state.priceChanges);
      newChanges.clear();
      return {
        priceChanges: newChanges,
      };
    });
  },

  initializeTickers: () => {
    set((state) => {
      const newTickers = new Map(state.tickers);
      CRYPTO_PAIRS.forEach((pair) => {
        if (!newTickers.has(pair)) {
          newTickers.set(pair, {
            symbol: pair,
            price: "0",
            priceChangePercent: "0",
            highPrice: "0",
            lowPrice: "0",
            volume: "0",
            quoteAssetVolume: "0",
            openPrice: "0",
            timestamp: Date.now(),
          });
        }
      });
      return { tickers: newTickers };
    });
  },

  getTicker: (symbol: string) => {
    return get().tickers.get(symbol);
  },

  getAllTickers: () => {
    const state = get();
    // Return tickers in a consistent order
    return CRYPTO_PAIRS.map((pair) => state.tickers.get(pair)).filter(
      (ticker) => ticker !== undefined
    ) as TickerData[];
  },

  getPriceChange: (symbol: string) => {
    return get().priceChanges.get(symbol);
  },
}));

/**
 * Batching Service
 * Ensures UI only re-renders every 1000ms despite frequent WebSocket updates
 * This prevents "UI thrashing" from constant re-renders
 */

export class TickerBatchingService {
  private batchInterval: NodeJS.Timeout | null = null;
  private readonly BATCH_INTERVAL_MS = 1000; // 1 second

  start(): void {
    if (this.batchInterval) return;

    this.batchInterval = setInterval(() => {
      // Clear accumulated price changes to trigger a single UI update
      useCryptoStore.getState().resetBatch();
    }, this.BATCH_INTERVAL_MS);
  }

  stop(): void {
    if (this.batchInterval) {
      clearInterval(this.batchInterval);
      this.batchInterval = null;
    }
  }

  /**
   * Process incoming WebSocket message and update store
   * Multiple messages arrive (every 250-500ms), but UI only updates every 1000ms
   */
  processTickerUpdate(
    symbol: string,
    price: string,
    priceChangePercent: string,
    openPrice: string,
    highPrice: string,
    lowPrice: string,
    volume: string,
    quoteAssetVolume: string
  ): void {
    const state = useCryptoStore.getState();
    const currentTicker = state.getTicker(symbol.toLowerCase());
    const previousPrice = currentTicker?.price ?? price;

    const tickerData: TickerData = {
      symbol: symbol.toLowerCase(),
      price,
      priceChangePercent,
      openPrice,
      highPrice,
      lowPrice,
      volume,
      quoteAssetVolume,
      timestamp: Date.now(),
    };

    // Update ticker data (this queues for store update)
    state.setTicker(symbol.toLowerCase(), tickerData);

    // Track price change direction for animation
    const changeAmount = (
      parseFloat(price) - parseFloat(previousPrice)
    ).toString();
    const isIncreasing = parseFloat(changeAmount) >= 0;

    const priceChange: TickerUpdate = {
      symbol: symbol.toLowerCase(),
      data: tickerData,
      previousPrice,
      isIncreasing,
      changeAmount,
    };

    // Store price change info for animation (will be cleared every 1000ms)
    state.setPriceChange(symbol.toLowerCase(), priceChange);
  }
}

// Singleton instance
let batchingService: TickerBatchingService | null = null;

export function getBatchingService(): TickerBatchingService {
  if (!batchingService) {
    batchingService = new TickerBatchingService();
  }
  return batchingService;
}
