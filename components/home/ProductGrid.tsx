// components/home/ProductGrid.tsx
import { useRouter } from "expo-router";
import React from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// Properly defined Product interface
interface Product {
  id: number;
  title: string;
  price: number;
  category: string;
  image: string;
  rating?: number | { rate: number; count: number };
  isFeatured?: boolean;
}

interface ProductGridProps {
  products: Product[];
  title: string;
  layout?: "horizontal" | "vertical";
  showViewAll?: boolean;
  onViewAll?: () => void;
  onProductPress?: (product: Product) => void;
}

export default function ProductGrid({
  products = [],
  title,
  layout = "horizontal",
  showViewAll = false,
  onViewAll,
  onProductPress,
}: ProductGridProps) {
  const router = useRouter();

  // Default product press handler
  const handleProductPress = (product: Product) => {
    if (onProductPress) {
      onProductPress(product);
    } else {
      // Default navigation to product details
      router.push(`/product-details/${product.id}`);
    }
  };

  // Safe rating extraction function
  const getRating = (
    rating: number | { rate: number; count: number } | undefined
  ): number => {
    if (!rating) return 0;
    if (typeof rating === "number") return rating;
    return rating.rate;
  };

  // Clean products data
  const cleanProducts = products.map((product) => ({
    ...product,
    rating: getRating(product.rating),
  }));

  // Simple Vertical Item Renderer
  const renderVerticalItem = ({ item }: { item: Product }) => {
    const ratingValue = getRating(item.rating);

    return (
      <TouchableOpacity
        style={styles.verticalCard}
        onPress={() => handleProductPress(item)}
      >
        {item.isFeatured && (
          <View style={styles.featuredBadge}>
            <Text style={styles.featuredText}>🔥 Featured</Text>
          </View>
        )}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: item.image }}
            style={styles.verticalImage}
            resizeMode="cover"
          />
          {ratingValue > 0 && (
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingText}>⭐ {ratingValue.toFixed(1)}</Text>
            </View>
          )}
        </View>
        <View style={styles.productInfo}>
          <Text style={styles.productTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.productCategory}>{item.category}</Text>
          <Text style={styles.productPrice}>${item.price}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  // Empty State
  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No products available</Text>
      <Text style={styles.emptySubtext}>Check back later for new arrivals</Text>
    </View>
  );

  const keyExtractor = (item: Product) => item.id.toString();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.sectionTitle}>{title}</Text>
          <Text style={styles.sectionSubtitle}>Premium quality products</Text>
        </View>
        {showViewAll && (
          <TouchableOpacity onPress={onViewAll} style={styles.viewAllButton}>
            <Text style={styles.viewAllText}>View All →</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={cleanProducts}
        renderItem={renderVerticalItem}
        keyExtractor={keyExtractor}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
        ListEmptyComponent={renderEmpty}
        initialNumToRender={4}
      />
    </View>
  );
}

// Styles remain the same...
const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    padding: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    paddingHorizontal: 5,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#8B4513",
  },
  sectionSubtitle: {
    fontSize: 14,
    color: "#A0522D",
    marginTop: 2,
    fontWeight: "500",
  },
  viewAllButton: {
    backgroundColor: "#FF69B4",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "white",
  },
  verticalCard: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 16,
    padding: 12,
    margin: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    minHeight: 200,
  },
  verticalImage: {
    width: "100%",
    height: 100,
    borderRadius: 12,
  },
  imageContainer: {
    alignItems: "center",
    marginBottom: 10,
    position: "relative",
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  productInfo: {
    flex: 1,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 4,
    color: "#333",
    lineHeight: 18,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FF69B4",
    marginTop: 4,
  },
  productCategory: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
    textTransform: "capitalize",
    fontWeight: "500",
  },
  featuredBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "#FFD700",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    zIndex: 2,
  },
  featuredText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#8B4513",
  },
  ratingBadge: {
    position: "absolute",
    bottom: -4,
    right: -4,
    backgroundColor: "#FF69B4",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  ratingText: {
    fontSize: 9,
    fontWeight: "bold",
    color: "white",
  },
  emptyContainer: {
    alignItems: "center",
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#666",
    textAlign: "center",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
  },
});
