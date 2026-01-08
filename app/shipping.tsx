// app/shipping.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/components/store/store";
import { CartItem, clearCart } from "@/components/store/cartSlice";
// import { RootState } from "@/app/store/store";
// import { clearCart } from "@/app/store/cartSlice";
// import { CartItem } from "@/app/store/cartSlice"; 

interface ShippingForm {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  paymentMethod: "card" | "cash" | "upi";
}

export default function ShippingPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { items, total } = useSelector((state: RootState) => state.cart);

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<ShippingForm>({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "India",
    paymentMethod: "card",
  });

  const shippingCost = total > 50 ? 0 : 10;
  const tax = total * 0.18; // 18% tax
  const finalTotal = total + shippingCost + tax;

  const handleInputChange = (field: keyof ShippingForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = (): boolean => {
    if (!form.fullName.trim()) {
      Alert.alert("Error", "Please enter your full name");
      return false;
    }
    if (!form.email.trim() || !form.email.includes("@")) {
      Alert.alert("Error", "Please enter a valid email address");
      return false;
    }
    if (!form.phone.trim() || form.phone.length < 10) {
      Alert.alert("Error", "Please enter a valid phone number");
      return false;
    }
    if (!form.address.trim()) {
      Alert.alert("Error", "Please enter your address");
      return false;
    }
    if (!form.city.trim()) {
      Alert.alert("Error", "Please enter your city");
      return false;
    }
    if (!form.state.trim()) {
      Alert.alert("Error", "Please enter your state");
      return false;
    }
    if (!form.zipCode.trim()) {
      Alert.alert("Error", "Please enter your ZIP code");
      return false;
    }
    return true;
  };

  const handlePlaceOrder = async () => {
    if (!validateForm()) return;

    setLoading(true);

    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      const orderId = `ORD${Date.now()}`;

      // Clear cart and navigate to invoice
      dispatch(clearCart());
      router.push({
        pathname: "/invoice",
        params: {
          orderId,
          total: finalTotal.toFixed(2),
          shippingAddress: `${form.address}, ${form.city}, ${form.state} - ${form.zipCode}`,
        },
      });
    }, 2000);
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Ionicons name="cart-outline" size={64} color="#CCC" />
          <Text style={styles.emptyText}>Your cart is empty</Text>
          <Text style={styles.emptySubtext}>
            Add some products to proceed with shipping
          </Text>
          <TouchableOpacity
            style={styles.continueShoppingButton}
            onPress={() => router.back()}
          >
            <Text style={styles.continueShoppingText}>Continue Shopping</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
       

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          {/* Shipping Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Shipping Information</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name *</Text>
              <TextInput
                style={styles.input}
                value={form.fullName}
                onChangeText={(value) => handleInputChange("fullName", value)}
                placeholder="Enter your full name"
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Email *</Text>
                <TextInput
                  style={styles.input}
                  value={form.email}
                  onChangeText={(value) => handleInputChange("email", value)}
                  placeholder="your@email.com"
                  keyboardType="email-address"
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.label}>Phone *</Text>
                <TextInput
                  style={styles.input}
                  value={form.phone}
                  onChangeText={(value) => handleInputChange("phone", value)}
                  placeholder="9876543210"
                  keyboardType="phone-pad"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Address *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={form.address}
                onChangeText={(value) => handleInputChange("address", value)}
                placeholder="Enter your complete address"
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>City *</Text>
                <TextInput
                  style={styles.input}
                  value={form.city}
                  onChangeText={(value) => handleInputChange("city", value)}
                  placeholder="Your city"
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.label}>State *</Text>
                <TextInput
                  style={styles.input}
                  value={form.state}
                  onChangeText={(value) => handleInputChange("state", value)}
                  placeholder="Your state"
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>ZIP Code *</Text>
                <TextInput
                  style={styles.input}
                  value={form.zipCode}
                  onChangeText={(value) => handleInputChange("zipCode", value)}
                  placeholder="123456"
                  keyboardType="number-pad"
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.label}>Country</Text>
                <TextInput
                  style={styles.input}
                  value={form.country}
                  onChangeText={(value) => handleInputChange("country", value)}
                  placeholder="Country"
                  editable={false}
                />
              </View>
            </View>
          </View>

          {/* Payment Method */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Method</Text>

            <TouchableOpacity
              style={[
                styles.paymentOption,
                form.paymentMethod === "card" && styles.paymentOptionSelected,
              ]}
              onPress={() => handleInputChange("paymentMethod", "card")}
            >
              <Ionicons
                name={
                  form.paymentMethod === "card"
                    ? "radio-button-on"
                    : "radio-button-off"
                }
                size={24}
                color="#FF69B4"
              />
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentTitle}>Credit/Debit Card</Text>
                <Text style={styles.paymentDescription}>
                  Pay securely with your card
                </Text>
              </View>
              <Ionicons name="card" size={24} color="#666" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.paymentOption,
                form.paymentMethod === "upi" && styles.paymentOptionSelected,
              ]}
              onPress={() => handleInputChange("paymentMethod", "upi")}
            >
              <Ionicons
                name={
                  form.paymentMethod === "upi"
                    ? "radio-button-on"
                    : "radio-button-off"
                }
                size={24}
                color="#FF69B4"
              />
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentTitle}>UPI Payment</Text>
                <Text style={styles.paymentDescription}>
                  Google Pay, PhonePe, Paytm
                </Text>
              </View>
              <Ionicons name="phone-portrait" size={24} color="#666" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.paymentOption,
                form.paymentMethod === "cash" && styles.paymentOptionSelected,
              ]}
              onPress={() => handleInputChange("paymentMethod", "cash")}
            >
              <Ionicons
                name={
                  form.paymentMethod === "cash"
                    ? "radio-button-on"
                    : "radio-button-off"
                }
                size={24}
                color="#FF69B4"
              />
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentTitle}>Cash on Delivery</Text>
                <Text style={styles.paymentDescription}>
                  Pay when you receive
                </Text>
              </View>
              <Ionicons name="cash" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Order Summary */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Order Summary</Text>

            {items.map((item: CartItem) => (
              <View key={item.id} style={styles.orderItem}>
                <View style={styles.orderItemInfo}>
                  <Text style={styles.orderItemName} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.orderItemQuantity}>
                    Qty: {item.quantity}
                  </Text>
                </View>
                <Text style={styles.orderItemPrice}>
                  ${(item.price * item.quantity).toFixed(2)}
                </Text>
              </View>
            ))}

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>${total.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Shipping</Text>
              <Text style={styles.summaryValue}>
                {shippingCost === 0 ? "FREE" : `$${shippingCost.toFixed(2)}`}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tax (18%)</Text>
              <Text style={styles.summaryValue}>${tax.toFixed(2)}</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${finalTotal.toFixed(2)}</Text>
            </View>
          </View>
        </ScrollView>

        {/* Fixed Footer */}
        <View style={styles.footer}>
          <View style={styles.footerTotal}>
            <Text style={styles.footerTotalLabel}>Total Amount:</Text>
            <Text style={styles.footerTotalAmount}>
              ${finalTotal.toFixed(2)}
            </Text>
          </View>
          <TouchableOpacity
            style={[
              styles.placeOrderButton,
              loading && styles.placeOrderButtonDisabled,
            ]}
            onPress={handlePlaceOrder}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Ionicons name="lock-closed" size={20} color="#fff" />
                <Text style={styles.placeOrderButtonText}>Place Order</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  headerPlaceholder: {
    width: 32,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
  },
  paymentOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    marginBottom: 12,
  },
  paymentOptionSelected: {
    borderColor: "#FF69B4",
    backgroundColor: "#FFF0F5",
  },
  paymentInfo: {
    flex: 1,
    marginLeft: 12,
  },
  paymentTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  paymentDescription: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  orderItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  orderItemInfo: {
    flex: 1,
    marginRight: 12,
  },
  orderItemName: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
  orderItemQuantity: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  orderItemPrice: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FF69B4",
  },
  divider: {
    height: 1,
    backgroundColor: "#f0f0f0",
    marginVertical: 12,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  summaryLabel: {
    fontSize: 14,
    color: "#666",
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  totalValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FF69B4",
  },
  footer: {
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    padding: 16,
    gap: 12,
  },
  footerTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerTotalLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  footerTotalAmount: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FF69B4",
  },
  placeOrderButton: {
    backgroundColor: "#FF69B4",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  placeOrderButtonDisabled: {
    backgroundColor: "#CCC",
  },
  placeOrderButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#666",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
    marginBottom: 24,
  },
  continueShoppingButton: {
    backgroundColor: "#FF69B4",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  continueShoppingText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});
