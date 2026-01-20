import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useTheme } from "@/hooks/useTheme";
import { Typography, Colors } from "@/constants/theme";
import type { AgentStatus } from "@/hooks/useAgentConnection";

interface AgentStatusTextProps {
  status: AgentStatus;
  isConnected: boolean;
}

export function AgentStatusText({ status, isConnected }: AgentStatusTextProps) {
  const { theme, isDark } = useTheme();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (status === "thinking") {
      opacity.value = withRepeat(
        withSequence(
          withTiming(0.5, { duration: 400 }),
          withTiming(1, { duration: 400 })
        ),
        -1,
        true
      );
    } else {
      opacity.value = withSpring(1);
    }
  }, [status, opacity]);

  const getStatusText = () => {
    if (!isConnected) {
      return "Ready to Connect";
    }
    switch (status) {
      case "listening":
        return "Listening...";
      case "speaking":
        return "Speaking...";
      case "thinking":
        return "Thinking...";
      default:
        return "Tap to Speak";
    }
  };

  const getStatusColor = () => {
    if (!isConnected) {
      return theme.textTertiary;
    }
    switch (status) {
      case "listening":
        return Colors.light.statusActive;
      case "speaking":
        return theme.primary;
      case "thinking":
        return Colors.light.statusWarning;
      default:
        return theme.textSecondary;
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.Text
      style={[
        styles.text,
        { color: getStatusColor() },
        animatedStyle,
      ]}
    >
      {getStatusText()}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  text: {
    ...Typography.hero,
    textAlign: "center",
  },
});
