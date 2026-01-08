import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
} from "react-native";
import { Link, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

export default function CategoriesPage() {
  const router = useRouter();

  const allCategories = [
    { id: 1, name: "Electronics", icon: "📱", count: 45, color: "#FF69B4" },
    { id: 2, name: "Fashion", icon: "👗", count: 32, color: "#FFD700" },
    { id: 3, name: "Jewelery", icon: "💎", count: 28, color: "#FF69B4" },
    { id: 4, name: "Books", icon: "📚", count: 15, color: "#FFD700" },
    { id: 5, name: "Sports", icon: "⚽", count: 22, color: "#FF69B4" },
    { id: 6, name: "Home & Garden", icon: "🏠", count: 18, color: "#FFD700" },
    { id: 7, name: "Beauty & Care", icon: "💄", count: 25, color: "#FF69B4" },
    { id: 8, name: "Toys & Games", icon: "🧸", count: 20, color: "#FFD700" },
    { id: 9, name: "Automotive", icon: "🚗", count: 16, color: "#FF69B4" },
    { id: 10, name: "Health", icon: "🏥", count: 24, color: "#FFD700" },
    { id: 11, name: "Food & Drinks", icon: "🍔", count: 30, color: "#FF69B4" },
    { id: 12, name: "Art & Crafts", icon: "🎨", count: 12, color: "#FFD700" },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={22} color="#8B4513" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>All Categories</Text>
          <Text style={styles.headerSubtitle}>Discover amazing products</Text>
        </View>
        <View style={styles.headerRight} />
      </View>

      {/* Categories Count */}
      <View style={styles.categoriesCountContainer}>
        <Text style={styles.categoriesCount}>
          {allCategories.length} Categories Available
        </Text>
      </View>

      {/* Categories Grid */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.gridContainer}
      >
        {allCategories.map((category, index) => (
          <View key={category.id} style={styles.cardWrapper}>
            <Link href={`/category/${category.id}`} asChild>
              <TouchableOpacity
                style={[
                  styles.categoryCard,
                  {
                    backgroundColor:
                      category.color === "#FFD700"
                        ? "rgba(255, 215, 0, 0.08)"
                        : "rgba(255, 105, 180, 0.08)",
                  },
                ]}
              >
                {/* Animated Background Effect */}
                <View style={styles.cardBackground}>
                  <View
                    style={[
                      styles.gradientEffect,
                      {
                        backgroundColor: category.color,
                        opacity: 0.15,
                      },
                    ]}
                  />
                </View>

                {/* Icon Section */}
                <View style={styles.iconSection}>
                  <View
                    style={[
                      styles.iconWrapper,
                      {
                        borderColor: category.color,
                        backgroundColor:
                          category.color === "#FFD700"
                            ? "rgba(255, 215, 0, 0.15)"
                            : "rgba(255, 105, 180, 0.15)",
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.iconContainer,
                        {
                          backgroundColor: category.color,
                          shadowColor: category.color,
                        },
                      ]}
                    >
                      <Text style={styles.categoryIcon}>{category.icon}</Text>
                    </View>
                  </View>
                </View>

                {/* Content Section */}
                <View style={styles.contentSection}>
                  <Text style={styles.categoryName} numberOfLines={2}>
                    {category.name}
                  </Text>
                  <Text style={styles.categoryCount}>
                    {category.count}+ products
                  </Text>
                </View>

                {/* Shine Effect */}
                <View
                  style={[
                    styles.shineEffect,
                    {
                      backgroundColor: category.color,
                      opacity: 0.1,
                    },
                  ]}
                />

                {/* Corner Accent */}
                <View
                  style={[
                    styles.cornerAccent,
                    {
                      backgroundColor: category.color,
                      opacity: 0.2,
                    },
                  ]}
                />
              </TouchableOpacity>
            </Link>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8F0",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#FFF8F0",
    borderBottomWidth: 3,
    borderBottomColor: "#FFD700",
    shadowColor: "#FF69B4",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  backButton: {
    padding: 10,
    borderRadius: 20,
    backgroundColor: "rgba(255, 215, 0, 0.2)",
    borderWidth: 2,
    borderColor: "#FFD700",
    marginRight: 15,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#8B4513",
    textShadowColor: "#FFD700",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#A0522D",
    fontWeight: "500",
    opacity: 0.8,
  },
  headerRight: {
    width: 40,
  },
  categoriesCountContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: "rgba(255, 215, 0, 0.1)",
    marginHorizontal: 15,
    marginTop: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FFD700",
  },
  categoriesCount: {
    fontSize: 14,
    fontWeight: "600",
    color: "#8B4513",
    textAlign: "center",
  },
  scrollView: {
    flex: 1,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  cardWrapper: {
    width: "48%",
    marginBottom: 14,
  },
  categoryCard: {
    borderRadius: 20,
    padding: 16,
    alignItems: "center",
    height: 180,
    borderWidth: 2,
    borderColor: "#FFD700",
    position: "relative",
    overflow: "hidden",
    shadowColor: "#FF69B4",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  cardBackground: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  gradientEffect: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  iconSection: {
    alignItems: "center",
    marginBottom: 12,
  },
  iconWrapper: {
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  categoryIcon: {
    fontSize: 22,
  },
  contentSection: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  categoryName: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#8B4513",
    textAlign: "center",
    marginBottom: 6,
    lineHeight: 20,
    minHeight: 40,
    textShadowColor: "rgba(255, 215, 0, 0.3)",
    textShadowOffset: { width: 0.5, height: 0.5 },
    textShadowRadius: 1,
  },
  categoryCount: {
    fontSize: 12,
    color: "#A0522D",
    fontWeight: "600",
    textAlign: "center",
    backgroundColor: "rgba(255, 255, 255, 0.7)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 215, 0, 0.3)",
  },
  shineEffect: {
    position: "absolute",
    top: -20,
    right: -20,
    width: 60,
    height: 60,
    borderRadius: 30,
    transform: [{ rotate: "45deg" }],
  },
  cornerAccent: {
    position: "absolute",
    bottom: -10,
    left: -10,
    width: 30,
    height: 30,
    borderRadius: 15,
  },
});
