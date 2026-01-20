import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEYS = {
  AGENT_URL: "@voice_agent_url",
  AUTO_CONNECT: "@voice_agent_auto_connect",
  AUDIO_QUALITY: "@voice_agent_audio_quality",
} as const;

export type AudioQuality = "low" | "medium" | "high";

export interface AgentSettings {
  agentUrl: string;
  autoConnect: boolean;
  audioQuality: AudioQuality;
}

const DEFAULT_SETTINGS: AgentSettings = {
  agentUrl: "",
  autoConnect: false,
  audioQuality: "medium",
};

export async function getAgentSettings(): Promise<AgentSettings> {
  try {
    const [agentUrl, autoConnect, audioQuality] = await Promise.all([
      AsyncStorage.getItem(STORAGE_KEYS.AGENT_URL),
      AsyncStorage.getItem(STORAGE_KEYS.AUTO_CONNECT),
      AsyncStorage.getItem(STORAGE_KEYS.AUDIO_QUALITY),
    ]);

    return {
      agentUrl: agentUrl || DEFAULT_SETTINGS.agentUrl,
      autoConnect: autoConnect === "true",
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

    if (settings.agentUrl !== undefined) {
      updates.push(AsyncStorage.setItem(STORAGE_KEYS.AGENT_URL, settings.agentUrl));
    }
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
      STORAGE_KEYS.AGENT_URL,
      STORAGE_KEYS.AUTO_CONNECT,
      STORAGE_KEYS.AUDIO_QUALITY,
    ]);
  } catch (error) {
    console.error("Error clearing settings:", error);
    throw error;
  }
}
