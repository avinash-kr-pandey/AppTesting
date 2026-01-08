import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function AdSection() {
  return (
    <View style={styles.container}>
      <View style={styles.adCard}>
        {/* Golden Header Strip */}
        <View style={styles.goldenHeader}>
          <Text style={styles.promoText}>✨ PREMIUM OFFER ✨</Text>
        </View>

        <Image
          source={{
            uri: "https://thumbs.dreamstime.com/b/golden-badge-five-stars-hot-deal-banner-promotions-image-features-shiny-curved-displaying-symbolizing-premium-399015964.jpg",
          }}
          style={styles.adImage}
        />
        <View style={styles.adContent}>
          <View style={styles.titleContainer}>
            <Text style={styles.adTitle}>Exclusive Golden Deal</Text>
            <View style={styles.goldenBadge}>
              <Text style={styles.badgeText}>HOT</Text>
            </View>
          </View>
          <Text style={styles.adDescription}>
            Enjoy 30% discount on premium products. Use code:
            <Text style={styles.codeText}> GOLDEN30</Text>
          </Text>
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.adButton}>
              <Text style={styles.adButtonText}>Claim Now</Text>
            </TouchableOpacity>
            <Text style={styles.expiryText}>🎯 Limited Time</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 25,
    paddingHorizontal: 20,
  },
  adCard: {
    backgroundColor: "#FFF8F0", // Light peach background
    borderRadius: 25,
    overflow: "hidden",
    shadowColor: "#FF69B4",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
    borderWidth: 3,
    borderColor: "#FFD700",
  },
  goldenHeader: {
    backgroundColor: "#FFD700",
    paddingVertical: 8,
    alignItems: "center",
  },
  promoText: {
    color: "#8B4513",
    fontSize: 14,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  adImage: {
    width: "100%",
    height: 150,
  },
  adContent: {
    padding: 25,
    backgroundColor: "white",
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  adTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#8B4513",
    flex: 1,
    textShadowColor: "#FFD700",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  goldenBadge: {
    backgroundColor: "#FF69B4",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 15,
    marginLeft: 10,
  },
  badgeText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
  },
  adDescription: {
    fontSize: 16,
    color: "#A0522D",
    marginBottom: 20,
    lineHeight: 24,
    fontWeight: "500",
  },
  codeText: {
    color: "#FF69B4",
    fontWeight: "bold",
    fontSize: 16,
  },
  buttonContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  adButton: {
    backgroundColor: "#FF69B4",
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: "#FFD700",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  adButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
    textShadowColor: "#FF1493",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  expiryText: {
    color: "#FF69B4",
    fontSize: 14,
    fontWeight: "600",
    fontStyle: "italic",
  },
});
