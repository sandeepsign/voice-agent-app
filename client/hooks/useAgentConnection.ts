import { useState, useCallback, useEffect, useRef } from "react";
import { Platform } from "react-native";
import { getApiUrl, apiRequest } from "@/lib/query-client";
import {
  Room,
  RoomEvent,
  Track,
  RemoteTrack,
  RemoteTrackPublication,
  RemoteParticipant,
  LocalParticipant,
  ConnectionState,
} from "livekit-client";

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
  
  const roomRef = useRef<Room | null>(null);
  const audioLevelIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Handle remote audio track subscription
  const handleTrackSubscribed = useCallback(
    (track: RemoteTrack, publication: RemoteTrackPublication, participant: RemoteParticipant) => {
      console.log("Track subscribed:", track.kind, "from", participant.identity);
      
      if (track.kind === Track.Kind.Audio) {
        // Attach the audio track to play it
        const audioElement = track.attach();
        audioElement.autoplay = true;
        audioElement.volume = 1.0;
        audioElement.muted = false;
        document.body.appendChild(audioElement);
        
        // Force play the audio
        audioElement.play().then(() => {
          console.log("Audio playing from", participant.identity);
        }).catch((err) => {
          console.error("Audio play failed:", err);
        });
        
        setAgentStatus("speaking");
        
        // Monitor when audio stops
        track.on("ended", () => {
          setAgentStatus("listening");
        });
      }
    },
    []
  );

  const handleTrackUnsubscribed = useCallback(
    (track: RemoteTrack) => {
      track.detach().forEach((element) => element.remove());
      setAgentStatus("listening");
    },
    []
  );

  const handleParticipantConnected = useCallback((participant: RemoteParticipant) => {
    console.log("Agent connected:", participant.identity);
    setAgentStatus("idle");
  }, []);

  const handleActiveSpeakersChanged = useCallback((speakers: RemoteParticipant[]) => {
    if (speakers.length > 0) {
      // Check if it's the agent speaking (not the local user)
      const agentSpeaking = speakers.some(s => s.identity !== roomRef.current?.localParticipant?.identity);
      if (agentSpeaking) {
        setAgentStatus("speaking");
      }
    }
  }, []);

  const startAudioLevelMonitoring = useCallback(() => {
    if (audioLevelIntervalRef.current) {
      clearInterval(audioLevelIntervalRef.current);
    }

    audioLevelIntervalRef.current = setInterval(() => {
      if (roomRef.current?.localParticipant) {
        const localParticipant = roomRef.current.localParticipant;
        // Get audio level from local microphone track
        const audioTrack = localParticipant.getTrackPublication(Track.Source.Microphone);
        if (audioTrack?.track) {
          // Use a simulated level based on mic state
          if (isMicrophoneEnabled) {
            const baseLevel = 0.3;
            const variation = Math.random() * 0.5;
            setAudioLevel(baseLevel + variation);
          } else {
            setAudioLevel(0);
          }
        }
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

      setToken(data.token);
      setRoomName(data.roomName);

      // Create and connect to the LiveKit room
      const room = new Room({
        adaptiveStream: true,
        dynacast: true,
        audioCaptureDefaults: {
          autoGainControl: true,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });

      // Set up event handlers
      room.on(RoomEvent.TrackSubscribed, handleTrackSubscribed);
      room.on(RoomEvent.TrackUnsubscribed, handleTrackUnsubscribed);
      room.on(RoomEvent.ParticipantConnected, handleParticipantConnected);
      room.on(RoomEvent.ActiveSpeakersChanged, handleActiveSpeakersChanged);
      
      room.on(RoomEvent.ConnectionStateChanged, (state: ConnectionState) => {
        console.log("Connection state:", state);
        if (state === ConnectionState.Connected) {
          setConnectionStatus("connected");
        } else if (state === ConnectionState.Disconnected) {
          setConnectionStatus("disconnected");
        }
      });

      room.on(RoomEvent.Disconnected, () => {
        console.log("Disconnected from room");
        setConnectionStatus("disconnected");
        setAgentStatus("idle");
      });

      // Connect to the room
      await room.connect(data.wsUrl, data.token);
      roomRef.current = room;

      console.log("Connected to LiveKit room:", data.roomName);

      // Enable microphone immediately after connecting
      await room.localParticipant.setMicrophoneEnabled(true);
      setIsMicrophoneEnabled(true);
      setAgentStatus("listening");
      setConnectionStatus("connected");
      
      startAudioLevelMonitoring();

    } catch (err) {
      console.error("Connection error:", err);
      setConnectionStatus("error");
      setError(err instanceof Error ? err.message : "Connection failed");
    }
  }, [handleTrackSubscribed, handleTrackUnsubscribed, handleParticipantConnected, handleActiveSpeakersChanged, startAudioLevelMonitoring]);

  const disconnect = useCallback(async () => {
    if (audioLevelIntervalRef.current) {
      clearInterval(audioLevelIntervalRef.current);
      audioLevelIntervalRef.current = null;
    }

    if (roomRef.current) {
      await roomRef.current.disconnect();
      roomRef.current = null;
    }

    setConnectionStatus("disconnected");
    setAgentStatus("idle");
    setAudioLevel(0);
    setIsMicrophoneEnabled(false);
    setToken(null);
    setRoomName(null);
    console.log("Disconnected from LiveKit");
  }, []);

  const toggleMicrophone = useCallback(async () => {
    if (!roomRef.current) return;
    
    try {
      const newState = !isMicrophoneEnabled;
      await roomRef.current.localParticipant.setMicrophoneEnabled(newState);
      setIsMicrophoneEnabled(newState);
      
      if (newState) {
        setAgentStatus("listening");
      } else {
        setAgentStatus("idle");
      }
    } catch (err) {
      console.error("Failed to toggle microphone:", err);
    }
  }, [isMicrophoneEnabled]);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  useEffect(() => {
    if (connectionStatus === "connected") {
      startAudioLevelMonitoring();
    }
  }, [connectionStatus, isMicrophoneEnabled, startAudioLevelMonitoring]);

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
