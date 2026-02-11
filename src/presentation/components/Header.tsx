/**
 * Presentation Layer: Header Component
 * Displays connection status and app title
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Platform,
  SafeAreaView,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";

interface HeaderProps {
  isConnected: boolean;
  connectionAttempt?: number;
}

export const Header: React.FC<HeaderProps> = ({
  isConnected,
  connectionAttempt,
}) => {
  const pulseAnim = useSharedValue(1);

  React.useEffect(() => {
    if (isConnected) {
      pulseAnim.value = withRepeat(
        withTiming(0.6, {
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true
      );
    } else {
      pulseAnim.value = withRepeat(
        withTiming(0.5, {
          duration: 600,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true
      );
    }
  }, [isConnected]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulseAnim.value,
  }));

  const statusColor = isConnected ? "#10B981" : "#EF4444";
  const statusText = isConnected
    ? "Live"
    : connectionAttempt
      ? `Reconnecting... (${connectionAttempt})`
      : "Disconnected";

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.titleSection}>
          <Text style={styles.title}>Crypto Pulse</Text>
          <Text style={styles.subtitle}>Live High-Frequency Updates</Text>
        </View>

        <View style={styles.statusSection}>
          <Animated.View
            style={[
              styles.statusIndicator,
              { backgroundColor: statusColor },
              pulseStyle,
            ]}
          />
          <Text style={[styles.statusText, { color: statusColor }]}>
            {statusText}
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: "#0F172A",
  },
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#0F172A",
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },
  titleSection: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  subtitle: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 2,
  },
  statusSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statusText: {
    fontSize: 13,
    fontWeight: "600",
  },
});
