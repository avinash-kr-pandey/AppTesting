// app/(tabs)/_layout.tsx - Contractor App with 4 Tabs
import "@/polyfills.ts";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { StyleSheet, TouchableOpacity, View } from "react-native";

function SyncIcon() {
  return (
    <TouchableOpacity
      style={styles.syncIconContainer}
      onPress={() => {
        // Sync trigger logic here
        console.log("Manual sync triggered");
      }}
    >
      <MaterialIcons name="sync" size={24} color="#ffffff" />
    </TouchableOpacity>
  );
}

export default function ContractorTabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#3b82f6",
        tabBarInactiveTintColor: "#64748b",
        tabBarStyle: {
          backgroundColor: "#ffffff",
          borderTopWidth: 1,
          borderTopColor: "#e2e8f0",
          height: 60,
          paddingTop: 8,
          paddingBottom: 8,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 4,
        },
        headerStyle: {
          backgroundColor: "#3b82f6",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 4,
        },
        headerTintColor: "#FFFFFF",
        headerTitleStyle: {
          fontWeight: "bold",
          fontSize: 20,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
          marginBottom: 4,
        },
        headerRight: () => <SyncIcon />,
      }}
    >
      {/* TAB 1: Home (Dashboard) */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          headerTitle: "Contractor Dashboard",
          tabBarIcon: ({ focused, color }) => (
            <View
              style={[
                styles.iconContainer,
                focused && styles.iconContainerFocused,
              ]}
            >
              <Ionicons name="home" size={24} color={color} />
            </View>
          ),
        }}
      />

      {/* TAB 2: About */}
      <Tabs.Screen
        name="about"
        options={{
          title: "About",
          headerTitle: "About Contractor App",
          tabBarIcon: ({ focused, color }) => (
            <View
              style={[
                styles.iconContainer,
                focused && styles.iconContainerFocused,
              ]}
            >
              <Ionicons name="information-circle" size={24} color={color} />
            </View>
          ),
        }}
      />

      {/* TAB 3: Contact */}
      <Tabs.Screen
        name="contact"
        options={{
          title: "Contact",
          headerTitle: "Contact Support",
          tabBarIcon: ({ focused, color }) => (
            <View
              style={[
                styles.iconContainer,
                focused && styles.iconContainerFocused,
              ]}
            >
              <Ionicons name="mail" size={24} color={color} />
            </View>
          ),
        }}
      />

      {/* TAB 4: Profile */}
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          headerTitle: "My Profile",
          tabBarIcon: ({ focused, color }) => (
            <View
              style={[
                styles.iconContainer,
                focused && styles.iconContainerFocused,
              ]}
            >
              <Ionicons name="person" size={24} color={color} />
            </View>
          ),
        }}
      />

      {/* HIDDEN SCREENS - Not shown in tab bar */}
      
      {/* Contractor Job Screens */}
      <Tabs.Screen
        name="contractor"
        options={{
          href: null, // Hide from tab bar
        }}
      />
      
      <Tabs.Screen
        name="add-job"
        options={{
          href: null, // Hide from tab bar
        }}
      />
      
      <Tabs.Screen
        name="job-details/[id]"
        options={{
          href: null,
        }}
      />
      
      <Tabs.Screen
        name="contractor/job-details/[id]"
        options={{
          href: null,
        }}
      />
      
      <Tabs.Screen
        name="contractor/jobs"
        options={{
          href: null,
        }}
      />

      {/* Other hidden screens */}
      <Tabs.Screen name="categories" options={{ href: null }} />
      <Tabs.Screen name="invoice" options={{ href: null }} />
      <Tabs.Screen name="shipping" options={{ href: null }} />
      <Tabs.Screen name="product-details/[id]" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: 2,
  },
  iconContainerFocused: {
    backgroundColor: "rgba(59, 130, 246, 0.1)",
  },
  syncIconContainer: {
    marginRight: 15,
    position: "relative",
    padding: 8,
    borderRadius: 8,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
});