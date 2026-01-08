// app/_layout.tsx
import CartSheet from "@/components/cart/CartSheet";
import GlobalCartIcon from "@/components/cart/GlobalCartIcon";
import { store } from "@/components/store/store";
import '@/polyfills';

import { initDatabase } from "@/database/database";
import { syncService } from "@/services/syncService";
import NetInfo from "@react-native-community/netinfo";
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native"; // Added
import { Provider } from "react-redux";
import Login from "./login";
import SplashScreen from "./SplashScreen";

// User Type Definition
interface UserInfo {
  id: string;
  name: string;
  email: string | null;
  photo: string | null;
  loginMethod: "google" | "guest" | "email" | "offline"; // Updated
  loginTime: string;
  isLoggedIn: boolean;
}

export default function RootLayout() {
  const [appState, setAppState] = useState<"splash" | "login" | "main">(
    "splash"
  );
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [isDbInitialized, setIsDbInitialized] = useState(false);

  // Initialize database and network
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // 1. Database initialize karo
        console.log("Initializing database...");
        await initDatabase();
        setIsDbInitialized(true);
        console.log("Database initialized successfully");

        // 2. Network status check karo
        const netState = await NetInfo.fetch();
        console.log(
          "Initial network state:",
          netState.isConnected ? "ONLINE" : "OFFLINE"
        );

        // 3. Auto-sync setup (if online)
        if (netState.isConnected) {
          // Use setTimeout instead of setImmediate
          setTimeout(() => {
            syncService.triggerSync();
          }, 3000);
        }
      } catch (error) {
        console.error("App initialization failed:", error);
        setIsDbInitialized(true);
      }
    };

    initializeApp();
  }, []);

  // Handle Splash Screen finish
  const handleSplashFinish = () => {
    setAppState("login");
  };

  // Handle successful login
  const handleLoginSuccess = async (userData: UserInfo) => {
    console.log("Login successful for user:", userData.name);
    setUserInfo(userData);
    setAppState("main");

    // User login ke baad sync trigger karo
    setTimeout(() => {
      syncService.triggerSync();
    }, 2000);
  };

  // Handle guest/skip continuation
  const handleGuestContinue = async () => {
    console.log("Continuing as guest/skip");
    setAppState("main");
  };

  // Render based on app state
  const renderContent = () => {
    if (!isDbInitialized && appState !== "splash") {
      return <SplashScreen onFinish={handleSplashFinish} />;
    }

    switch (appState) {
      case "splash":
        return <SplashScreen onFinish={handleSplashFinish} />;
      case "login":
        return (
          <Login
            onLoginSuccess={handleLoginSuccess}
            onGuestContinue={handleGuestContinue}
          />
        );
      case "main":
        return <MainAppContent userInfo={userInfo} />;
      default:
        return <SplashScreen onFinish={handleSplashFinish} />;
    }
  };

  return <Provider store={store}>{renderContent()}</Provider>;
}

// Main App Component
function MainAppContent({ userInfo }: { userInfo: UserInfo | null }) {
  // Network status indicator (optional)
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      if (state.isConnected) {
        // Online aate hi sync trigger karo
        syncService.triggerSync();
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <>
      {/* Show Global Cart Icon only if user is logged in or guest */}
      {userInfo && <GlobalCartIcon />}

      {/* Network Status Indicator */}
      <NetworkStatusIndicator />

      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="product-details/[id]"
          options={{
            headerShown: true,
            title: "Product Details",
            headerStyle: { backgroundColor: "#FF69B4" },
            headerTintColor: "#FFFFFF",
          }}
        />
        <Stack.Screen
          name="shipping"
          options={{
            headerShown: true,
            title: "Shipping",
            headerStyle: { backgroundColor: "#FF69B4" },
            headerTintColor: "#FFFFFF",
          }}
        />
        <Stack.Screen
          name="invoice"
          options={{
            headerShown: true,
            title: "Invoice",
            headerStyle: { backgroundColor: "#FF69B4" },
            headerTintColor: "#FFFFFF",
          }}
        />

        {/* Add Contractor App Screens */}
        <Stack.Screen
          name="contractor/jobs"
          options={{
            headerShown: true,
            title: "My Jobs",
            headerStyle: { backgroundColor: "#4CAF50" },
            headerTintColor: "#FFFFFF",
          }}
        />
        <Stack.Screen
          name="contractor/add-job"
          options={{
            headerShown: true,
            title: "Add New Job",
            headerStyle: { backgroundColor: "#4CAF50" },
            headerTintColor: "#FFFFFF",
          }}
        />
        <Stack.Screen
          name="contractor/job-details/[id]"
          options={{
            headerShown: true,
            title: "Job Details",
            headerStyle: { backgroundColor: "#4CAF50" },
            headerTintColor: "#FFFFFF",
          }}
        />
      </Stack>

      <CartSheet />
    </>
  );
}

// Network Status Indicator Component - FIXED for React Native
function NetworkStatusIndicator() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsOnline(state.isConnected || false);
    });

    return () => unsubscribe();
  }, []);

  if (isOnline) return null;

  return (
    <View style={styles.networkIndicator}>
      <Text style={styles.networkText}>
        📶 You are offline. Changes will be synced when you reconnect.
      </Text>
    </View>
  );
}

// Styles for React Native
const styles = StyleSheet.create({
  networkIndicator: {
    position: "absolute",
    top: Platform.OS === 'ios' ? 40 : 0, // Adjust for status bar
    left: 0,
    right: 0,
    backgroundColor: "#FF9800",
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
  networkText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 14,
    textAlign: "center",
  },
});