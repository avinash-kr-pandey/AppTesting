import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function AboutScreen() {
  const companyInfo = {
    name: "Codebux",
    tagline: "Contractor Management Solutions",
    email: "hr@codebux.com",
    phone: "+91 998877889",
    website: "https://www.codebux.com",
    address: "123 Tech Street, Innovation City, IN 560001",
    founded: "2023",
    employees: "50+",
    clients: "200+",
  };

  const handleEmailPress = () => {
    Linking.openURL(`mailto:${companyInfo.email}`);
  };

  const handlePhonePress = () => {
    Linking.openURL(`tel:${companyInfo.phone.replace(/\D/g, '')}`);
  };

  const handleWebsitePress = () => {
    Linking.openURL(companyInfo.website);
  };

  const features = [
    {
      icon: "cloud-sync",
      title: "Offline-First Architecture",
      description: "Work seamlessly without internet connection"
    },
    {
      icon: "sync",
      title: "Real-time Sync",
      description: "Automatic synchronization when online"
    },
    {
      icon: "security",
      title: "Data Protection",
      description: "End-to-end encryption for all data"
    },
    {
      icon: "speed",
      title: "High Performance",
      description: "Optimized for mobile devices"
    },
    {
      icon: "backup",
      title: "Auto Backup",
      description: "Automatic local and cloud backups"
    },
    {
      icon: "support-agent",
      title: "24/7 Support",
      description: "Round-the-clock technical support"
    }
  ];

  const teamMembers = [
    { name: "Avinash Kumar", role: "Lead Developer" },
    { name: "David Smith", role: "Product Manager" },
    { name: "Sarah Johnson", role: "UI/UX Designer" },
    { name: "Mike Wilson", role: "QA Engineer" }
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero Section */}
      <View style={styles.heroSection}>
        <View style={styles.logoContainer}>
          <MaterialIcons name="code" size={80} color="#4CAF50" />
        </View>
        <Text style={styles.companyName}>{companyInfo.name}</Text>
        <Text style={styles.companyTagline}>{companyInfo.tagline}</Text>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{companyInfo.founded}</Text>
            <Text style={styles.statLabel}>Founded</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{companyInfo.employees}</Text>
            <Text style={styles.statLabel}>Employees</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{companyInfo.clients}</Text>
            <Text style={styles.statLabel}>Clients</Text>
          </View>
        </View>
      </View>

      {/* Company Description */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="business" size={24} color="#4CAF50" />
          <Text style={styles.sectionTitle}>About Codebux</Text>
        </View>
        <Text style={styles.description}>
          Codebux is a leading technology company specializing in innovative contractor management solutions. 
          We build robust, offline-first applications that empower contractors to manage their work efficiently, 
          whether they're online or offline.
        </Text>
        <Text style={styles.description}>
          Our flagship product, the Contractor Pro App, is designed specifically for professionals who need 
          reliable tools that work in any environment, from remote construction sites to urban job locations.
        </Text>
      </View>

      {/* App Features */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="star" size={24} color="#4CAF50" />
          <Text style={styles.sectionTitle}>App Features</Text>
        </View>
        <View style={styles.featuresGrid}>
          {features.map((feature, index) => (
            <View key={index} style={styles.featureCard}>
              <View style={styles.featureIcon}>
                <MaterialIcons name={feature.icon as any} size={32} color="#4CAF50" />
              </View>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDescription}>{feature.description}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Technology Stack */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="architecture" size={24} color="#4CAF50" />
          <Text style={styles.sectionTitle}>Technology Stack</Text>
        </View>
        <View style={styles.techStack}>
          <View style={styles.techItem}>
            <MaterialIcons name="code" size={20} color="#2196F3" />
            <Text style={styles.techText}>React Native</Text>
          </View>
          <View style={styles.techItem}>
            <MaterialIcons name="storage" size={20} color="#FF9800" />
            <Text style={styles.techText}>SQLite Database</Text>
          </View>
          <View style={styles.techItem}>
            <MaterialIcons name="cloud" size={20} color="#03A9F4" />
            <Text style={styles.techText}>RESTful APIs</Text>
          </View>
          <View style={styles.techItem}>
            <MaterialIcons name="security" size={20} color="#4CAF50" />
            <Text style={styles.techText}>JWT Authentication</Text>
          </View>
          <View style={styles.techItem}>
            <MaterialIcons name="sync" size={20} color="#9C27B0" />
            <Text style={styles.techText}>Offline Sync Engine</Text>
          </View>
          <View style={styles.techItem}>
            <MaterialIcons name="phone-android" size={20} color="#F44336" />
            <Text style={styles.techText}>Cross Platform</Text>
          </View>
        </View>
      </View>

      {/* Core Team */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="people" size={24} color="#4CAF50" />
          <Text style={styles.sectionTitle}>Core Team</Text>
        </View>
        <View style={styles.teamGrid}>
          {teamMembers.map((member, index) => (
            <View key={index} style={styles.teamMember}>
              <View style={styles.teamAvatar}>
                <Text style={styles.teamAvatarText}>
                  {member.name.charAt(0)}
                </Text>
              </View>
              <Text style={styles.teamMemberName}>{member.name}</Text>
              <Text style={styles.teamMemberRole}>{member.role}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Contact Information */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="contact-mail" size={24} color="#4CAF50" />
          <Text style={styles.sectionTitle}>Contact Us</Text>
        </View>
        
        <TouchableOpacity style={styles.contactCard} onPress={handleEmailPress}>
          <View style={styles.contactIcon}>
            <Ionicons name="mail" size={24} color="#4CAF50" />
          </View>
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>Email</Text>
            <Text style={styles.contactValue}>{companyInfo.email}</Text>
          </View>
          <Ionicons name="open-outline" size={20} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.contactCard} onPress={handlePhonePress}>
          <View style={styles.contactIcon}>
            <Ionicons name="call" size={24} color="#4CAF50" />
          </View>
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>Phone</Text>
            <Text style={styles.contactValue}>{companyInfo.phone}</Text>
          </View>
          <Ionicons name="open-outline" size={20} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.contactCard} onPress={handleWebsitePress}>
          <View style={styles.contactIcon}>
            <Ionicons name="globe" size={24} color="#4CAF50" />
          </View>
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>Website</Text>
            <Text style={styles.contactValue}>{companyInfo.website.replace('https://', '')}</Text>
          </View>
          <Ionicons name="open-outline" size={20} color="#999" />
        </TouchableOpacity>

        <View style={styles.contactCard}>
          <View style={styles.contactIcon}>
            <Ionicons name="location" size={24} color="#4CAF50" />
          </View>
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>Address</Text>
            <Text style={styles.contactValue}>{companyInfo.address}</Text>
          </View>
        </View>
      </View>

      {/* App Version */}
      <View style={styles.versionSection}>
        <Text style={styles.versionText}>Contractor Pro App v1.0.0</Text>
        <Text style={styles.copyrightText}>
          © {new Date().getFullYear()} {companyInfo.name}. All rights reserved.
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
  heroSection: {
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
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#E8F5E9",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 4,
    borderColor: "#FFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  companyName: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  companyTagline: {
    fontSize: 16,
    color: "#4CAF50",
    fontWeight: "600",
    marginBottom: 20,
  },
  statsContainer: {
    flexDirection: "row",
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    padding: 16,
    marginTop: 10,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#4CAF50",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  statDivider: {
    width: 1,
    backgroundColor: "#E0E0E0",
  },
  section: {
    backgroundColor: "#FFF",
    margin: 16,
    marginTop: 10,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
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
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: "#666",
    marginBottom: 12,
  },
  featuresGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  featureCard: {
    width: "48%",
    backgroundColor: "#F8F9FA",
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    alignItems: "center",
  },
  featureIcon: {
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    textAlign: "center",
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
    lineHeight: 16,
  },
  techStack: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  techItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  techText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#333",
  },
  teamGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  teamMember: {
    width: "48%",
    alignItems: "center",
    padding: 12,
    marginBottom: 12,
  },
  teamAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  teamAvatarText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFF",
  },
  teamMemberName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 2,
    textAlign: "center",
  },
  teamMemberRole: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },
  contactCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  contactIcon: {
    marginRight: 16,
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 12,
    color: "#999",
    marginBottom: 2,
  },
  contactValue: {
    fontSize: 15,
    color: "#333",
    fontWeight: "500",
  },
  versionSection: {
    alignItems: "center",
    padding: 24,
    marginBottom: 16,
  },
  versionText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
    marginBottom: 8,
  },
  copyrightText: {
    fontSize: 12,
    color: "#999",
    textAlign: "center",
  },
});