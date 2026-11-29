import { Stack } from "expo-router";
import { SavedDestinationsProvider } from "../context/SavedDestinationsContext";

export default function RootLayout() {
  return (
    <SavedDestinationsProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="destination-details" />
        <Stack.Screen name="trip-details" />
      </Stack>
    </SavedDestinationsProvider>
  );
}