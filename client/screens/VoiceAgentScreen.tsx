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
import { getAgentSettings, HARDCODED_AGENT_URL } from "@/lib/storage";
import { Spacing, BorderRadius } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { WaveformVisualization } from "@/components/WaveformVisualization";
import { StatusIndicator } from "@/components/StatusIndicator";
import { MicrophoneButton } from "@/components/MicrophoneButton";
import { AgentStatusText } from "@/components/AgentStatusText";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function VoiceAgentScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const { theme, isDark } = useTheme();
  const [hasAttemptedConnect, setHasAttemptedConnect] = useState(false);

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

  const loadSettingsAndConnect = useCallback(async () => {
    if (hasAttemptedConnect) return;
    
    const settings = await getAgentSettings();
    
    // Auto-connect on app launch since URL is hardcoded
    if (settings.autoConnect && connectionStatus === "disconnected") {
      setHasAttemptedConnect(true);
      // Small delay to ensure UI is ready
      setTimeout(() => {
        connect(HARDCODED_AGENT_URL);
      }, 500);
    }
  }, [connect, connectionStatus, hasAttemptedConnect]);

  useEffect(() => {
    loadSettingsAndConnect();
  }, [loadSettingsAndConnect]);

  const handleSettingsPress = () => {
    if (Platform.OS !== "web") {
      Haptics.selectionAsync();
    }
    navigation.navigate("Settings");
  };

  const handleConnectionToggle = () => {
    if (connectionStatus === "connected") {
      disconnect();
    } else {
      connect(HARDCODED_AGENT_URL);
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

        {/* Connect/Disconnect Button */}
        <Pressable
          onPress={handleConnectionToggle}
          style={({ pressed }) => [
            styles.connectButton,
            { 
              backgroundColor: isConnected ? "#EF4444" : theme.primary,
              opacity: pressed ? 0.9 : 1,
              transform: [{ scale: pressed ? 0.97 : 1 }],
            },
          ]}
          testID="button-connect"
        >
          <Feather
            name={connectionStatus === "connecting" ? "loader" : isConnected ? "phone-off" : "phone"}
            size={20}
            color="#FFFFFF"
            style={styles.connectButtonIcon}
          />
          <ThemedText style={styles.connectButtonText}>
            {connectionStatus === "connecting"
              ? "Connecting..."
              : isConnected
              ? "Disconnect"
              : "Connect"}
          </ThemedText>
        </Pressable>
      </View>

      {/* Bottom Status */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.lg }]}>
        <StatusIndicator status={connectionStatus} agentUrl={HARDCODED_AGENT_URL} />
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing["2xl"],
    borderRadius: BorderRadius.full,
    minWidth: 160,
  },
  connectButtonIcon: {
    marginRight: Spacing.sm,
  },
  connectButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  footer: {
    alignItems: "center",
    paddingTop: Spacing.lg,
  },
});
