import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  useSharedValue,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import type { ConnectionStatus } from "@/hooks/useAgentConnection";

interface StatusIndicatorProps {
  status: ConnectionStatus;
  agentUrl?: string;
}

export function StatusIndicator({ status, agentUrl }: StatusIndicatorProps) {
  const { theme, isDark } = useTheme();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (status === "connecting") {
      opacity.value = withRepeat(
        withSequence(
          withTiming(0.4, { duration: 500 }),
          withTiming(1, { duration: 500 })
        ),
        -1,
        true
      );
    } else {
      opacity.value = 1;
    }
  }, [status, opacity]);

  const getStatusColor = () => {
    switch (status) {
      case "connected":
        return Colors.light.statusActive;
      case "connecting":
        return Colors.light.statusWarning;
      case "error":
        return Colors.light.statusError;
      default:
        return isDark ? "#6B7280" : "#9CA3AF";
    }
  };

  const getStatusText = () => {
    switch (status) {
      case "connected":
        return "Connected";
      case "connecting":
        return "Connecting...";
      case "error":
        return "Connection Error";
      default:
        return "Not Connected";
    }
  };

  const dotStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const displayUrl = agentUrl 
    ? agentUrl.replace(/^https?:\/\//, "").substring(0, 30) + (agentUrl.length > 30 ? "..." : "")
    : null;

  return (
    <View style={styles.container}>
      <View style={[styles.chip, { backgroundColor: isDark ? "#1F2937" : "#F3F4F6" }]}>
        <Animated.View
          style={[
            styles.dot,
            { backgroundColor: getStatusColor() },
            dotStyle,
          ]}
        />
        <ThemedText style={[styles.statusText, { color: theme.textSecondary }]}>
          {getStatusText()}
        </ThemedText>
      </View>
      {displayUrl ? (
        <ThemedText style={[styles.urlText, { color: theme.textTertiary }]}>
          {displayUrl}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: Spacing.xs,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
  },
  urlText: {
    fontSize: 11,
  },
});
