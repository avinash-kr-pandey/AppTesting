// app/contractor/profile.tsx
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

// Import our services
import { jobsDB, syncQueueDB } from '@/database/database';
import { authAPI, networkUtils } from '@/services/api';


interface ContractorProfile {
  name: string;
  email: string;
  joinDate: string;
  totalJobs: number;
  pendingSync: number;
  syncStatus: string;
}

export default function ContractorProfileScreen() {
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<ContractorProfile>({
    name: 'Contractor',
    email: 'loading...',
    joinDate: 'Loading...',
    totalJobs: 0,
    pendingSync: 0,
    syncStatus: 'offline',
  });
  
  const [isOnline, setIsOnline] = useState(true);
  const [isDropdownVisible, setDropdownVisible] = useState(false);
  const [syncStats, setSyncStats] = useState({
    pending: 0,
    failed: 0,
    completed: 0,
  });

  useEffect(() => {
    loadProfileData();
    setupNetworkListener();
  }, []);

  const setupNetworkListener = () => {
    networkUtils.isOnline().then(setIsOnline);
  };

  const loadProfileData = async () => {
    try {
      setLoading(true);
      
      // Load user data from AsyncStorage
      const userName = await AsyncStorage.getItem('userName') || 'Contractor';
      const userEmail = await AsyncStorage.getItem('userEmail') || 'Not logged in';
      const joinDate = await AsyncStorage.getItem('userJoinDate') || new Date().toLocaleDateString();
      
      // Load jobs count
      const jobs = await jobsDB.getAllJobs();
      
      // Load sync queue stats
      const stats = await syncQueueDB.getSyncStats();
      
      // Check network status
      const online = await networkUtils.isOnline();
      
      setProfile({
        name: userName,
        email: userEmail,
        joinDate,
        totalJobs: jobs.length,
        pendingSync: stats.pending,
        syncStatus: online ? 'online' : 'offline',
      });
      
      setSyncStats(stats);
      setIsOnline(online);
      
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Error', 'Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            await authAPI.logout();
            router.replace('/login');
          }
        }
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This action cannot be undone. All your data will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete Account', 
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await authAPI.deleteAccount();
              if (result.success) {
                Alert.alert('Success', 'Account deleted successfully');
                router.replace('/login');
              } else {
                Alert.alert('Error', result.message || 'Failed to delete account');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to delete account');
            }
          }
        }
      ]
    );
  };

  const handleRefreshProfile = async () => {
    await loadProfileData();
    Alert.alert('Refreshed', 'Profile data updated');
  };

  const handleViewAllJobs = () => {
    router.push('/contractor/jobs');
  };

  const handleViewSyncQueue = () => {
    router.push('/contractor/sync-status');
  };

  const getSyncStatusColor = (status: string) => {
    switch (status) {
      case 'online': return '#4CAF50';
      case 'offline': return '#FF9800';
      default: return '#9E9E9E';
    }
  };

  const getSyncStatusText = (status: string) => {
    return status === 'online' ? 'Online' : 'Offline';
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Contractor-themed Header */}
      <View style={styles.contractorHeader}>
        <View style={styles.headerPattern}>
          <MaterialIcons name="construction" size={24} color="#FFF" style={styles.patternIcon} />
          <MaterialIcons name="engineering" size={24} color="#FFF" style={[styles.patternIcon, { left: '30%' }]} />
          <MaterialIcons name="handyman" size={24} color="#FFF" style={[styles.patternIcon, { right: '30%' }]} />
        </View>
      </View>

      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <MaterialIcons name="engineering" size={48} color="#4CAF50" />
          </View>
          <View style={styles.avatarBadge}>
            <View style={[
              styles.statusDot, 
              { backgroundColor: getSyncStatusColor(profile.syncStatus) }
            ]} />
          </View>
        </View>

        {/* Contractor Info */}
        <View style={styles.contractorInfo}>
          <View style={styles.nameContainer}>
            <Text style={styles.contractorName}>{profile.name}</Text>
            <TouchableOpacity onPress={() => setDropdownVisible(true)}>
              <Ionicons name="pencil" size={18} color="#666" />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.contractorTitle}>Professional Contractor</Text>
          <Text style={styles.contractorEmail}>{profile.email}</Text>
          
          <View style={styles.statusContainer}>
            <View style={[
              styles.statusBadge,
              { backgroundColor: getSyncStatusColor(profile.syncStatus) }
            ]}>
              <Ionicons 
                name={isOnline ? "wifi" : "cloud-offline"} 
                size={12} 
                color="#FFF" 
              />
              <Text style={styles.statusText}>
                {getSyncStatusText(profile.syncStatus)}
              </Text>
            </View>
            <Text style={styles.memberSince}>Member since {profile.joinDate}</Text>
          </View>
        </View>
      </View>

      {/* Contractor Stats */}
      <View style={styles.statsContainer}>
        <TouchableOpacity style={styles.statCard} onPress={handleViewAllJobs}>
          <View style={[styles.statIcon, { backgroundColor: '#E8F5E9' }]}>
            <MaterialIcons name="work" size={28} color="#4CAF50" />
          </View>
          <Text style={styles.statNumber}>{formatNumber(profile.totalJobs)}</Text>
          <Text style={styles.statLabel}>Total Jobs</Text>
          <Text style={styles.statSubtext}>Tap to view all</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.statCard} onPress={handleViewSyncQueue}>
          <View style={[styles.statIcon, { backgroundColor: '#FFF3E0' }]}>
            <Ionicons name="sync" size={28} color="#FF9800" />
          </View>
          <Text style={styles.statNumber}>{formatNumber(profile.pendingSync)}</Text>
          <Text style={styles.statLabel}>Pending Sync</Text>
          <Text style={styles.statSubtext}>
            {profile.pendingSync > 0 ? 'Needs attention' : 'All synced'}
          </Text>
        </TouchableOpacity>

        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#E3F2FD' }]}>
            <MaterialIcons name="cloud-done" size={28} color="#2196F3" />
          </View>
          <Text style={styles.statNumber}>{formatNumber(syncStats.completed)}</Text>
          <Text style={styles.statLabel}>Synced</Text>
          <Text style={styles.statSubtext}>Successfully synced</Text>
        </View>
      </View>

      {/* Sync Details Card */}
      <View style={styles.syncCard}>
        <View style={styles.syncHeader}>
          <MaterialIcons name="cloud-sync" size={20} color="#2196F3" />
          <Text style={styles.syncTitle}>Sync Status Details</Text>
        </View>
        
        <View style={styles.syncStats}>
          <View style={styles.syncStatItem}>
            <View style={[styles.syncStatDot, { backgroundColor: '#FF9800' }]} />
            <Text style={styles.syncStatLabel}>Pending:</Text>
            <Text style={styles.syncStatValue}>{syncStats.pending}</Text>
          </View>
          
          <View style={styles.syncStatItem}>
            <View style={[styles.syncStatDot, { backgroundColor: '#4CAF50' }]} />
            <Text style={styles.syncStatLabel}>Completed:</Text>
            <Text style={styles.syncStatValue}>{syncStats.completed}</Text>
          </View>
          
          <View style={styles.syncStatItem}>
            <View style={[styles.syncStatDot, { backgroundColor: '#F44336' }]} />
            <Text style={styles.syncStatLabel}>Failed:</Text>
            <Text style={styles.syncStatValue}>{syncStats.failed}</Text>
          </View>
        </View>
        
        <TouchableOpacity 
          style={styles.syncButton}
          onPress={handleViewSyncQueue}
        >
          <Ionicons name="list" size={18} color="#2196F3" />
          <Text style={styles.syncButtonText}>View Sync Queue</Text>
        </TouchableOpacity>
      </View>

      {/* Account Settings */}
      <View style={styles.menuContainer}>
        <View style={styles.menuHeader}>
          <MaterialIcons name="settings" size={20} color="#4CAF50" />
          <Text style={styles.menuTitle}>Account & Settings</Text>
        </View>

        <TouchableOpacity style={styles.menuItem}>
          <MaterialIcons name="account-circle" size={24} color="#4CAF50" />
          <Text style={styles.menuText}>Profile Settings</Text>
          <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="notifications" size={24} color="#4CAF50" />
          <Text style={styles.menuText}>Job Notifications</Text>
          <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <MaterialIcons name="security" size={24} color="#4CAF50" />
          <Text style={styles.menuText}>Privacy & Security</Text>
          <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.menuItem}
          onPress={handleRefreshProfile}
        >
          <Ionicons name="refresh" size={24} color="#4CAF50" />
          <Text style={styles.menuText}>Refresh Profile Data</Text>
          <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
        </TouchableOpacity>
      </View>

      {/* Support & Help */}
      <View style={[styles.menuContainer, { marginTop: 10 }]}>
        <View style={styles.menuHeader}>
          <MaterialIcons name="help-outline" size={20} color="#2196F3" />
          <Text style={styles.menuTitle}>Support & Information</Text>
        </View>

        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="help-circle" size={24} color="#2196F3" />
          <Text style={styles.menuText}>Help Center</Text>
          <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <MaterialIcons name="description" size={24} color="#2196F3" />
          <Text style={styles.menuText}>Terms of Service</Text>
          <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <MaterialIcons name="privacy-tip" size={24} color="#2196F3" />
          <Text style={styles.menuText}>Privacy Policy</Text>
          <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <MaterialIcons name="contact-support" size={24} color="#2196F3" />
          <Text style={styles.menuText}>Contact Support</Text>
          <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
        </TouchableOpacity>
      </View>

      {/* Danger Zone */}
      <View style={[styles.menuContainer, { marginTop: 10, borderColor: '#FFCDD2' }]}>
        <View style={[styles.menuHeader, { backgroundColor: '#FFEBEE' }]}>
          <MaterialIcons name="warning" size={20} color="#F44336" />
          <Text style={[styles.menuTitle, { color: '#F44336' }]}>Danger Zone</Text>
        </View>

        <TouchableOpacity 
          style={[styles.menuItem, styles.dangerItem]}
          onPress={handleDeleteAccount}
        >
          <MaterialIcons name="delete-forever" size={24} color="#F44336" />
          <Text style={[styles.menuText, { color: '#F44336' }]}>Delete Account</Text>
          <Ionicons name="chevron-forward" size={20} color="#F44336" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.menuItem, styles.dangerItem]}
          onPress={handleLogout}
        >
          <Ionicons name="log-out" size={24} color="#F44336" />
          <Text style={[styles.menuText, { color: '#F44336' }]}>Logout</Text>
          <Ionicons name="chevron-forward" size={20} color="#F44336" />
        </TouchableOpacity>
      </View>

      {/* App Info */}
      <View style={styles.appInfo}>
        <Text style={styles.appVersion}>Contractor Pro v1.0</Text>
        <Text style={styles.appDescription}>
          Offline-first contractor management app
        </Text>
        <Text style={styles.copyright}>© 2024 Contractor Solutions</Text>
      </View>

      {/* Edit Name Modal */}
      <Modal
        visible={isDropdownVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDropdownVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setDropdownVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Edit Contractor Name</Text>
                <TouchableOpacity onPress={() => setDropdownVisible(false)}>
                  <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>
              
              <Text style={styles.modalDescription}>
                Enter your professional name as you want it to appear:
              </Text>
              
              <TouchableOpacity 
                style={styles.saveNameButton}
                onPress={() => {
                  // In real app, you would save to API and local storage
                  Alert.alert('Coming Soon', 'Name update feature coming soon');
                  setDropdownVisible(false);
                }}
              >
                <Ionicons name="save" size={20} color="#FFF" />
                <Text style={styles.saveNameButtonText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  contractorHeader: {
    position: 'relative',
    height: 100,
    backgroundColor: '#4CAF50',
    overflow: 'hidden',
  },
  headerPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  patternIcon: {
    position: 'absolute',
    top: 30,
    opacity: 0.2,
  },
  profileHeader: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFF',
    marginTop: -40,
    marginHorizontal: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: '#FFF',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  contractorInfo: {
    alignItems: 'center',
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  contractorName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 8,
  },
  contractorTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
    fontWeight: '500',
  },
  contractorEmail: {
    fontSize: 16,
    color: '#4CAF50',
    marginBottom: 12,
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginRight: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    color: '#FFF',
    fontWeight: '600',
  },
  memberSince: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  statSubtext: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
  },
  syncCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  syncHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  syncTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  syncStats: {
    marginBottom: 20,
  },
  syncStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  syncStatDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  syncStatLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 8,
    flex: 1,
  },
  syncStatValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  syncButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F7FF',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  syncButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
  },
  menuContainer: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EEE',
  },
  menuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F8F9FA',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    gap: 12,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  menuText: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    marginLeft: 16,
  },
  dangerItem: {
    borderBottomColor: '#FFCDD2',
  },
  appInfo: {
    alignItems: 'center',
    padding: 24,
    marginBottom: 16,
  },
  appVersion: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  appDescription: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
    textAlign: 'center',
  },
  copyright: {
    fontSize: 11,
    color: '#CCC',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    width: '85%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  modalDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
    lineHeight: 20,
  },
  saveNameButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    borderRadius: 8,
    gap: 8,
  },
  saveNameButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
});