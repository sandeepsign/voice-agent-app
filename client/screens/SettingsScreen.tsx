import React, { useState, useEffect, useCallback } from "react";
import { View, StyleSheet, Switch, Pressable, Alert, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import {
  getAgentSettings,
  saveAgentSettings,
  clearAgentSettings,
  AudioQuality,
  HARDCODED_AGENT_URL,
} from "@/lib/storage";

const AUDIO_QUALITY_OPTIONS: { label: string; value: AudioQuality }[] = [
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
];

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation();
  const { theme, isDark } = useTheme();

  const [autoConnect, setAutoConnect] = useState(true);
  const [audioQuality, setAudioQuality] = useState<AudioQuality>("medium");
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const settings = await getAgentSettings();
    setAutoConnect(settings.autoConnect);
    setAudioQuality(settings.audioQuality);
  };

  const handleSave = async () => {
    await saveAgentSettings({
      autoConnect,
      audioQuality,
    });
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setHasChanges(false);
    navigation.goBack();
  };

  const handleClearData = () => {
    if (Platform.OS === "web") {
      if (window.confirm("This will reset all settings to defaults. Continue?")) {
        performClear();
      }
    } else {
      Alert.alert(
        "Reset Settings",
        "This will reset all settings to defaults. Continue?",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Reset", style: "destructive", onPress: performClear },
        ]
      );
    }
  };

  const performClear = async () => {
    await clearAgentSettings();
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    await loadSettings();
  };

  const handleChange = useCallback(() => {
    setHasChanges(true);
  }, []);

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <Pressable onPress={() => navigation.goBack()}>
          <ThemedText style={{ color: theme.primary }}>Cancel</ThemedText>
        </Pressable>
      ),
      headerRight: () => (
        <Pressable onPress={handleSave} disabled={!hasChanges}>
          <ThemedText
            style={{
              color: hasChanges ? theme.primary : theme.textTertiary,
              fontWeight: "600",
            }}
          >
            Save
          </ThemedText>
        </Pressable>
      ),
    });
  }, [navigation, theme, hasChanges, handleSave]);

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      {/* Agent Info Section */}
      <View style={styles.section}>
        <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          Connected Agent
        </ThemedText>
        <Card elevation={1} style={styles.card}>
          <ThemedText style={styles.inputLabel}>Agent URL</ThemedText>
          <View
            style={[
              styles.urlDisplay,
              {
                backgroundColor: isDark ? "#1F2937" : "#F9FAFB",
                borderColor: theme.border,
              },
            ]}
          >
            <ThemedText style={[styles.urlText, { color: theme.textSecondary }]}>
              {HARDCODED_AGENT_URL}
            </ThemedText>
          </View>
          <ThemedText style={[styles.helperText, { color: theme.textTertiary }]}>
            This app is configured to connect to a specific agent
          </ThemedText>
        </Card>
      </View>

      {/* Preferences Section */}
      <View style={styles.section}>
        <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          Preferences
        </ThemedText>
        <Card elevation={1} style={styles.card}>
          {/* Auto-connect */}
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <ThemedText style={styles.settingLabel}>Auto-connect</ThemedText>
              <ThemedText
                style={[styles.settingDescription, { color: theme.textSecondary }]}
              >
                Automatically connect when app opens
              </ThemedText>
            </View>
            <Switch
              value={autoConnect}
              onValueChange={(value) => {
                setAutoConnect(value);
                handleChange();
                if (Platform.OS !== "web") {
                  Haptics.selectionAsync();
                }
              }}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
              testID="switch-auto-connect"
            />
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* Audio Quality */}
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <ThemedText style={styles.settingLabel}>Audio Quality</ThemedText>
              <ThemedText
                style={[styles.settingDescription, { color: theme.textSecondary }]}
              >
                Higher quality uses more bandwidth
              </ThemedText>
            </View>
          </View>
          <View style={styles.qualityOptions}>
            {AUDIO_QUALITY_OPTIONS.map((option) => (
              <Pressable
                key={option.value}
                onPress={() => {
                  setAudioQuality(option.value);
                  handleChange();
                  if (Platform.OS !== "web") {
                    Haptics.selectionAsync();
                  }
                }}
                style={[
                  styles.qualityOption,
                  {
                    backgroundColor:
                      audioQuality === option.value
                        ? theme.primary
                        : isDark
                        ? "#374151"
                        : "#F3F4F6",
                  },
                ]}
                testID={`button-quality-${option.value}`}
              >
                <ThemedText
                  style={[
                    styles.qualityOptionText,
                    {
                      color:
                        audioQuality === option.value
                          ? "#FFFFFF"
                          : theme.text,
                    },
                  ]}
                >
                  {option.label}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </Card>
      </View>

      {/* Danger Zone */}
      <View style={styles.section}>
        <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          Data
        </ThemedText>
        <Card elevation={1} style={styles.card}>
          <Pressable
            onPress={handleClearData}
            style={({ pressed }) => [
              styles.dangerButton,
              { opacity: pressed ? 0.7 : 1 },
            ]}
            testID="button-clear-data"
          >
            <ThemedText style={{ color: "#EF4444" }}>
              Reset Settings
            </ThemedText>
          </Pressable>
        </Card>
      </View>

      {/* Version Info */}
      <View style={styles.versionContainer}>
        <ThemedText style={[styles.versionText, { color: theme.textTertiary }]}>
          Voice Agent v1.0.0
        </ThemedText>
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: Spacing["2xl"],
  },
  sectionTitle: {
    ...Typography.caption,
    textTransform: "uppercase",
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
  },
  card: {
    padding: Spacing.lg,
  },
  inputLabel: {
    ...Typography.small,
    marginBottom: Spacing.sm,
  },
  urlDisplay: {
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    justifyContent: "center",
  },
  urlText: {
    ...Typography.small,
  },
  helperText: {
    ...Typography.small,
    marginTop: Spacing.sm,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  settingInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  settingLabel: {
    ...Typography.body,
    fontWeight: "500",
  },
  settingDescription: {
    ...Typography.small,
    marginTop: Spacing.xs,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.lg,
  },
  qualityOptions: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  qualityOption: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
  },
  qualityOptionText: {
    ...Typography.small,
    fontWeight: "500",
  },
  dangerButton: {
    paddingVertical: Spacing.sm,
    alignItems: "center",
  },
  versionContainer: {
    alignItems: "center",
    marginTop: Spacing["3xl"],
  },
  versionText: {
    ...Typography.caption,
  },
});
