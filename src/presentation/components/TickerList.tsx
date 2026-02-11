/**
 * Presentation Layer: TickerList Component
 * Uses FlashList for optimized rendering of crypto tickers
 * FlashList is much faster than FlatList for large lists
 */

import React, { useCallback, useMemo } from "react";
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Text,
  RefreshControl,
} from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useCryptoStore } from "../../domain/stores/cryptoStore";
import { CRYPTO_PAIRS } from "../../domain/models/Ticker";
import { TickerCard } from "./TickerCard";
import { TickerData, TickerUpdate } from "../../domain/models/Ticker";

interface TickerListProps {
  onRefresh?: () => Promise<void>;
}

export const TickerList: React.FC<TickerListProps> = ({ onRefresh }) => {
  // Select the underlying maps from the store and derive stable arrays here
  const tickersMap = useCryptoStore((state) => state.tickers);
  const priceChanges = useCryptoStore((state) => state.priceChanges);
  const isConnected = useCryptoStore((state) => state.isConnected);

  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      if (onRefresh) {
        await onRefresh();
      }
    } catch (error) {
      console.error("Refresh failed:", error);
    } finally {
      setIsRefreshing(false);
    }
  }, [onRefresh]);

  // Memoize data to prevent unnecessary re-renders
  // Build a stable, ordered array of tickers from the map. Using CRYPTO_PAIRS
  // keeps ordering consistent and avoids calling store getters inside selectors.
  const tickers = useMemo(() => {
    return CRYPTO_PAIRS
      .map((pair) => tickersMap.get(pair))
      .filter((t): t is typeof t & { symbol: string } => !!t);
  }, [tickersMap]);

  const listData = useMemo(() => {
    return tickers.map((ticker) => ({
      ticker,
      priceChange: priceChanges.get(ticker.symbol),
      key: ticker.symbol,
    }));
  }, [tickers, priceChanges]);

  // Render individual ticker card
  const renderItem = useCallback(
    ({ item }: { item: { ticker: TickerData; priceChange?: TickerUpdate } }) => (
      <TickerCard
        ticker={item.ticker}
        priceChange={item.priceChange}
        onPress={() => {
          console.log("Pressed:", item.ticker.symbol);
        }}
      />
    ),
    []
  );

  // Key extractor for efficient rendering
  const keyExtractor = useCallback((item: any) => item.key, []);

  if (!isConnected) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={styles.loadingText}>Connecting to live prices...</Text>
      </View>
    );
  }

  if (listData.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>No tickers available</Text>
      </View>
    );
  }
console.log("Rendering TickerList with", listData);
  return (
    <View style={styles.container}>
      <FlashList
        data={listData}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        // estimatedItemSize={180}
        contentContainerStyle={styles.listContent}
        scrollIndicatorInsets={{ right: 1 }}
        refreshControl={
          onRefresh && (
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor="#3B82F6"
              title="Refreshing..."
              titleColor="#9CA3AF"
            />
          )
        }
        onEndReachedThreshold={0.8}
        showsVerticalScrollIndicator={true}
        ListEmptyComponent={
          <View style={styles.centerContainer}>
            <Text style={styles.emptyText}>Loading tickers...</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111827",
  },
  listContent: {
    paddingVertical: 8,
    backgroundColor: "#111827",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#111827",
  },
  loadingText: {
    color: "#D1D5DB",
    fontSize: 16,
    marginTop: 12,
    fontWeight: "500",
  },
  emptyText: {
    color: "#9CA3AF",
    fontSize: 14,
    fontWeight: "500",
  },
});
