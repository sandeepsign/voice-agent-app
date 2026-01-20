import { useState, useCallback, useEffect, useRef } from "react";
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
}

export function useAgentConnection(): UseAgentConnectionReturn {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("disconnected");
  const [agentStatus, setAgentStatus] = useState<AgentStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const [isMicrophoneEnabled, setIsMicrophoneEnabled] = useState(false);
  
  const wsRef = useRef<WebSocket | null>(null);
  const audioLevelIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const simulateAudioLevels = useCallback(() => {
    if (audioLevelIntervalRef.current) {
      clearInterval(audioLevelIntervalRef.current);
    }

    audioLevelIntervalRef.current = setInterval(() => {
      if (isMicrophoneEnabled) {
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

      if (!data.token || !data.wsUrl) {
        throw new Error("Failed to get connection token");
      }

      // For now, simulate a WebSocket connection
      // In a real implementation, this would connect to LiveKit
      const ws = new WebSocket(data.wsUrl);
      
      ws.onopen = () => {
        setConnectionStatus("connected");
        setAgentStatus("idle");
        simulateAudioLevels();
      };

      ws.onerror = () => {
        setConnectionStatus("error");
        setError("Connection failed");
      };

      ws.onclose = () => {
        setConnectionStatus("disconnected");
        setAgentStatus("idle");
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type === "agent_status") {
            setAgentStatus(message.status);
          }
        } catch {
          // Ignore parse errors
        }
      };

      wsRef.current = ws;
    } catch (err) {
      setConnectionStatus("error");
      setError(err instanceof Error ? err.message : "Connection failed");
    }
  }, [simulateAudioLevels]);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (audioLevelIntervalRef.current) {
      clearInterval(audioLevelIntervalRef.current);
      audioLevelIntervalRef.current = null;
    }
    setConnectionStatus("disconnected");
    setAgentStatus("idle");
    setAudioLevel(0);
    setIsMicrophoneEnabled(false);
  }, []);

  const toggleMicrophone = useCallback(() => {
    setIsMicrophoneEnabled((prev) => !prev);
    if (!isMicrophoneEnabled) {
      setAgentStatus("listening");
    } else {
      setAgentStatus("idle");
    }
  }, [isMicrophoneEnabled]);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  useEffect(() => {
    if (connectionStatus === "connected") {
      simulateAudioLevels();
    }
  }, [connectionStatus, isMicrophoneEnabled, simulateAudioLevels]);

  return {
    connectionStatus,
    agentStatus,
    error,
    audioLevel,
    connect,
    disconnect,
    toggleMicrophone,
    isMicrophoneEnabled,
  };
}
