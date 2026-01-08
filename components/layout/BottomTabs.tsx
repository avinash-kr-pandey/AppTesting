// components/layout/BottomTabs.tsx
import React from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import { useRouter, usePathname } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function BottomTabs() {
  const router = useRouter();
  const pathname = usePathname();

  const tabs = [
    {
      name: "Home",
      route: "/",
      icon: "home-outline",
      activeIcon: "home",
    },
    {
      name: "About",
      route: "/about",
      icon: "information-circle-outline",
      activeIcon: "information-circle",
    },
    {
      name: "Contact",
      route: "/contact",
      icon: "mail-outline",
      activeIcon: "mail",
    },
    {
      name: "Profile",
      route: "/profile",
      icon: "person-outline",
      activeIcon: "person",
    },
  ];

  const isActive = (route: string) => {
    if (route === "/") {
      return pathname === "/" || pathname === "/(tabs)";
    }
    return pathname === route;
  };

  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const active = isActive(tab.route);
        return (
          <TouchableOpacity
            key={tab.name}
            style={styles.tab}
            onPress={() => router.push(tab.route as any)}
          >
            <Ionicons
              name={active ? (tab.activeIcon as any) : (tab.icon as any)}
              size={24}
              color={active ? "#FF69B4" : "#666"}
            />
            <Text
              style={[styles.tabText, { color: active ? "#FF69B4" : "#666" }]}
            >
              {tab.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "white",
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    paddingVertical: 8,
    paddingHorizontal: 16,
    height: 70,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  tabText: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: "500",
  },
});
