/**
 * Domain Model: Ticker
 * Represents a cryptocurrency trading pair
 */

export interface TickerData {
  symbol: string; // e.g., "btcusdt", "ethusdt"
  price: string;
  priceChangePercent: string;
  highPrice: string;
  lowPrice: string;
  volume: string;
  quoteAssetVolume: string;
  openPrice: string;
  timestamp: number;
}

export interface TickerUpdate {
  symbol: string;
  data: TickerData;
  previousPrice?: string;
  isIncreasing: boolean;
  changeAmount: string;
}

export interface WebSocketMessage {
  stream: string;
  data: {
    e: string; // event type
    E: number; // event time
    s: string; // symbol
    c: string; // last price (close)
    o: string; // open price
    h: string; // high price
    l: string; // low price
    v: string; // total traded base asset volume
    q: string; // total traded quote asset volume
    P: string; // price change percent
    [key: string]: any;
  };
}

export interface ReconnectionConfig {
  maxRetries: number;
  initialDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
}

export const CRYPTO_PAIRS = [
  "btcusdt",
  "ethusdt",
  "solusdt",
  "xrpusdt",
  "adausdt",
  "dogusdt",
  "linkusdt",
  "avaxusdt",
  "bnbusdt",
  "opusdt",
];

export const DEFAULT_RECONNECTION_CONFIG: ReconnectionConfig = {
  maxRetries: 10,
  initialDelayMs: 1000,
  maxDelayMs: 30000,
  backoffMultiplier: 2,
};
