// components/GlobalCartIcon.tsx
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../store/store";
import { CartItem, toggleCart } from "../store/cartSlice";
// import { RootState } from "@/app/store/store";
// import { toggleCart } from "@/app/store/cartSlice";
// import { CartItem } from "@/app/store/cartSlice"; 

export default function GlobalCartIcon() {
  const dispatch = useDispatch();
  const { items: cartItems } = useSelector((state: RootState) => state.cart);

  // Cart items count calculate karo with proper typing
  const cartItemsCount = cartItems.reduce(
    (total: number, item: CartItem) => total + item.quantity,
    0
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Fixed Cart Icon - NOW AT BOTTOM RIGHT */}
      <View style={styles.floatingCartContainer}>
        <TouchableOpacity
          style={styles.cartButton}
          onPress={() => dispatch(toggleCart())}
        >
          <Ionicons name="cart" size={24} color="white" />
          {cartItemsCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>
                {cartItemsCount > 9 ? "9+" : cartItemsCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    position: "absolute",
    bottom: 142,
    right: 0,
    left: 0,
    zIndex: 9999,
  },
  floatingCartContainer: {
    position: "absolute",
    bottom: 20,
    right: 16,
    zIndex: 10000,
  },
  cartButton: {
    backgroundColor: "#FF69B4",
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    position: "relative",
  },
  cartBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: "#FF3B30",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "white",
  },
  cartBadgeText: {
    color: "white",
    fontSize: 10,
    fontWeight: "bold",
  },
});
