// app/index.tsx - Contractor Dashboard
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

// Import our services
import { authAPI, networkUtils } from '@/services/api';

import { initDatabase, jobsDB } from '@/database/database';
import { syncService } from '@/services/syncService';

export default function ContractorDashboard() {
  const router = useRouter();
  const [userName, setUserName] = useState<string>('');
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [pendingSync, setPendingSync] = useState(0);

  // Initialize app
  useEffect(() => {
    initializeApp();
    setupNetworkListener();
  }, []);

  const initializeApp = async () => {
    try {
      // Initialize database
      await initDatabase();
      
      // Load user data
      const name = await AsyncStorage.getItem('userName') || 'Contractor';
      setUserName(name);
      
      // Load jobs
      await loadJobs();
      
      // Check network status
      const online = await networkUtils.isOnline();
      setIsOnline(online);
      
      // Trigger sync if online
      if (online) {
        setTimeout(() => syncService.triggerSync(), 2000);
      }
    } catch (error) {
      console.error('App initialization error:', error);
      Alert.alert('Error', 'Failed to initialize app');
    } finally {
      setLoading(false);
    }
  };

  const setupNetworkListener = () => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected || false);
      if (state.isConnected) {
        // Auto sync when coming online
        syncService.triggerSync();
      }
    });
    return unsubscribe;
  };

  const loadJobs = async () => {
    try {
      const localJobs = await jobsDB.getAllJobs();
      setJobs(localJobs);
      
      // Count pending sync items
      const pendingItems = await AsyncStorage.getItem('pending_operations');
      const pendingCount = pendingItems ? JSON.parse(pendingItems).length : 0;
      setPendingSync(pendingCount);
    } catch (error) {
      console.error('Error loading jobs:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadJobs();
    setRefreshing(false);
  };

  const handleLogout = async () => {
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

  const getJobStatusColor = (status: string) => {
    switch (status) {
      case 'synced': return '#4CAF50';
      case 'pending': return '#FF9800';
      case 'failed': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getSyncStatusText = (status: string) => {
    switch (status) {
      case 'synced': return 'Synced';
      case 'pending': return 'Pending Sync';
      case 'failed': return 'Sync Failed';
      default: return 'Draft';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading Contractor App...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#4CAF50" barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{userName}</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity 
            style={styles.syncButton}
            onPress={() => syncService.triggerSync()}
            disabled={!isOnline}
          >
            <Ionicons 
              name="sync" 
              size={20} 
              color={isOnline ? "#FFF" : "#BBB"} 
            />
            {pendingSync > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{pendingSync}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Network Status */}
      {!isOnline && (
        <View style={styles.offlineBanner}>
          <Ionicons name="cloud-offline" size={16} color="#FFF" />
          <Text style={styles.offlineText}>You are offline. Changes will sync when online.</Text>
        </View>
      )}

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity 
              style={styles.actionCard}
              onPress={() => router.push('/contractor/add-job')}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#4CAF50' }]}>
                <Ionicons name="add-circle" size={30} color="#FFF" />
              </View>
              <Text style={styles.actionText}>Add New Job</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionCard}
              onPress={() => router.push('/contractor/jobs')}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#2196F3' }]}>
                <MaterialIcons name="work" size={30} color="#FFF" />
              </View>
              <Text style={styles.actionText}>View All Jobs</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionCard}
              onPress={() => router.push('/profile')}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#FF9800' }]}>
                <Ionicons name="person" size={30} color="#FFF" />
              </View>
              <Text style={styles.actionText}>My Profile</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Jobs */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Jobs</Text>
            <TouchableOpacity onPress={() => router.push('/contractor/jobs')}>
              <Text style={styles.seeAllText}>See All →</Text>
            </TouchableOpacity>
          </View>

          {jobs.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="briefcase-outline" size={60} color="#CCC" />
              <Text style={styles.emptyText}>No jobs yet</Text>
              <Text style={styles.emptySubtext}>
                Tap "Add New Job" to create your first job
              </Text>
              <TouchableOpacity 
                style={styles.createButton}
                onPress={() => router.push('/contractor/add-job')}
              >
                <Text style={styles.createButtonText}>Create First Job</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {jobs.slice(0, 3).map((job) => (
                <TouchableOpacity 
                  key={job.local_id || job.id}
                  style={styles.jobCard}
                  onPress={() => router.push(`/job-details/${job.local_id || job.id}`)}
                >
                  <View style={styles.jobInfo}>
                    <Text style={styles.jobTitle} numberOfLines={1}>
                      {job.title}
                    </Text>
                    <Text style={styles.jobLocation} numberOfLines={1}>
                      📍 {job.location || 'No location'}
                    </Text>
                    <Text style={styles.jobBudget}>
                      💰 Budget: ${job.budget || 0}
                    </Text>
                  </View>
                  <View style={styles.jobStatus}>
                    <View style={[
                      styles.statusBadge, 
                      { backgroundColor: getJobStatusColor(job.sync_status) }
                    ]}>
                      <Text style={styles.statusText}>
                        {getSyncStatusText(job.sync_status)}
                      </Text>
                    </View>
                    {job.sync_status === 'pending' && !isOnline && (
                      <Text style={styles.offlineNote}>Will sync when online</Text>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </>
          )}
        </View>

        {/* Sync Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sync Status</Text>
          <View style={styles.syncStatusCard}>
            <View style={styles.syncStatusItem}>
              <Ionicons 
                name="checkmark-circle" 
                size={24} 
                color={isOnline ? "#4CAF50" : "#9E9E9E"} 
              />
              <View style={styles.syncStatusInfo}>
                <Text style={styles.syncStatusTitle}>
                  {isOnline ? 'Online' : 'Offline'}
                </Text>
                <Text style={styles.syncStatusSubtitle}>
                  {isOnline ? 'Ready to sync' : 'Working offline'}
                </Text>
              </View>
            </View>

            <View style={styles.syncStatusItem}>
              <Ionicons 
                name="time" 
                size={24} 
                color={pendingSync > 0 ? "#FF9800" : "#4CAF50"} 
              />
              <View style={styles.syncStatusInfo}>
                <Text style={styles.syncStatusTitle}>
                  {pendingSync} Pending
                </Text>
                <Text style={styles.syncStatusSubtitle}>
                  {pendingSync > 0 ? 'Items to sync' : 'All synced'}
                </Text>
              </View>
            </View>

            <View style={styles.syncStatusItem}>
              <Ionicons 
                name="document-text" 
                size={24} 
                color="#2196F3" 
              />
              <View style={styles.syncStatusInfo}>
                <Text style={styles.syncStatusTitle}>
                  {jobs.length} Jobs
                </Text>
                <Text style={styles.syncStatusSubtitle}>
                  Total jobs created
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Quick Tips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Tips</Text>
          <View style={styles.tipsCard}>
            <View style={styles.tipItem}>
              <Ionicons name="wifi" size={20} color="#4CAF50" />
              <Text style={styles.tipText}>
                Work offline - All data is saved locally
              </Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="sync" size={20} color="#2196F3" />
              <Text style={styles.tipText}>
                Auto-sync when you reconnect to internet
              </Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="cloud-upload" size={20} color="#FF9800" />
              <Text style={styles.tipText}>
                Videos upload automatically when online
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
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
    fontSize: 18,
    color: '#666',
    marginTop: 20,
  },
  header: {
    backgroundColor: '#4CAF50',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 14,
    color: '#FFF',
    opacity: 0.9,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginTop: 4,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  syncButton: {
    position: 'relative',
    padding: 8,
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#F44336',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  offlineBanner: {
    backgroundColor: '#FF9800',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 8,
  },
  offlineText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    padding: 20,
    backgroundColor: '#FFF',
    marginTop: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  seeAllText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  actionCard: {
    alignItems: 'center',
    flex: 1,
    padding: 12,
  },
  actionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
    marginTop: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  createButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  jobCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  jobInfo: {
    flex: 1,
    marginRight: 12,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  jobLocation: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  jobBudget: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
  },
  jobStatus: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  statusText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  offlineNote: {
    fontSize: 10,
    color: '#FF9800',
    fontStyle: 'italic',
  },
  syncStatusCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  syncStatusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  syncStatusInfo: {
    marginLeft: 12,
    flex: 1,
  },
  syncStatusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  syncStatusSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  tipsCard: {
    backgroundColor: '#F0F7FF',
    borderRadius: 12,
    padding: 16,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tipText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 12,
    flex: 1,
  },
});