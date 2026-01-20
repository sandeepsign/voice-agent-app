# Voice Agent

## Overview

A mobile testing client for LiveKit voice agents built with Expo and React Native. The app enables developers to interact with their deployed voice agents in real-time through a clean, minimal interface featuring voice visualization and connection management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: Expo SDK 54 with React Native 0.81 and React 19
- Uses the new React Native architecture with React Compiler enabled
- Babel module resolver provides path aliases (`@/` → `./client`, `@shared/` → `./shared`)

**Navigation**: React Navigation (native-stack and bottom-tabs)
- Stack-only navigation for this single-purpose utility app
- Three screens: VoiceAgentScreen (main), SettingsScreen (modal), ConnectionSetupScreen (modal)

**State Management**: 
- TanStack React Query for server state
- React hooks (`useState`, `useCallback`, `useRef`) for local state
- AsyncStorage for persistent settings (agent URL, auto-connect, audio quality)

**Animations**: React Native Reanimated for smooth animations
- Waveform visualization that responds to audio levels
- Pulsing microphone button and status indicators

**Styling**: Custom theme system in `@/constants/theme.ts`
- Light/dark mode support using system color scheme
- Consistent spacing, typography, and border radius tokens
- Indigo primary color (#4F46E5) with status colors for feedback

### Backend Architecture

**Server**: Express.js 5 with TypeScript (compiled via `tsx` in dev, `esbuild` in production)
- Serves static web build in production
- CORS configured for Replit domains and localhost

**API Endpoints**:
- `POST /api/livekit/token` - Generates LiveKit access tokens for voice agent connections
- Falls back to demo mode if LiveKit credentials not configured

**Database**: Drizzle ORM with PostgreSQL schema defined in `@shared/schema.ts`
- Currently includes a basic users table
- Uses in-memory storage (`MemStorage`) as default implementation

### Voice Agent Integration

**LiveKit Integration**: Uses `livekit-server-sdk` for token generation
- Tokens include room join permissions with 1-hour TTL
- WebSocket connections managed in `useAgentConnection` hook
- Audio level simulation for UI feedback when microphone is active

### Build System

- **Development**: Expo dev server with Metro bundler, Express API runs separately
- **Production**: Static web export via custom build script, Express serves built assets
- **Database**: Drizzle Kit for schema push (`npm run db:push`)

## External Dependencies

**LiveKit** (Voice Communication)
- Requires `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, and `LIVEKIT_URL` environment variables
- Falls back to demo mode without credentials

**PostgreSQL** (Database)
- Requires `DATABASE_URL` environment variable for Drizzle ORM
- Schema defined in `shared/schema.ts`

**Expo Services**
- Splash screen, fonts (Nunito), haptics, image handling
- Web browser integration for external links

**Key npm packages**:
- `react-native-reanimated` - Animations
- `react-native-gesture-handler` - Touch handling
- `@react-native-async-storage/async-storage` - Local persistence
- `react-native-svg` - Waveform visualization
- `expo-haptics` - Tactile feedback (native only)