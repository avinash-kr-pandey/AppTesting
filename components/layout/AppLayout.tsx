// components/layout/AppLayout.tsx
import React from "react";
import { View, StyleSheet } from "react-native";
import CustomHeader from "./CustomHeader";
import BottomTabs from "./BottomTabs";


interface AppLayoutProps {
  children: React.ReactNode;
  showHeader?: boolean;
  showTabs?: boolean;
}

export default function AppLayout({
  children,
  showHeader = true,
  showTabs = true,
}: AppLayoutProps) {
  return (
    <View style={styles.container}>
      {showHeader && <CustomHeader />}
      <View style={styles.content}>{children}</View>
      {showTabs && <BottomTabs />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    flex: 1,
  },
});
