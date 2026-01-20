# Phone Testing Guide for Voice Agent App

This guide explains how to test the Voice Agent app with full audio capabilities on your phone.

## Why Development Build is Needed

The Voice Agent app uses LiveKit for real-time voice communication. LiveKit requires native WebRTC code which is not available in Expo Go. To test on your phone with actual voice, you need to create a development build.

## Prerequisites

1. **For iOS**: A Mac with Xcode installed
2. **For Android**: Android Studio installed
3. **Node.js** and **npm** installed
4. **EAS CLI** (optional, for cloud builds)

## Option 1: Local Development Build (Recommended)

### Step 1: Install Native Dependencies

Add the LiveKit React Native SDK to your project:

```bash
npx expo install @livekit/react-native @livekit/react-native-webrtc
```

### Step 2: Update app.json

Add the LiveKit plugin to your app.json:

```json
{
  "expo": {
    "plugins": [
      "@livekit/react-native-webrtc"
    ]
  }
}
```

### Step 3: Prebuild the Native Code

Generate the native iOS and Android projects:

```bash
npx expo prebuild
```

### Step 4: Run on Device

**For iOS (requires Mac):**
```bash
npx expo run:ios --device
```

**For Android:**
```bash
npx expo run:android --device
```

## Option 2: EAS Build (Cloud Build)

If you don't have a Mac or Android Studio, you can use Expo's cloud build service.

### Step 1: Install EAS CLI

```bash
npm install -g eas-cli
```

### Step 2: Configure EAS

```bash
eas login
eas build:configure
```

### Step 3: Create Development Build

**For iOS:**
```bash
eas build --profile development --platform ios
```

**For Android:**
```bash
eas build --profile development --platform android
```

### Step 4: Install on Device

Once the build completes, download and install the APK (Android) or use TestFlight (iOS).

## Permissions Required

The app will request these permissions on first launch:
- **Microphone**: Required for voice input
- **Audio Playback**: Required for hearing the agent's responses

## Troubleshooting

### Audio not working?
1. Check that microphone permissions are granted
2. Ensure your device's volume is not muted
3. Try toggling the microphone off and on

### Connection issues?
1. Verify your internet connection
2. Check that the LiveKit server URL is correct
3. Ensure the LiveKit credentials are properly configured

### Build errors?
1. Run `npx expo prebuild --clean` to regenerate native code
2. For iOS: Open in Xcode and resolve any signing issues
3. For Android: Ensure Android SDK is properly configured

## Current Limitations

- Web version works in browsers that support WebRTC
- iOS Simulator and Android Emulator may have limited audio support
- For best results, test on a physical device
