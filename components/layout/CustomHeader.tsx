// components/layout/CustomHeader.tsx
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter, usePathname } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function CustomHeader() {
  const router = useRouter();
  const pathname = usePathname();

  const getTitle = () => {
    if (pathname.includes("product-details")) return "Product Details";
    if (pathname === "/" || pathname === "/(tabs)") return "MyStore";
    if (pathname === "/about") return "About Us";
    if (pathname === "/contact") return "Contact";
    if (pathname === "/profile") return "Profile";
    return "MyStore";
  };

  const showBackButton = pathname !== "/" && pathname !== "/(tabs)";

  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        {showBackButton ? (
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
        ) : (
          <View>
            <Text style={styles.logo}>MyStore</Text>
            <Text style={styles.subtitle}>Premium Shopping</Text>
          </View>
        )}
      </View>

      <Text style={styles.title}>{getTitle()}</Text>

      <View style={styles.rightSection}>
        <TouchableOpacity style={styles.iconButton}>
          <Ionicons name="notifications-outline" size={22} color="#333" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton}>
          <Ionicons name="search" size={22} color="#333" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    height: 70,
  },
  leftSection: {
    flex: 1,
  },
  rightSection: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
  },
  logo: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FF69B4",
  },
  subtitle: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  backButton: {
    padding: 4,
  },
  iconButton: {
    padding: 4,
  },
});
