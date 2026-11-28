
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

const tabIcons = {
  explore: "compass-outline",
  trips: "airplane-outline",
  saved: "heart-outline",
  profile: "person-outline",
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#304B3B",
        tabBarInactiveTintColor: "#99968E",
        tabBarStyle: {
          height: 68,
          paddingTop: 8,
          paddingBottom: 9,
          backgroundColor: "#FFFFFF",
          borderTopColor: "#ECEAE3",
          borderTopWidth: 1,
          elevation: 0,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "600",
        },
        tabBarIcon: ({ color, size }) => (
          <Ionicons
            name={tabIcons[route.name]}
            size={size}
            color={color}
          />
        ),
      })}
    >
      <Tabs.Screen name="explore" options={{ title: "Explore" }} />
      <Tabs.Screen name="trips" options={{ title: "Trips" }} />
      <Tabs.Screen name="saved" options={{ title: "Saved" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}
