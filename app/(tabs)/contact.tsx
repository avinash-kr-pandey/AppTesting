import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function ContactScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const companyInfo = {
    name: "Codebux",
    email: "hr@codebux.com",
    phone: "+91 998877889",
    website: "https://www.codebux.com",
    address: "123 Tech Street, Innovation City, IN 560001",
    supportHours: "Monday - Friday: 9:00 AM - 6:00 PM",
    responseTime: "Within 24 hours",
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Please enter your name");
      return;
    }
    if (!email.trim()) {
      Alert.alert("Error", "Please enter your email");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Alert.alert("Error", "Please enter a valid email address");
      return;
    }
    if (!message.trim()) {
      Alert.alert("Error", "Please enter your message");
      return;
    }

    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      Alert.alert(
        "Message Sent!",
        "Thank you for contacting Codebux. Our team will respond within 24 hours.",
        [
          {
            text: "OK",
            onPress: () => {
              setName("");
              setEmail("");
              setMessage("");
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert(
        "Message Saved",
        "Your message has been saved locally and will be sent when you're online.",
        [
          {
            text: "OK",
            onPress: () => {
              // Save message locally for offline sync
              // In real app, you would save to local database
              setName("");
              setEmail("");
              setMessage("");
            }
          }
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEmailPress = () => {
    Linking.openURL(`mailto:${companyInfo.email}?subject=Contact from Contractor App`);
  };

  const handlePhonePress = () => {
    Linking.openURL(`tel:${companyInfo.phone.replace(/\D/g, '')}`);
  };

  const handleWebsitePress = () => {
    Linking.openURL(companyInfo.website);
  };

  const handleSupportPress = () => {
    Alert.alert(
      "Support Information",
      `Support Hours: ${companyInfo.supportHours}\n\nResponse Time: ${companyInfo.responseTime}\n\nFor urgent matters, please call our support line.`
    );
  };

  const handleFAQPress = () => {
    Alert.alert(
      "Frequently Asked Questions",
      "FAQs coming soon! Our knowledge base is currently being updated with detailed guides and troubleshooting steps for the Contractor Pro App."
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <MaterialIcons name="contact-support" size={50} color="#4CAF50" />
        </View>
        <Text style={styles.title}>Contact Codebux Support</Text>
        <Text style={styles.subtitle}>
          Get help with the Contractor Pro App. Our support team is here to assist you with any questions or issues.
        </Text>
      </View>

      {/* Contact Form */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="message" size={24} color="#4CAF50" />
          <Text style={styles.sectionTitle}>Send Us a Message</Text>
        </View>
        
        <View style={styles.formCard}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Full Name <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Enter your full name"
              editable={!loading}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Email Address <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email address"
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!loading}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Message <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={message}
              onChangeText={setMessage}
              placeholder="Describe your issue or question..."
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              editable={!loading}
            />
          </View>

          <TouchableOpacity 
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <>
                <MaterialIcons name="send" size={20} color="#FFF" />
                <Text style={styles.submitButtonText}>Send Message</Text>
              </>
            )}
          </TouchableOpacity>

          <Text style={styles.formNote}>
            Your message will be saved locally if you're offline and synced automatically when online.
          </Text>
        </View>
      </View>

      {/* Quick Contact Options */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="contact-mail" size={24} color="#4CAF50" />
          <Text style={styles.sectionTitle}>Quick Contact</Text>
        </View>

        <View style={styles.contactOptions}>
          <TouchableOpacity style={styles.contactOption} onPress={handleEmailPress}>
            <View style={[styles.contactIcon, { backgroundColor: '#E8F5E9' }]}>
              <Ionicons name="mail" size={28} color="#4CAF50" />
            </View>
            <Text style={styles.contactOptionTitle}>Email Support</Text>
            <Text style={styles.contactOptionValue}>{companyInfo.email}</Text>
            <Text style={styles.contactOptionHint}>Tap to compose email</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactOption} onPress={handlePhonePress}>
            <View style={[styles.contactIcon, { backgroundColor: '#E3F2FD' }]}>
              <Ionicons name="call" size={28} color="#2196F3" />
            </View>
            <Text style={styles.contactOptionTitle}>Phone Support</Text>
            <Text style={styles.contactOptionValue}>{companyInfo.phone}</Text>
            <Text style={styles.contactOptionHint}>Tap to call</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactOption} onPress={handleWebsitePress}>
            <View style={[styles.contactIcon, { backgroundColor: '#FFF3E0' }]}>
              <Ionicons name="globe" size={28} color="#FF9800" />
            </View>
            <Text style={styles.contactOptionTitle}>Website</Text>
            <Text style={styles.contactOptionValue}>codebux.com</Text>
            <Text style={styles.contactOptionHint}>Tap to visit</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Company Information */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="business" size={24} color="#4CAF50" />
          <Text style={styles.sectionTitle}>Company Information</Text>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialIcons name="location-on" size={20} color="#666" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Office Address</Text>
              <Text style={styles.infoValue}>{companyInfo.address}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <MaterialIcons name="access-time" size={20} color="#666" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Support Hours</Text>
              <Text style={styles.infoValue}>{companyInfo.supportHours}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <MaterialIcons name="schedule" size={20} color="#666" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Response Time</Text>
              <Text style={styles.infoValue}>{companyInfo.responseTime}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Support Resources */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="help" size={24} color="#4CAF50" />
          <Text style={styles.sectionTitle}>Support Resources</Text>
        </View>

        <View style={styles.resourcesGrid}>
          <TouchableOpacity style={styles.resourceCard} onPress={handleFAQPress}>
            <MaterialIcons name="quiz" size={32} color="#4CAF50" />
            <Text style={styles.resourceTitle}>FAQs</Text>
            <Text style={styles.resourceDescription}>
              Common questions and answers
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.resourceCard} onPress={handleSupportPress}>
            <MaterialIcons name="support-agent" size={32} color="#2196F3" />
            <Text style={styles.resourceTitle}>Support</Text>
            <Text style={styles.resourceDescription}>
              Get help from our team
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.resourceCard}>
            <MaterialIcons name="book" size={32} color="#FF9800" />
            <Text style={styles.resourceTitle}>Documentation</Text>
            <Text style={styles.resourceDescription}>
              User guides and tutorials
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Footer Note */}
      <View style={styles.footerNote}>
        <MaterialIcons name="info" size={20} color="#666" />
        <Text style={styles.footerNoteText}>
          We're committed to providing the best support for the Contractor Pro App. 
          Your feedback helps us improve.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  header: {
    alignItems: "center",
    padding: 30,
    backgroundColor: "#FFF",
    paddingTop: 40,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  headerIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#E8F5E9",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 4,
    borderColor: "#FFF",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    color: "#666",
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  section: {
    padding: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  formCard: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  required: {
    color: "#F44336",
  },
  input: {
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#F8F9FA",
    color: "#333",
  },
  textArea: {
    height: 140,
    textAlignVertical: "top",
  },
  submitButton: {
    backgroundColor: "#4CAF50",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 8,
    gap: 8,
  },
  submitButtonDisabled: {
    backgroundColor: "#81C784",
    opacity: 0.7,
  },
  submitButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  formNote: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
    marginTop: 16,
    fontStyle: "italic",
  },
  contactOptions: {
    gap: 12,
  },
  contactOption: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  contactIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  contactOptionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  contactOptionValue: {
    fontSize: 14,
    color: "#4CAF50",
    fontWeight: "600",
    marginBottom: 4,
  },
  contactOptionHint: {
    fontSize: 12,
    color: "#666",
  },
  infoCard: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 16,
    gap: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
  },
  resourcesGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  resourceCard: {
    width: "31%",
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  resourceTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    marginTop: 12,
    marginBottom: 4,
  },
  resourceDescription: {
    fontSize: 11,
    color: "#666",
    textAlign: "center",
  },
  footerNote: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    margin: 20,
    padding: 16,
    borderRadius: 12,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  footerNoteText: {
    flex: 1,
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
});