import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";
import { AccessToken, RoomServiceClient, AgentDispatchClient } from "livekit-server-sdk";

export async function registerRoutes(app: Express): Promise<Server> {
  // LiveKit token generation endpoint
  app.post("/api/livekit/token", async (req: Request, res: Response) => {
    try {
      const { agentUrl, identity } = req.body;

      if (!agentUrl) {
        return res.status(400).json({ error: "Agent URL is required" });
      }

      if (!identity) {
        return res.status(400).json({ error: "Identity is required" });
      }

      // Get LiveKit credentials from environment
      const apiKey = process.env.LIVEKIT_API_KEY;
      const apiSecret = process.env.LIVEKIT_API_SECRET;
      const livekitUrl = process.env.LIVEKIT_URL || agentUrl;

      // If no LiveKit credentials, return a mock response for demo
      if (!apiKey || !apiSecret) {
        console.log("LiveKit credentials not configured, using demo mode");
        
        // Return demo connection info
        return res.json({
          token: "demo-token",
          wsUrl: "wss://demo.livekit.cloud", // Demo URL
          roomName: `room-${Date.now()}`,
          identity,
          message: "Running in demo mode. Configure LIVEKIT_API_KEY and LIVEKIT_API_SECRET for full functionality.",
        });
      }

      // Create a room name based on timestamp
      const roomName = `voice-agent-${Date.now()}`;

      // Create the room first using Room Service
      const roomService = new RoomServiceClient(livekitUrl, apiKey, apiSecret);
      
      try {
        // Create or get the room
        await roomService.createRoom({
          name: roomName,
          emptyTimeout: 300, // 5 minutes
          maxParticipants: 10,
        });
        console.log(`Created room: ${roomName}`);
      } catch (e: unknown) {
        // Room might already exist, which is fine
        const message = e instanceof Error ? e.message : 'Unknown error';
        console.log(`Room creation note: ${message}`);
      }

      // Dispatch the agent to join the room
      try {
        const agentDispatch = new AgentDispatchClient(livekitUrl, apiKey, apiSecret);
        await agentDispatch.createDispatch(roomName, "");
        console.log(`Agent dispatched to room: ${roomName}`);
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : 'Unknown error';
        console.log(`Agent dispatch note: ${message}`);
      }

      // Create access token
      const at = new AccessToken(apiKey, apiSecret, {
        identity,
        ttl: "1h",
      });

      // Grant permissions
      at.addGrant({
        room: roomName,
        roomJoin: true,
        canPublish: true,
        canSubscribe: true,
        canPublishData: true,
      });

      const token = await at.toJwt();

      res.json({
        token,
        wsUrl: livekitUrl,
        roomName,
        identity,
      });
    } catch (error) {
      console.error("Error generating LiveKit token:", error);
      res.status(500).json({ 
        error: "Failed to generate token",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  });

  // Health check endpoint
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ 
      status: "ok",
      timestamp: new Date().toISOString(),
      livekit: {
        configured: !!(process.env.LIVEKIT_API_KEY && process.env.LIVEKIT_API_SECRET),
      },
    });
  });

  // Agent info endpoint
  app.get("/api/agent/info", (_req: Request, res: Response) => {
    res.json({
      name: "Voice Agent",
      version: "1.0.0",
      capabilities: ["voice", "transcription"],
      status: "ready",
    });
  });

  const httpServer = createServer(app);

  return httpServer;
}
