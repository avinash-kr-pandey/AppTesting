import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { Link } from "expo-router";

interface Product {
  id: number;
  title: string;
  price: number;
  category: string;
  image: string;
}

interface ProductCardProps {
  product: Product;
  layout?: "horizontal" | "vertical";
}

export default function ProductCard({
  product,
  layout = "horizontal",
}: ProductCardProps) {
  if (layout === "vertical") {
    return (
      <View style={styles.verticalCard}>
        <Image source={{ uri: product.image }} style={styles.verticalImage} />
        <View style={styles.verticalInfo}>
          <Text style={styles.productTitle} numberOfLines={2}>
            {product.title}
          </Text>
          <Text style={styles.productPrice}>${product.price}</Text>
          <Text style={styles.productCategory}>{product.category}</Text>
          <Link
            href={{
              pathname: "/product-details/[id]",
              params: { id: product.id },
            }}
            asChild
          >
            <TouchableOpacity style={styles.viewButton}>
              <Text style={styles.viewButtonText}>View Details</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.horizontalCard}>
      <Image source={{ uri: product.image }} style={styles.horizontalImage} />
      <View style={styles.horizontalInfo}>
        <Text style={styles.productTitle} numberOfLines={2}>
          {product.title}
        </Text>
        <Text style={styles.productPrice}>${product.price}</Text>
        <Text style={styles.productCategory}>{product.category}</Text>
        <Link
          href={{
            pathname: "/product-details/[id]",
            params: { id: product.id },
          }}
          asChild
        >
          <TouchableOpacity style={styles.viewButton}>
            <Text style={styles.viewButtonText}>View Product</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  horizontalCard: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  verticalCard: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 15,
    margin: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    width: 160,
  },
  horizontalImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 15,
  },
  verticalImage: {
    width: "100%",
    height: 120,
    borderRadius: 8,
    marginBottom: 10,
  },
  horizontalInfo: {
    flex: 1,
  },
  verticalInfo: {
    flex: 1,
  },
  productTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
    color: "#333",
  },
  productPrice: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#007AFF",
    marginBottom: 5,
  },
  productCategory: {
    fontSize: 14,
    color: "#666",
    marginBottom: 10,
    textTransform: "capitalize",
  },
  viewButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 5,
    alignSelf: "flex-start",
  },
  viewButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "bold",
  },
});
