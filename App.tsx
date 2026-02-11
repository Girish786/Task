/**
 * High-Frequency Crypto Pulse
 * Real-time cryptocurrency price tracking with WebSocket
 * Clean Architecture: Infrastructure | Domain | Presentation
 */

import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import { getWebSocketManager } from './src/infrastructure/websocket/WebSocketManager';
import { useCryptoStore, getBatchingService } from './src/domain/stores/cryptoStore';
import { getAppLifecycleManager } from './src/utils/AppLifecycleManager';
import { HomeScreen } from './src/presentation/screens/HomeScreen';
import { WebSocketMessage } from './src/domain/models/Ticker';

/**
 * Root App Component
 * Initializes WebSocket, state management, and lifecycle management
 */
function App() {
  const wsManager = getWebSocketManager();
  const batchingService = getBatchingService();
  const setConnected = useCryptoStore((state) => state.setConnected);
  const setError = useCryptoStore((state) => state.setError);
  const initializeTickers = useCryptoStore((state) => state.initializeTickers);

  /**
   * Setup WebSocket connection and event handlers
   */
  useEffect(() => {
    // Initialize tickers in store
    initializeTickers();

    // Set up WebSocket event handlers
    wsManager.onConnect(() => {
      console.log('[App] WebSocket connected');
      setConnected(true);
      setError(null);
    });

    wsManager.onDisconnect(() => {
      console.log('[App] WebSocket disconnected');
      setConnected(false);
    });

    wsManager.onError((error) => {
      console.error('[App] WebSocket error:', error);
      setError(error?.message || 'WebSocket error occurred');
    });

    /**
     * Handle incoming WebSocket messages
     * Raw messages arrive every 250-500ms, but batching ensures
     * UI only updates every 1000ms to prevent UI thrashing
     */
    wsManager.onMessage((message: WebSocketMessage) => {
      const { stream, data } = message;

      if (data && data.s) {
        const symbol = data.s.toLowerCase();

        // Process ticker update through batching service
        // This updates state and stores price change info for animation
        batchingService.processTickerUpdate(
          symbol,
          data.c || '0', // close price
          data.P || '0', // price change percent
          data.o || '0', // open price
          data.h || '0', // high price
          data.l || '0', // low price
          data.v || '0', // volume
          data.q || '0' // quote asset volume
        );
      }
    });

    // Initialize batching service (batches updates every 1000ms)
    batchingService.start();

    // Connect to WebSocket
    wsManager.connect().catch((error) => {
      console.error('[App] Failed to connect:', error);
      setError('Failed to connect to live prices');
    });

    // Cleanup on unmount
    return () => {
      batchingService.stop();
    };
  }, [wsManager, batchingService, setConnected, setError, initializeTickers]);

  /**
   * Setup app lifecycle management
   * Handles background/foreground transitions
   */
  useEffect(() => {
    const appLifecycleManager = getAppLifecycleManager(
      wsManager,
      batchingService
    );
    appLifecycleManager.initialize();

    return () => {
      appLifecycleManager.cleanup();
    };
  }, [wsManager, batchingService]);

  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#0F172A"
        translucent={false}
      />
      <View style={styles.container}>
        <HomeScreen />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
});

export default App;
