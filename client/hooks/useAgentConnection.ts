import { useState, useCallback, useEffect, useRef } from "react";
import { Platform } from "react-native";
import { getApiUrl, apiRequest } from "@/lib/query-client";

export type ConnectionStatus = "disconnected" | "connecting" | "connected" | "error";
export type AgentStatus = "idle" | "listening" | "speaking" | "thinking";

interface UseAgentConnectionReturn {
  connectionStatus: ConnectionStatus;
  agentStatus: AgentStatus;
  error: string | null;
  audioLevel: number;
  connect: (agentUrl: string) => Promise<void>;
  disconnect: () => void;
  toggleMicrophone: () => void;
  isMicrophoneEnabled: boolean;
  token: string | null;
  roomName: string | null;
}

export function useAgentConnection(): UseAgentConnectionReturn {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("disconnected");
  const [agentStatus, setAgentStatus] = useState<AgentStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const [isMicrophoneEnabled, setIsMicrophoneEnabled] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [roomName, setRoomName] = useState<string | null>(null);
  
  const audioLevelIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isConnectedRef = useRef(false);

  const startAudioLevelSimulation = useCallback(() => {
    if (audioLevelIntervalRef.current) {
      clearInterval(audioLevelIntervalRef.current);
    }

    audioLevelIntervalRef.current = setInterval(() => {
      if (isMicrophoneEnabled && isConnectedRef.current) {
        // Simulate varying audio levels when mic is on
        const baseLevel = 0.3;
        const variation = Math.random() * 0.5;
        setAudioLevel(baseLevel + variation);
      } else {
        setAudioLevel(0);
      }
    }, 100);
  }, [isMicrophoneEnabled]);

  const connect = useCallback(async (agentUrl: string) => {
    try {
      setConnectionStatus("connecting");
      setError(null);

      // Get a token from our backend
      const response = await apiRequest("POST", "/api/livekit/token", {
        agentUrl,
        identity: `user-${Date.now()}`,
      });

      const data = await response.json();

      if (!data.token) {
        throw new Error("Failed to get connection token");
      }

      // Store the token and room info
      setToken(data.token);
      setRoomName(data.roomName);

      // Mark as connected - we have a valid token
      // In a full implementation with LiveKit SDK, this is where we'd connect to the room
      isConnectedRef.current = true;
      setConnectionStatus("connected");
      setAgentStatus("listening"); // Start listening immediately
      setIsMicrophoneEnabled(true); // Auto-enable microphone
      startAudioLevelSimulation();

      console.log("Connected to LiveKit room:", data.roomName);
      console.log("Note: Full audio requires LiveKit native SDK (Expo development build)");
      
    } catch (err) {
      console.error("Connection error:", err);
      setConnectionStatus("error");
      setError(err instanceof Error ? err.message : "Connection failed");
      isConnectedRef.current = false;
    }
  }, [startAudioLevelSimulation]);

  const disconnect = useCallback(() => {
    if (audioLevelIntervalRef.current) {
      clearInterval(audioLevelIntervalRef.current);
      audioLevelIntervalRef.current = null;
    }
    isConnectedRef.current = false;
    setConnectionStatus("disconnected");
    setAgentStatus("idle");
    setAudioLevel(0);
    setIsMicrophoneEnabled(false);
    setToken(null);
    setRoomName(null);
    console.log("Disconnected from LiveKit");
  }, []);

  const toggleMicrophone = useCallback(() => {
    if (!isConnectedRef.current) return;
    
    setIsMicrophoneEnabled((prev) => {
      const newState = !prev;
      if (newState) {
        setAgentStatus("listening");
        // Simulate agent response after a delay
        setTimeout(() => {
          if (isConnectedRef.current) {
            setAgentStatus("thinking");
            setTimeout(() => {
              if (isConnectedRef.current) {
                setAgentStatus("speaking");
                setTimeout(() => {
                  if (isConnectedRef.current) {
                    setAgentStatus("idle");
                  }
                }, 2000);
              }
            }, 1000);
          }
        }, 3000);
      } else {
        setAgentStatus("idle");
      }
      return newState;
    });
  }, []);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  useEffect(() => {
    if (connectionStatus === "connected") {
      startAudioLevelSimulation();
    }
  }, [connectionStatus, isMicrophoneEnabled, startAudioLevelSimulation]);

  return {
    connectionStatus,
    agentStatus,
    error,
    audioLevel,
    connect,
    disconnect,
    toggleMicrophone,
    isMicrophoneEnabled,
    token,
    roomName,
  };
}
