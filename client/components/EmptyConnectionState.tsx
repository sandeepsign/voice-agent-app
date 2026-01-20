import React from "react";
import { View, StyleSheet, Image } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";

interface EmptyConnectionStateProps {
  onConfigure: () => void;
}

export function EmptyConnectionState({ onConfigure }: EmptyConnectionStateProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <Image
        source={require("../../assets/images/empty-connection.png")}
        style={styles.illustration}
        resizeMode="contain"
      />
      <View style={styles.textContainer}>
        <ThemedText type="h4" style={styles.title}>
          No Agent Connected
        </ThemedText>
        <ThemedText style={[styles.description, { color: theme.textSecondary }]}>
          Configure your voice agent to start a conversation
        </ThemedText>
      </View>
      <Button onPress={onConfigure} style={styles.button}>
        Configure Agent
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing["3xl"],
  },
  illustration: {
    width: 200,
    height: 200,
    marginBottom: Spacing["2xl"],
  },
  textContainer: {
    alignItems: "center",
    marginBottom: Spacing["3xl"],
  },
  title: {
    marginBottom: Spacing.sm,
    textAlign: "center",
  },
  description: {
    textAlign: "center",
  },
  button: {
    paddingHorizontal: Spacing["4xl"],
  },
});
