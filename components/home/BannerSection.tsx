import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";

export default function BannerSection() {
  const banners = [
    {
      id: 1,
      title: "Summer Sale",
      subtitle: "Up to 50% off on all items",
      image:
        "https://thumbs.dreamstime.com/b/golden-text-deal-day-vibrant-rectangular-red-yellow-panel-crowned-golden-text-deal-day-vibrant-396696833.jpg",
      buttonText: "Shop Now",
      gradient: ["#FF69B4", "#FF1493"],
      badge: "HOT",
    },
    {
      id: 2,
      title: "New Arrivals",
      subtitle: "Discover latest trends",
      image:
        "https://thumbs.dreamstime.com/b/golden-text-deal-day-vibrant-rectangular-red-yellow-panel-crowned-golden-text-deal-day-vibrant-396696833.jpg",
      buttonText: "Explore",
      gradient: ["#FFD700", "#FFA500"],
      badge: "NEW",
    },
    {
      id: 3,
      title: "Free Shipping",
      subtitle: "On orders over $50",
      image:
        "https://thumbs.dreamstime.com/b/golden-text-deal-day-vibrant-rectangular-red-yellow-panel-crowned-golden-text-deal-day-vibrant-396696833.jpg",
      buttonText: "Learn More",
      gradient: ["#FFB6C1", "#FF69B4"],
      badge: "FREE",
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>Special Offers</Text>
        <Text style={styles.sectionSubtitle}>Limited time deals</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {banners.map((banner) => (
          <View key={banner.id} style={styles.bannerCard}>
            {/* Badge */}
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{banner.badge}</Text>
            </View>

            <Image source={{ uri: banner.image }} style={styles.bannerImage} />

            {/* Gradient Overlay */}
            <View
              style={[
                styles.gradientOverlay,
                {
                  backgroundColor: banner.gradient[0],
                },
              ]}
            />

            <View style={styles.bannerContent}>
              <Text style={styles.bannerTitle}>{banner.title}</Text>
              <Text style={styles.bannerSubtitle}>{banner.subtitle}</Text>
              <TouchableOpacity
                style={[
                  styles.bannerButton,
                  {
                    backgroundColor:
                      banner.gradient[0] === "#FFD700" ? "#000000" : "#FFFFFF",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.bannerButtonText,
                    {
                      color:
                        banner.gradient[0] === "#FFD700"
                          ? "#FFD700"
                          : banner.gradient[0],
                    },
                  ]}
                >
                  {banner.buttonText}
                </Text>
                <View style={styles.buttonIcon}>
                  <Text
                    style={[
                      styles.iconText,
                      {
                        color:
                          banner.gradient[0] === "#FFD700"
                            ? "#FFD700"
                            : banner.gradient[0],
                      },
                    ]}
                  >
                    →
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    // marginVertical: 15,
    backgroundColor: "#FFF8F0",
    paddingVertical: 10,
  },
  header: {
    alignItems: "center",
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#8B4513",
    textAlign: "center",
    textShadowColor: "#FFD700",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    marginBottom: 5,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: "#A0522D",
    textAlign: "center",
    fontWeight: "500",
  },
  scrollContent: {
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
  bannerCard: {
    backgroundColor: "white",
    borderRadius: 25,
    marginHorizontal: 10,
    width: 320,
    shadowColor: "#FF69B4",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "#FFD700",
    position: "relative",
  },
  badge: {
    position: "absolute",
    top: 15,
    right: 15,
    backgroundColor: "#FF69B4",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    zIndex: 2,
    borderWidth: 2,
    borderColor: "#FFD700",
  },
  badgeText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
    textShadowColor: "#000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  bannerImage: {
    width: "100%",
    height: 160,
  },
  gradientOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.1,
  },
  bannerContent: {
    padding: 25,
    backgroundColor: "white",
  },
  bannerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#8B4513",
    marginBottom: 8,
    textShadowColor: "#FFD700",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  bannerSubtitle: {
    fontSize: 16,
    color: "#A0522D",
    marginBottom: 20,
    fontWeight: "500",
    lineHeight: 22,
  },
  bannerButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 30,
    alignSelf: "flex-start",
    borderWidth: 2,
    borderColor: "#FFD700",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  bannerButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    marginRight: 8,
  },
  buttonIcon: {
    marginLeft: 4,
  },
  iconText: {
    fontSize: 18,
    fontWeight: "bold",
  },
});
