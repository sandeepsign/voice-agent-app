import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import VoiceAgentScreen from "@/screens/VoiceAgentScreen";
import SettingsScreen from "@/screens/SettingsScreen";
import ConnectionSetupScreen from "@/screens/ConnectionSetupScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type RootStackParamList = {
  VoiceAgent: undefined;
  Settings: undefined;
  ConnectionSetup: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="VoiceAgent"
        component={VoiceAgentScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          presentation: "modal",
          headerTitle: "Settings",
        }}
      />
      <Stack.Screen
        name="ConnectionSetup"
        component={ConnectionSetupScreen}
        options={{
          presentation: "modal",
          headerTitle: "Connect to Agent",
        }}
      />
    </Stack.Navigator>
  );
}
