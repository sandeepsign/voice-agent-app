import React from "react";
import { StyleSheet, Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, Shadows, Colors } from "@/constants/theme";

interface MicrophoneButtonProps {
  isEnabled: boolean;
  isConnected: boolean;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function MicrophoneButton({
  isEnabled,
  isConnected,
  onPress,
}: MicrophoneButtonProps) {
  const { theme, isDark } = useTheme();
  const scale = useSharedValue(1);
  const pulseScale = useSharedValue(1);

  React.useEffect(() => {
    if (isEnabled && isConnected) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.1, { duration: 800, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    } else {
      pulseScale.value = withSpring(1);
    }
  }, [isEnabled, isConnected, pulseScale]);

  const handlePressIn = () => {
    scale.value = withSpring(0.95);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onPress();
  };

  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: isEnabled ? 0.3 : 0,
  }));

  const buttonColor = isEnabled
    ? Colors.light.statusError
    : isConnected
    ? theme.primary
    : isDark
    ? "#4B5563"
    : "#D1D5DB";

  return (
    <View style={styles.container}>
      {/* Pulse ring */}
      <Animated.View
        style={[
          styles.pulseRing,
          {
            backgroundColor: buttonColor,
          },
          pulseStyle,
        ]}
      />
      
      {/* Main button */}
      <AnimatedPressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={!isConnected}
        style={[
          styles.button,
          {
            backgroundColor: buttonColor,
            opacity: isConnected ? 1 : 0.5,
          },
          Shadows.large,
          buttonStyle,
        ]}
      >
        <Feather
          name={isEnabled ? "mic-off" : "mic"}
          size={32}
          color="#FFFFFF"
        />
      </AnimatedPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: Spacing.fabSize,
    height: Spacing.fabSize,
    justifyContent: "center",
    alignItems: "center",
  },
  pulseRing: {
    position: "absolute",
    width: Spacing.fabSize + 20,
    height: Spacing.fabSize + 20,
    borderRadius: (Spacing.fabSize + 20) / 2,
  },
  button: {
    width: Spacing.fabSize,
    height: Spacing.fabSize,
    borderRadius: Spacing.fabSize / 2,
    justifyContent: "center",
    alignItems: "center",
  },
});
