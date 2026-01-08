// app/invoice.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  TextInput,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch } from "react-redux";
import { clearCart } from "@/components/store/cartSlice";
// import { clearCart } from "@/app/store/cartSlice";

// Define the params interface without extending Route
interface InvoiceParams {
  orderId: string;
  total: string;
}

export default function InvoicePage() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const dispatch = useDispatch();

  // Type-safe parameter extraction
  const orderId = params.orderId as string;
  const total = params.total as string;

  const [step, setStep] = useState<"address" | "confirmation">("address");
  const [address, setAddress] = useState({
    fullName: "",
    phoneNumber: "",
    streetAddress: "",
    city: "",
    state: "",
    zipCode: "",
    country: "India",
  });

  const orderDate = new Date().toLocaleDateString();
  const estimatedDelivery = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  ).toLocaleDateString();

  const handleContinueShopping = () => {
    router.replace("/(tabs)");
  };

  const handleDownloadInvoice = () => {
    Alert.alert(
      "Download Invoice",
      "Invoice download feature would be implemented here!"
    );
  };

  const handleTrackOrder = () => {
    Alert.alert("Track Order", "Order tracking would be implemented here!");
  };

  const handleConfirmOrder = () => {
    // No validation - user can proceed with empty fields
    // Move to confirmation step
    setStep("confirmation");
    // Clear cart after order confirmation
    dispatch(clearCart());
  };

  const handleBackToAddress = () => {
    setStep("address");
  };

  // Format shipping address for display
  const getShippingAddress = () => {
    if (!address.streetAddress && !address.city && !address.state) {
      return "Address not provided";
    }

    const parts = [
      address.streetAddress,
      address.city,
      address.state,
      address.zipCode,
      address.country,
    ].filter((part) => part && part.trim() !== "");

    return parts.length > 0 ? parts.join(", ") : "Address not provided";
  };

  const shippingAddress = getShippingAddress();

  // Address Input Form
  if (step === "address") {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
         
          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
          >
            {/* Order Summary */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Order Summary</Text>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Order ID:</Text>
                <Text style={styles.detailValue}>{orderId}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Total Amount:</Text>
                <Text style={styles.detailValue}>${total}</Text>
              </View>
            </View>

            {/* Address Form */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Shipping Details (Optional)
              </Text>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Full Name</Text>
                <TextInput
                  style={styles.textInput}
                  value={address.fullName}
                  onChangeText={(text) =>
                    setAddress({ ...address, fullName: text })
                  }
                  placeholder="Enter your full name (optional)"
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Phone Number</Text>
                <TextInput
                  style={styles.textInput}
                  value={address.phoneNumber}
                  onChangeText={(text) =>
                    setAddress({ ...address, phoneNumber: text })
                  }
                  placeholder="Enter your phone number (optional)"
                  keyboardType="phone-pad"
                  maxLength={10}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Street Address</Text>
                <TextInput
                  style={styles.textInput}
                  value={address.streetAddress}
                  onChangeText={(text) =>
                    setAddress({ ...address, streetAddress: text })
                  }
                  placeholder="House no., Building, Street (optional)"
                  multiline
                />
              </View>

              <View style={styles.rowInputs}>
                <View
                  style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}
                >
                  <Text style={styles.inputLabel}>City</Text>
                  <TextInput
                    style={styles.textInput}
                    value={address.city}
                    onChangeText={(text) =>
                      setAddress({ ...address, city: text })
                    }
                    placeholder="City (optional)"
                  />
                </View>

                <View
                  style={[styles.inputContainer, { flex: 1, marginLeft: 8 }]}
                >
                  <Text style={styles.inputLabel}>State</Text>
                  <TextInput
                    style={styles.textInput}
                    value={address.state}
                    onChangeText={(text) =>
                      setAddress({ ...address, state: text })
                    }
                    placeholder="State (optional)"
                  />
                </View>
              </View>

              <View style={styles.rowInputs}>
                <View
                  style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}
                >
                  <Text style={styles.inputLabel}>ZIP Code</Text>
                  <TextInput
                    style={styles.textInput}
                    value={address.zipCode}
                    onChangeText={(text) =>
                      setAddress({ ...address, zipCode: text })
                    }
                    placeholder="ZIP Code (optional)"
                    keyboardType="number-pad"
                    maxLength={6}
                  />
                </View>

                <View
                  style={[styles.inputContainer, { flex: 1, marginLeft: 8 }]}
                >
                  <Text style={styles.inputLabel}>Country</Text>
                  <TextInput
                    style={[styles.textInput, { color: "#666" }]}
                    value={address.country}
                    editable={false}
                    placeholder="Country"
                  />
                </View>
              </View>

              {/* Optional Note */}
              <View style={styles.noteContainer}>
                <Ionicons name="information-circle" size={16} color="#666" />
                <Text style={styles.noteText}>
                  All fields are optional. You can proceed without filling
                  address details.
                </Text>
              </View>
            </View>
          </ScrollView>

          {/* Confirm Order Button */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleConfirmOrder}
            >
              <Ionicons name="checkmark-circle" size={20} color="#fff" />
              <Text style={styles.confirmButtonText}>Confirm Order</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Invoice Confirmation Page (Original Content)
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
       

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          {/* Success Message */}
          <View style={styles.successSection}>
            <View style={styles.successIcon}>
              <Ionicons name="checkmark-circle" size={64} color="#4CAF50" />
            </View>
            <Text style={styles.successTitle}>Order Placed Successfully!</Text>
            <Text style={styles.successMessage}>
              Thank you for your purchase. Your order has been confirmed and
              will be shipped soon.
            </Text>
          </View>

          {/* Order Details */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Order Details</Text>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Order ID:</Text>
              <Text style={styles.detailValue}>{orderId}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Order Date:</Text>
              <Text style={styles.detailValue}>{orderDate}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Estimated Delivery:</Text>
              <Text style={styles.detailValue}>{estimatedDelivery}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Total Amount:</Text>
              <Text style={styles.detailValue}>${total}</Text>
            </View>
          </View>

          {/* Shipping Address */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Shipping Address</Text>
            <Text style={styles.addressText}>{shippingAddress}</Text>
            {address.fullName && (
              <Text style={styles.recipientText}>
                {address.fullName}{" "}
                {address.phoneNumber && `• ${address.phoneNumber}`}
              </Text>
            )}
          </View>

          {/* Payment Method */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Method</Text>
            <View style={styles.paymentMethod}>
              <Ionicons name="card" size={24} color="#666" />
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentTitle}>Credit Card</Text>
                <Text style={styles.paymentDescription}>
                  Payment completed successfully
                </Text>
              </View>
            </View>
          </View>

          {/* Order Summary */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Order Summary</Text>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Items Total</Text>
              <Text style={styles.summaryValue}>
                ${(parseFloat(total) * 0.7).toFixed(2)}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Shipping</Text>
              <Text style={styles.summaryValue}>$0.00</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tax</Text>
              <Text style={styles.summaryValue}>
                ${(parseFloat(total) * 0.3).toFixed(2)}
              </Text>
            </View>

            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Grand Total</Text>
              <Text style={styles.totalValue}>${total}</Text>
            </View>
          </View>

          {/* Next Steps */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>What&rsquo;s Next?</Text>

            <View style={styles.timeline}>
              <View style={styles.timelineItem}>
                <View style={styles.timelineIcon}>
                  <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                </View>
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineTitle}>Order Confirmed</Text>
                  <Text style={styles.timelineDescription}>
                    Your order has been confirmed
                  </Text>
                </View>
              </View>

              <View style={styles.timelineItem}>
                <View style={styles.timelineIcon}>
                  <Ionicons name="time" size={20} color="#FF9800" />
                </View>
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineTitle}>Processing</Text>
                  <Text style={styles.timelineDescription}>
                    We&rsquo;re preparing your order
                  </Text>
                </View>
              </View>

              <View style={styles.timelineItem}>
                <View style={styles.timelineIcon}>
                  <Ionicons name="cube" size={20} color="#2196F3" />
                </View>
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineTitle}>Shipped</Text>
                  <Text style={styles.timelineDescription}>
                    Your order is on the way
                  </Text>
                </View>
              </View>

              <View style={styles.timelineItem}>
                <View style={styles.timelineIcon}>
                  <Ionicons name="home" size={20} color="#9C27B0" />
                </View>
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineTitle}>Delivered</Text>
                  <Text style={styles.timelineDescription}>
                    Expected by {estimatedDelivery}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Fixed Footer */}
        <View style={styles.footer}>
          <View style={styles.footerButtons}>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={handleDownloadInvoice}
            >
              <Ionicons name="download" size={20} color="#FF69B4" />
              <Text style={styles.secondaryButtonText}> Invoice</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleContinueShopping}
            >
              <Ionicons name="cart" size={20} color="#fff" />
              <Text style={styles.primaryButtonText}>Continue Shopping</Text>
            </TouchableOpacity>
          </View>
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
  successSection: {
    alignItems: "center",
    padding: 24,
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    marginBottom: 16,
  },
  successIcon: {
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#4CAF50",
    marginBottom: 8,
    textAlign: "center",
  },
  successMessage: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 22,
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
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  addressText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginBottom: 4,
  },
  recipientText: {
    fontSize: 14,
    color: "#333",
    fontWeight: "600",
    marginTop: 4,
  },
  paymentMethod: {
    flexDirection: "row",
    alignItems: "center",
  },
  paymentInfo: {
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
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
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
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    marginTop: 8,
    paddingTop: 12,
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
  timeline: {
    gap: 16,
  },
  timelineItem: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  timelineIcon: {
    width: 32,
    alignItems: "center",
    marginTop: 2,
  },
  timelineContent: {
    flex: 1,
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 2,
  },
  timelineDescription: {
    fontSize: 12,
    color: "#666",
  },
  footer: {
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    padding: 16,
  },
  footerButtons: {
    flexDirection: "row",
    gap: 12,
  },
  primaryButton: {
    flex: 2,
    backgroundColor: "#FF69B4",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#FF69B4",
    gap: 8,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FF69B4",
  },
  // New styles for address form
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 6,
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#fff",
  },
  rowInputs: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  confirmButton: {
    backgroundColor: "#FF69B4",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  noteContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#f8f9fa",
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  noteText: {
    fontSize: 12,
    color: "#666",
    marginLeft: 8,
    flex: 1,
    lineHeight: 16,
  },
});
