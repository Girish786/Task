/**
 * Presentation Layer: HomeScreen
 * Main screen displaying the crypto ticker list
 */

import React, { useEffect, useCallback } from "react";
import { View, StyleSheet, Platform } from "react-native";
import { useCryptoStore } from "../../domain/stores/cryptoStore";
import { Header } from "../components/Header";
import { TickerList } from "../components/TickerList";

interface HomeScreenProps {
  // Props can be added as needed
}

export const HomeScreen: React.FC<HomeScreenProps> = () => {
  const isConnected = useCryptoStore((state) => state.isConnected);
  const error = useCryptoStore((state) => state.error);

  const handleRefresh = useCallback(async () => {
    // Refresh can trigger manual reconnection if needed
    console.log("User triggered refresh");
    // The WebSocket will naturally provide updated data
    return Promise.resolve();
  }, []);

  return (
    <View style={styles.container}>
      <Header isConnected={isConnected} />
      <TickerList onRefresh={handleRefresh} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111827",
  },
});
