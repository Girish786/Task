/**
 * Presentation Layer: TickerCard Component
 * Displays individual crypto ticker with animated price change feedback
 * Green for price increase, Red for price decrease
 */

import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  AccessibilityRole,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import { TickerData, TickerUpdate } from "../../domain/models/Ticker";

interface TickerCardProps {
  ticker: TickerData;
  priceChange?: TickerUpdate;
  onPress?: () => void;
}

const ANIMATION_DURATION = 500; // milliseconds
const COLOR_FLASH_DURATION = 600; // milliseconds

export const TickerCard: React.FC<TickerCardProps> = ({
  ticker,
  priceChange,
  onPress,
}) => {
  const backgroundColorAnim = useSharedValue(0);
  const scaleAnim = useSharedValue(1);
  const previousChangeRef = useRef<TickerUpdate | undefined>(undefined);

  // Determine color based on price change
  const getChangeColor = (isIncreasing: boolean): string => {
    return isIncreasing ? "#10B981" : "#EF4444"; // Green or Red
  };

  const formatPrice = (price: string): string => {
    const numPrice = parseFloat(price);
    if (isNaN(numPrice)) return "0.00";
    return numPrice.toFixed(2);
  };

  const formatVolume = (volume: string): string => {
    const num = parseFloat(volume);
    if (isNaN(num)) return "0";
    if (num >= 1000000) {
      return (num / 1000000).toFixed(2) + "M";
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(2) + "K";
    }
    return num.toFixed(0);
  };

  const formatPercent = (percent: string): string => {
    const numPercent = parseFloat(percent);
    if (isNaN(numPercent)) return "0.00%";
    const sign = numPercent >= 0 ? "+" : "";
    return sign + numPercent.toFixed(2) + "%";
  };

  // Trigger animation when price change occurs
  useEffect(() => {
    if (
      priceChange &&
      previousChangeRef.current?.changeAmount !== priceChange.changeAmount
    ) {
      // Pulse animation
      scaleAnim.value = withTiming(
        1.05,
        {
          duration: ANIMATION_DURATION / 2,
          easing: Easing.inOut(Easing.ease),
        },
        () => {
          scaleAnim.value = withTiming(
            1,
            {
              duration: ANIMATION_DURATION / 2,
              easing: Easing.inOut(Easing.ease),
            }
          );
        }
      );

      // Background color flash
      backgroundColorAnim.value = withTiming(
        1,
        {
          duration: COLOR_FLASH_DURATION,
          easing: Easing.inOut(Easing.ease),
        },
        () => {
          backgroundColorAnim.value = withTiming(0, {
            duration: 0,
          });
        }
      );

      previousChangeRef.current = priceChange;
    }
  }, [priceChange?.changeAmount]);

  const animatedCardStyle = useAnimatedStyle(() => {
    const changeColor = priceChange
      ? getChangeColor(priceChange.isIncreasing)
      : "transparent";

    return {
      transform: [{ scale: scaleAnim.value }],
      backgroundColor: `rgba(${
        priceChange?.isIncreasing
          ? "16, 185, 129" // Green RGB
          : "239, 68, 68" // Red RGB
      }, ${backgroundColorAnim.value * 0.15})`, // Fade background color
    };
  });

  const changeColor = priceChange
    ? getChangeColor(priceChange.isIncreasing)
    : "#6B7280";

  const symbol = ticker.symbol.toUpperCase();
  const displayName =
    symbol === "BTCUSDT"
      ? "BTC/USDT"
      : symbol === "ETHUSDT"
        ? "ETH/USDT"
        : symbol === "SOLUSDT"
          ? "SOL/USDT"
          : symbol === "XRPUSDT"
            ? "XRP/USDT"
            : symbol === "ADAUSDT"
              ? "ADA/USDT"
              : symbol === "DOGUSDT"
                ? "DOGE/USDT"
                : symbol === "LINKUSDT"
                  ? "LINK/USDT"
                  : symbol === "AVAXUSDT"
                    ? "AVAX/USDT"
                    : symbol === "BNBUSDT"
                      ? "BNB/USDT"
                      : symbol === "OPUSDT"
                        ? "OP/USDT"
                        : symbol;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        pressed && styles.containerPressed,
      ]}
      accessibilityRole={Platform.OS === "web" ? "button" : undefined}
    >
      <Animated.View style={[styles.card, animatedCardStyle]}>
        {/* Header: Symbol and Price */}
        <View style={styles.header}>
          <Text style={styles.symbol}>{displayName}</Text>
          <View style={styles.priceContainer}>
            <Text style={styles.price}>${formatPrice(ticker.price)}</Text>
            <Text style={[styles.changePercent, { color: changeColor }]}>
              {formatPercent(ticker.priceChangePercent)}
            </Text>
          </View>
        </View>

        {/* Change Details */}
        {priceChange && (
          <View style={styles.changeDetails}>
            <Text style={[styles.changeText, { color: changeColor }]}>
              {priceChange.isIncreasing ? "▲" : "▼"} $
              {Math.abs(parseFloat(priceChange.changeAmount)).toFixed(2)}
            </Text>
          </View>
        )}

        {/* Stats Row: High/Low/Volume */}
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>24H High</Text>
            <Text style={styles.statValue}>
              ${formatPrice(ticker.highPrice)}
            </Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>24H Low</Text>
            <Text style={styles.statValue}>
              ${formatPrice(ticker.lowPrice)}
            </Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Volume</Text>
            <Text style={styles.statValue}>
              {formatVolume(ticker.volume)} BTC
            </Text>
          </View>
        </View>

        {/* Open Price */}
        <View style={styles.footer}>
          <Text style={styles.footerLabel}>24H Open</Text>
          <Text style={styles.footerValue}>
            ${formatPrice(ticker.openPrice)}
          </Text>
        </View>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  containerPressed: {
    opacity: 0.7,
  },
  card: {
    backgroundColor: "#1F2937",
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: "#3B82F6",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  symbol: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  priceContainer: {
    alignItems: "flex-end",
  },
  price: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  changePercent: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 2,
  },
  changeDetails: {
    marginVertical: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 8,
  },
  changeText: {
    fontSize: 14,
    fontWeight: "700",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#374151",
  },
  stat: {
    alignItems: "center",
  },
  statLabel: {
    fontSize: 11,
    color: "#9CA3AF",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 13,
    color: "#FFFFFF",
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    paddingTop: 8,
  },
  footerLabel: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  footerValue: {
    fontSize: 13,
    color: "#D1D5DB",
    fontWeight: "600",
  },
});
