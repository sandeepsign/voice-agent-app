import React, { useEffect, useState, useCallback } from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { useTheme } from "@/hooks/useTheme";
import { useAgentConnection } from "@/hooks/useAgentConnection";
import { getAgentSettings } from "@/lib/storage";
import { Spacing } from "@/constants/theme";
import { WaveformVisualization } from "@/components/WaveformVisualization";
import { StatusIndicator } from "@/components/StatusIndicator";
import { MicrophoneButton } from "@/components/MicrophoneButton";
import { AgentStatusText } from "@/components/AgentStatusText";
import { EmptyConnectionState } from "@/components/EmptyConnectionState";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function VoiceAgentScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const { theme, isDark } = useTheme();
  const [agentUrl, setAgentUrl] = useState<string>("");
  const [isConfigured, setIsConfigured] = useState(false);

  const {
    connectionStatus,
    agentStatus,
    error,
    audioLevel,
    connect,
    disconnect,
    toggleMicrophone,
    isMicrophoneEnabled,
  } = useAgentConnection();

  const loadSettings = useCallback(async () => {
    const settings = await getAgentSettings();
    setAgentUrl(settings.agentUrl);
    setIsConfigured(!!settings.agentUrl);

    if (settings.agentUrl && settings.autoConnect && connectionStatus === "disconnected") {
      connect(settings.agentUrl);
    }
  }, [connect, connectionStatus]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      loadSettings();
    });
    return unsubscribe;
  }, [navigation, loadSettings]);

  const handleSettingsPress = () => {
    if (Platform.OS !== "web") {
      Haptics.selectionAsync();
    }
    navigation.navigate("Settings");
  };

  const handleConfigure = () => {
    navigation.navigate("ConnectionSetup");
  };

  const handleConnectionToggle = () => {
    if (connectionStatus === "connected") {
      disconnect();
    } else if (agentUrl) {
      connect(agentUrl);
    } else {
      handleConfigure();
    }
  };

  const isConnected = connectionStatus === "connected";
  const isActive = isConnected && isMicrophoneEnabled;

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <Pressable
          onPress={handleSettingsPress}
          style={({ pressed }) => [
            styles.iconButton,
            { opacity: pressed ? 0.7 : 1 },
          ]}
          testID="button-settings"
        >
          <Feather name="settings" size={24} color={theme.text} />
        </Pressable>
        
        <View style={styles.headerSpacer} />
        
        {/* Connection status dot in header */}
        <View
          style={[
            styles.statusDot,
            {
              backgroundColor:
                connectionStatus === "connected"
                  ? "#10B981"
                  : connectionStatus === "connecting"
                  ? "#F59E0B"
                  : connectionStatus === "error"
                  ? "#EF4444"
                  : isDark
                  ? "#4B5563"
                  : "#D1D5DB",
            },
          ]}
        />
      </View>

      {/* Main Content */}
      {isConfigured ? (
        <View style={styles.mainContent}>
          {/* Agent Status Text */}
          <AgentStatusText status={agentStatus} isConnected={isConnected} />

          {/* Waveform Visualization */}
          <View style={styles.waveformContainer}>
            <WaveformVisualization
              isActive={isActive}
              audioLevel={audioLevel}
              status={agentStatus}
              size={280}
            />
          </View>

          {/* Microphone Button */}
          <MicrophoneButton
            isEnabled={isMicrophoneEnabled}
            isConnected={isConnected}
            onPress={toggleMicrophone}
          />

          {/* Connection toggle */}
          {!isConnected ? (
            <Pressable
              onPress={handleConnectionToggle}
              style={({ pressed }) => [
                styles.connectButton,
                { 
                  backgroundColor: isDark ? "#1F2937" : "#F3F4F6",
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
              testID="button-connect"
            >
              <Feather
                name={connectionStatus === "connecting" ? "loader" : "wifi"}
                size={18}
                color={theme.primary}
              />
            </Pressable>
          ) : null}
        </View>
      ) : (
        <EmptyConnectionState onConfigure={handleConfigure} />
      )}

      {/* Bottom Status */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.lg }]}>
        <StatusIndicator status={connectionStatus} agentUrl={agentUrl} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  iconButton: {
    padding: Spacing.sm,
  },
  headerSpacer: {
    flex: 1,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.sm,
  },
  mainContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    gap: Spacing["3xl"],
  },
  waveformContainer: {
    marginVertical: Spacing.xl,
  },
  connectButton: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    borderRadius: 9999,
  },
  footer: {
    alignItems: "center",
    paddingTop: Spacing.lg,
  },
});
