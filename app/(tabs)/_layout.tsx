import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#4CAF50", 
        tabBarInactiveTintColor: "#888", 
      }}
    >
      <Tabs.Screen
        name="SplashScreen"
        options={{
          href: null,
          tabBarStyle: { display: "none" },
        }}
      />

      <Tabs.Screen
        name="LoginScreen"
        options={{
          href: null,
          tabBarStyle: { display: "none" }, 
        }}
      />

      <Tabs.Screen
        name="(tabs)/index"
        options={{
          tabBarLabel: "Home",
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="home" size={26} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="(tabs)/explore"
        options={{
          tabBarLabel: "Explore",
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="magnify" size={26} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}