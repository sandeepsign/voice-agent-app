# LiveKit Voice Agent App - Design Guidelines

## Brand Identity

**Purpose**: A mobile testing client for LiveKit voice agents, enabling developers to interact with their deployed agents in real-time.

**Aesthetic Direction**: **Tech-minimal** - Clean, focused interface that emphasizes the voice interaction. Think "mission control" meets "voice recorder" - utilitarian but refined, with subtle animations that breathe life into audio states.

**Memorable Element**: A large, pulsing audio waveform visualization that responds to both user speech and agent responses, creating an engaging visual representation of the conversation.

## Navigation Architecture

**Root Navigation**: Stack-only (single-purpose utility app)

**Screens**:
1. **Main Voice Interface** - Primary interaction screen for voice agent testing
2. **Settings** (Modal) - Agent configuration and connection settings
3. **Connection Setup** (Modal) - Initial agent URL configuration

## Screen Specifications

### 1. Main Voice Interface
**Purpose**: Real-time voice interaction with the agent

**Layout**:
- Header: Custom transparent header
  - Left: Settings icon button
  - Right: Connection status indicator (dot)
  - No title (maximizes space for visualization)
- Main content: Non-scrollable, centered vertically
  - Large circular waveform visualization (fills center)
  - Agent status text above waveform ("Listening...", "Speaking...", "Idle")
  - Microphone toggle button below waveform (primary action)
  - Connection indicator at bottom (agent URL/name)
- Safe area: top inset headerHeight + Spacing.xl, bottom inset.bottom + Spacing.xl

**Components**:
- Animated waveform circle (SVG or canvas-based)
- Large circular FAB for mic toggle (transforms between mic/stop icons)
- Status text with smooth transitions
- Subtle connection status chip

**Empty/Error States**: 
- "No agent connected" illustration with "Configure Agent" button
- "Connection lost" alert with retry option

### 2. Settings Modal
**Purpose**: Configure agent connection and app preferences

**Layout**:
- Header: Standard modal header
  - Left: Cancel text button
  - Center: "Settings" title
  - Right: Save/Done text button
- Main content: Scrollable form
  - Agent URL input field
  - Auto-connect toggle
  - Audio quality selector (Low/Medium/High)
  - Clear conversation button
  - Version/build info at bottom
- Safe area: top Spacing.xl, bottom inset.bottom + Spacing.xl

**Form Structure**: Submit via header "Done" button, cancel via header "Cancel"

### 3. Connection Setup Modal
**Purpose**: First-run configuration of agent endpoint

**Layout**:
- Header: Standard modal header
  - Left: Skip text button (if optional)
  - Center: "Connect to Agent" title
  - Right: Connect text button
- Main content: Scrollable, centered form
  - Illustration (agent-setup.png) at top
  - Heading: "Enter Agent URL"
  - Description text
  - URL input field with placeholder
  - Example URL helper text below
- Safe area: top Spacing.xl, bottom inset.bottom + Spacing.xl

## Color Palette

**Primary**: #4F46E5 (Indigo - tech-forward, trustworthy)
**Primary Dark**: #4338CA (active states)
**Primary Light**: #818CF8 (disabled states)

**Backgrounds**:
- Background: #FAFAFA (off-white, reduces eye strain)
- Surface: #FFFFFF
- Surface Elevated: #FFFFFF with shadow

**Text**:
- Primary: #111827 (near-black with warmth)
- Secondary: #6B7280 (muted for metadata)
- Tertiary: #9CA3AF (placeholders, disabled)

**Semantic**:
- Success/Active: #10B981 (green for "connected", "listening")
- Warning: #F59E0B (amber for "connecting")
- Error: #EF4444 (red for "disconnected", errors)
- Waveform: #4F46E5 with 40% opacity, animates to full opacity when active

**Borders**: #E5E7EB (subtle separation)

## Typography

**Font**: System default (SF Pro for iOS, Roboto for Android)

**Type Scale**:
- **Hero** (Agent status): 24pt, Semibold
- **Title**: 20pt, Semibold (modal headers)
- **Body**: 16pt, Regular (input fields, descriptions)
- **Caption**: 14pt, Regular (helper text, metadata)
- **Small**: 12pt, Medium (connection chips, version info)

## Visual Design

**Touchables**:
- Primary mic FAB: Solid fill with height:2, opacity:0.10, radius:2 shadow
- Secondary buttons: No shadow, scale down 0.97 on press
- Settings icon: Scale down 0.90 on press

**Waveform Design**:
- Circular visualization with 32 bars radiating from center
- Bars animate based on audio amplitude
- Smooth easing (cubic-bezier for natural motion)
- Idle state: Gentle pulsing at 60bpm rhythm
- Active state: Responds to audio levels in real-time

**Input Fields**:
- Border: 1px solid Colors.border
- Focus: Border changes to Colors.primary, no shadow
- Rounded corners: 12pt

## Assets to Generate

1. **icon.png** - App icon
   - Minimalist waveform or microphone symbol in indigo
   - WHERE USED: Device home screen

2. **splash-icon.png** - Splash screen icon
   - Simplified version of app icon
   - WHERE USED: App launch screen

3. **empty-connection.png** - No agent connected
   - Illustration of disconnected plug or broadcast symbol
   - Calm, muted colors matching palette
   - WHERE USED: Main screen empty state when no agent configured

4. **agent-setup.png** - Setup welcome
   - Friendly illustration of voice/sound waves connecting
   - WHERE USED: Connection Setup modal header

5. **avatar-agent.png** - Default agent avatar (optional)
   - Simple bot icon or waveform in circle
   - WHERE USED: Settings screen, connection indicator

**Icon Style**: Use Feather icons from @expo/vector-icons for all UI icons (mic, settings, info, etc.)