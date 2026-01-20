import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  interpolate,
  Easing,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { useTheme } from "@/hooks/useTheme";
import { Colors } from "@/constants/theme";

interface WaveformVisualizationProps {
  isActive: boolean;
  audioLevel: number;
  status: "idle" | "listening" | "speaking" | "thinking";
  size?: number;
}

const BAR_COUNT = 32;
const AnimatedView = Animated.createAnimatedComponent(View);

export function WaveformVisualization({
  isActive,
  audioLevel,
  status,
  size = 240,
}: WaveformVisualizationProps) {
  const { theme, isDark } = useTheme();
  const pulseScale = useSharedValue(1);
  const rotationValue = useSharedValue(0);

  useEffect(() => {
    if (isActive) {
      // Gentle pulsing animation
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
      
      // Slow rotation
      rotationValue.value = withRepeat(
        withTiming(360, { duration: 20000, easing: Easing.linear }),
        -1,
        false
      );
    } else {
      pulseScale.value = withSpring(1);
      rotationValue.value = withTiming(0, { duration: 500 });
    }
  }, [isActive, pulseScale, rotationValue]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: pulseScale.value },
      { rotate: `${rotationValue.value}deg` },
    ],
  }));

  const getStatusColor = () => {
    switch (status) {
      case "listening":
        return Colors.light.statusActive;
      case "speaking":
        return theme.primary;
      case "thinking":
        return Colors.light.statusWarning;
      default:
        return isDark ? "#4B5563" : "#D1D5DB";
    }
  };

  const bars = Array.from({ length: BAR_COUNT }, (_, i) => {
    const angle = (i / BAR_COUNT) * 360;
    const baseHeight = 20;
    const maxHeight = 60;
    
    // Create wave pattern based on audio level and position
    const waveOffset = Math.sin((i / BAR_COUNT) * Math.PI * 4 + Date.now() / 200) * 0.5 + 0.5;
    const height = isActive 
      ? baseHeight + (maxHeight - baseHeight) * audioLevel * waveOffset
      : baseHeight;
    
    const barColor = isActive ? getStatusColor() : (isDark ? "#374151" : "#E5E7EB");
    const opacity = isActive ? 0.6 + audioLevel * 0.4 : 0.3;

    return (
      <View
        key={i}
        style={[
          styles.barContainer,
          {
            transform: [
              { rotate: `${angle}deg` },
              { translateY: -size / 2 + 30 },
            ],
          },
        ]}
      >
        <View
          style={[
            styles.bar,
            {
              height,
              backgroundColor: barColor,
              opacity,
            },
          ]}
        />
      </View>
    );
  });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <AnimatedView style={[styles.barsContainer, containerStyle]}>
        {bars}
      </AnimatedView>
      
      {/* Center circle */}
      <View
        style={[
          styles.centerCircle,
          {
            width: size * 0.5,
            height: size * 0.5,
            backgroundColor: isDark ? "#1F2937" : "#FFFFFF",
            borderColor: getStatusColor(),
            borderWidth: isActive ? 3 : 1,
          },
        ]}
      >
        <View
          style={[
            styles.innerCircle,
            {
              width: size * 0.35,
              height: size * 0.35,
              backgroundColor: isActive ? getStatusColor() : (isDark ? "#374151" : "#F3F4F6"),
              opacity: isActive ? 0.2 : 0.5,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },
  barsContainer: {
    position: "absolute",
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  barContainer: {
    position: "absolute",
    alignItems: "center",
  },
  bar: {
    width: 4,
    borderRadius: 2,
  },
  centerCircle: {
    borderRadius: 9999,
    justifyContent: "center",
    alignItems: "center",
  },
  innerCircle: {
    borderRadius: 9999,
  },
});
