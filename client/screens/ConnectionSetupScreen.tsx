import React, { useState } from "react";
import { View, StyleSheet, TextInput, Image, Pressable, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { saveAgentSettings } from "@/lib/storage";

export default function ConnectionSetupScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation();
  const { theme, isDark } = useTheme();

  const [agentUrl, setAgentUrl] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConnect = async () => {
    if (!agentUrl.trim()) {
      setError("Please enter an agent URL");
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      // Basic URL validation
      let url = agentUrl.trim();
      if (!url.startsWith("wss://") && !url.startsWith("ws://") && !url.startsWith("https://") && !url.startsWith("http://")) {
        url = `wss://${url}`;
        setAgentUrl(url);
      }

      // Save the URL
      await saveAgentSettings({ agentUrl: url });

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      navigation.goBack();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings");
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const handleSkip = () => {
    navigation.goBack();
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <Pressable onPress={handleSkip}>
          <ThemedText style={{ color: theme.textSecondary }}>Skip</ThemedText>
        </Pressable>
      ),
      headerRight: () => (
        <Pressable onPress={handleConnect} disabled={isConnecting || !agentUrl.trim()}>
          <ThemedText
            style={{
              color: agentUrl.trim() ? theme.primary : theme.textTertiary,
              fontWeight: "600",
            }}
          >
            Connect
          </ThemedText>
        </Pressable>
      ),
    });
  }, [navigation, theme, agentUrl, isConnecting]);

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
        flexGrow: 1,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <View style={styles.content}>
        {/* Illustration */}
        <Image
          source={require("../../assets/images/agent-setup.png")}
          style={styles.illustration}
          resizeMode="contain"
        />

        {/* Heading */}
        <View style={styles.textContainer}>
          <ThemedText type="h3" style={styles.heading}>
            Enter Agent URL
          </ThemedText>
          <ThemedText style={[styles.description, { color: theme.textSecondary }]}>
            Connect to your LiveKit voice agent by entering its WebSocket URL
          </ThemedText>
        </View>

        {/* URL Input */}
        <View style={styles.inputContainer}>
          <TextInput
            value={agentUrl}
            onChangeText={(text) => {
              setAgentUrl(text);
              setError(null);
            }}
            placeholder="wss://your-agent.replit.app"
            placeholderTextColor={theme.textTertiary}
            style={[
              styles.input,
              {
                backgroundColor: isDark ? "#1F2937" : "#FFFFFF",
                borderColor: error ? "#EF4444" : theme.border,
                color: theme.text,
              },
            ]}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            autoFocus
            testID="input-connection-url"
          />
          {error ? (
            <ThemedText style={styles.errorText}>{error}</ThemedText>
          ) : null}
          <ThemedText style={[styles.helperText, { color: theme.textTertiary }]}>
            Example: wss://voice-agent.username.replit.app
          </ThemedText>
        </View>

        <View style={styles.spacer} />

        {/* Connect Button */}
        <Button
          onPress={handleConnect}
          disabled={isConnecting || !agentUrl.trim()}
          style={styles.connectButton}
        >
          {isConnecting ? "Connecting..." : "Connect to Agent"}
        </Button>
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: "center",
  },
  illustration: {
    width: 180,
    height: 180,
    marginBottom: Spacing["2xl"],
  },
  textContainer: {
    alignItems: "center",
    marginBottom: Spacing["3xl"],
  },
  heading: {
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  description: {
    textAlign: "center",
    maxWidth: 280,
  },
  inputContainer: {
    width: "100%",
  },
  input: {
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    ...Typography.body,
  },
  errorText: {
    color: "#EF4444",
    ...Typography.small,
    marginTop: Spacing.sm,
  },
  helperText: {
    ...Typography.small,
    marginTop: Spacing.sm,
  },
  spacer: {
    flex: 1,
    minHeight: Spacing["3xl"],
  },
  connectButton: {
    width: "100%",
  },
});
