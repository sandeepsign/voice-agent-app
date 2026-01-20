import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEYS = {
  AUTO_CONNECT: "@voice_agent_auto_connect",
  AUDIO_QUALITY: "@voice_agent_audio_quality",
} as const;

// Hardcoded agent URL - this app always connects to this specific agent
export const HARDCODED_AGENT_URL = "wss://app3-gtofupcg.livekit.cloud";

export type AudioQuality = "low" | "medium" | "high";

export interface AgentSettings {
  agentUrl: string;
  autoConnect: boolean;
  audioQuality: AudioQuality;
}

const DEFAULT_SETTINGS: AgentSettings = {
  agentUrl: HARDCODED_AGENT_URL,
  autoConnect: true, // Auto-connect by default since URL is hardcoded
  audioQuality: "medium",
};

export async function getAgentSettings(): Promise<AgentSettings> {
  try {
    const [autoConnect, audioQuality] = await Promise.all([
      AsyncStorage.getItem(STORAGE_KEYS.AUTO_CONNECT),
      AsyncStorage.getItem(STORAGE_KEYS.AUDIO_QUALITY),
    ]);

    return {
      agentUrl: HARDCODED_AGENT_URL, // Always use hardcoded URL
      autoConnect: autoConnect !== null ? autoConnect === "true" : DEFAULT_SETTINGS.autoConnect,
      audioQuality: (audioQuality as AudioQuality) || DEFAULT_SETTINGS.audioQuality,
    };
  } catch (error) {
    console.error("Error loading settings:", error);
    return DEFAULT_SETTINGS;
  }
}

export async function saveAgentSettings(settings: Partial<AgentSettings>): Promise<void> {
  try {
    const updates: Promise<void>[] = [];

    // agentUrl is ignored - always use hardcoded value
    if (settings.autoConnect !== undefined) {
      updates.push(AsyncStorage.setItem(STORAGE_KEYS.AUTO_CONNECT, String(settings.autoConnect)));
    }
    if (settings.audioQuality !== undefined) {
      updates.push(AsyncStorage.setItem(STORAGE_KEYS.AUDIO_QUALITY, settings.audioQuality));
    }

    await Promise.all(updates);
  } catch (error) {
    console.error("Error saving settings:", error);
    throw error;
  }
}

export async function clearAgentSettings(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.AUTO_CONNECT,
      STORAGE_KEYS.AUDIO_QUALITY,
    ]);
  } catch (error) {
    console.error("Error clearing settings:", error);
    throw error;
  }
}
