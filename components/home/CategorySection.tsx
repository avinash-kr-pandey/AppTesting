// components/home/CategorySection.tsx - Contractor Version
import { Link } from "expo-router";
import React from "react";
import {
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

export default function ContractorCategorySection() {
  const jobCategories = [
    { id: 1, name: "Plumbing", icon: "🔧", count: 12, color: "#3b82f6" },
    { id: 2, name: "Electrical", icon: "⚡", count: 8, color: "#0ea5e9" },
    { id: 3, name: "Carpentry", icon: "🪚", count: 15, color: "#10b981" },
    { id: 4, name: "Painting", icon: "🎨", count: 10, color: "#f59e0b" },
    { id: 5, name: "Renovation", icon: "🏗️", count: 7, color: "#ef4444" },
    { id: 6, name: "Cleaning", icon: "🧹", count: 20, color: "#8b5cf6" },
    { id: 7, name: "Landscaping", icon: "🌿", count: 9, color: "#06b6d4" },
    { id: 8, name: "Consultation", icon: "💼", count: 5, color: "#6366f1" },
  ];

  return (
    <View style={{ marginVertical: 20, backgroundColor: "#ffffff", paddingVertical: 20, borderRadius: 24, marginHorizontal: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 3, borderWidth: 1, borderColor: "#f1f5f9" }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20, paddingHorizontal: 20 }}>
        <View>
          <Text style={{ fontSize: 22, fontWeight: "bold", color: "#0f172a" }}>Job Categories</Text>
          <Text style={{ fontSize: 14, color: "#64748b", marginTop: 4, fontWeight: "500" }}>
            Browse by specialty
          </Text>
        </View>
        <Link href="/contractor/categories" asChild>
          <TouchableOpacity style={{ backgroundColor: "#e0f2fe", paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16, borderWidth: 1, borderColor: "#bae6fd" }}>
            <Text style={{ fontSize: 14, fontWeight: "600", color: "#0369a1" }}>View All</Text>
          </TouchableOpacity>
        </Link>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8 }}
      >
        {jobCategories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={{
              borderRadius: 18,
              padding: 16,
              marginHorizontal: 6,
              alignItems: "center",
              width: 130,
              height: 160,
              backgroundColor: `${category.color}10`,
              borderWidth: 1,
              borderColor: `${category.color}20`,
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Background Pattern */}
            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: category.color,
                opacity: 0.05,
              }}
            />

            <View
              style={{
                padding: 6,
                borderRadius: 18,
                borderWidth: 2,
                borderColor: category.color,
                backgroundColor: `${category.color}15`,
                marginBottom: 12,
              }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: category.color,
                }}
              >
                <Text style={{ fontSize: 20, color: "#ffffff" }}>{category.icon}</Text>
              </View>
            </View>

            <Text style={{ fontSize: 15, fontWeight: "bold", color: "#0f172a", textAlign: "center", marginBottom: 6, lineHeight: 20, minHeight: 40 }} numberOfLines={2}>
              {category.name}
            </Text>
            <Text style={{ fontSize: 12, color: "#64748b", fontWeight: "600", marginTop: 2 }}>
              {category.count}+ jobs
            </Text>

            {/* Shine Effect */}
            <View style={{ position: "absolute", top: -40, left: -40, width: 60, height: 60, backgroundColor: "rgba(255, 255, 255, 0.3)", borderRadius: 30, transform: [{ rotate: "45deg" }] }} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}