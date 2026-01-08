// app/contractor/job-details/[id].tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
  SafeAreaView,
  Image,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons, MaterialIcons, Feather, FontAwesome } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import { prepareVideoFormData, networkUtils } from '@/services/api';
import { syncService } from '@/services/syncService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jobsDB, notesDB, syncQueueDB, videosDB } from '@/database/database';

const { width: screenWidth } = Dimensions.get('window');

interface Job {
  id?: number;
  local_id: string;
  server_id?: string;
  title: string;
  location: string;
  description: string;
  budget: number;
  status: string;
  sync_status: string;
  created_at: string;
  clientJobId: string;
}

interface Note {
  id?: number;
  local_id: string;
  server_id?: string;
  job_id: string;
  text: string;
  sync_status: string;
  created_at: string;
  clientNoteId?: string;
}

interface VideoData {
  id?: number;
  local_id: string;
  server_id?: string;
  job_id: string;
  video_path: string;
  upload_status: string;
  clientVideoId: string;
  created_at: string;
}

export default function JobDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [job, setJob] = useState<Job | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [videos, setVideos] = useState<VideoData[]>([]);
  
  // Modal states
  const [noteModalVisible, setNoteModalVisible] = useState(false);
  const [videoModalVisible, setVideoModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<VideoData | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  
  // Video states
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [videoName, setVideoName] = useState('');

  useEffect(() => {
    loadJobDetails();
    
    // Add focus listener
    const unsubscribe = router.addListener('focus', () => {
      loadJobDetails();
    });
    
    return unsubscribe;
  }, [id]);

  const loadJobDetails = async () => {
    try {
      setLoading(true);
      
      // Load job
      const jobData = await jobsDB.getJobByLocalId(id);
      if (!jobData) {
        Alert.alert('Error', 'Job not found');
        router.back();
        return;
      }
      setJob(jobData);
      
      // Load notes
      const jobNotes = await notesDB.getNotesByJobId(id);
      setNotes(jobNotes.sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ));
      
      // Load videos
      const jobVideos = await videosDB.getVideosByJobId(id);
      setVideos(jobVideos);
      
    } catch (error) {
      console.error('Error loading job details:', error);
      Alert.alert('Error', 'Failed to load job details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadJobDetails();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'synced': return '#4CAF50';
      case 'pending': return '#FF9800';
      case 'failed': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'synced': return 'checkmark-circle';
      case 'pending': return 'time';
      case 'failed': return 'alert-circle';
      default: return 'ellipse-outline';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'synced': return 'Synced';
      case 'pending': return 'Pending Sync';
      case 'failed': return 'Sync Failed';
      default: return 'Draft';
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) {
      Alert.alert('Error', 'Please enter note text');
      return;
    }

    setAddingNote(true);
    try {
      const noteData = {
        clientNoteId: `NOTE_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        text: newNote.trim(),
      };

      // Save note locally
      await notesDB.saveNote(id, noteData);
      
      // Refresh notes
      const updatedNotes = await notesDB.getNotesByJobId(id);
      setNotes(updatedNotes.sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ));
      
      // Close modal and reset
      setNoteModalVisible(false);
      setNewNote('');
      
      // Trigger sync
      syncService.triggerSync();
      
      Alert.alert('Success', 'Note added successfully');
      
    } catch (error) {
      console.error('Error adding note:', error);
      Alert.alert('Error', 'Failed to add note');
    } finally {
      setAddingNote(false);
    }
  };

  const pickVideo = async () => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Please grant permission to access media library');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        quality: 1,
        videoMaxDuration: 120, // 2 minutes max
      });

      if (!result.canceled && result.assets[0]) {
        setVideoUri(result.assets[0].uri);
        setVideoName(result.assets[0].fileName || 'site_video.mp4');
      }
    } catch (error) {
      console.error('Error picking video:', error);
      Alert.alert('Error', 'Failed to select video');
    }
  };

  const handleAddVideo = async () => {
    if (!videoUri) {
      Alert.alert('Error', 'Please select a video first');
      return;
    }

    setUploadingVideo(true);
    try {
      const clientVideoId = `VID_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
      
      // Save video locally
      await videosDB.saveVideo(id, videoUri, clientVideoId);
      
      // Refresh videos
      const updatedVideos = await videosDB.getVideosByJobId(id);
      setVideos(updatedVideos);
      
      // Reset video selection
      setVideoUri(null);
      setVideoName('');
      setVideoModalVisible(false);
      
      // Check if online and trigger sync
      const isOnline = await networkUtils.isOnline();
      if (isOnline) {
        syncService.triggerSync();
        Alert.alert('Success', 'Video saved and will upload automatically');
      } else {
        Alert.alert('Success', 'Video saved locally. Will upload when online.');
      }
      
    } catch (error) {
      console.error('Error adding video:', error);
      Alert.alert('Error', 'Failed to save video');
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleDeleteJob = async () => {
    try {
      // Mark job as deleted locally
      await jobsDB.markJobAsDeleted(id);
      
      // Add to sync queue
      await syncQueueDB.addToQueue({
        operation_type: 'delete_job',
        entity_type: 'job',
        entity_id: id,
        payload: JSON.stringify({ jobId: id }),
      });
      
      // Show success message
      const isOnline = await networkUtils.isOnline();
      Alert.alert(
        'Success',
        `Job marked for deletion. ${isOnline ? 'Deleting from server...' : 'Will delete when online.'}`,
        [
          {
            text: 'OK',
            onPress: () => {
              setDeleteModalVisible(false);
              router.back();
            }
          }
        ]
      );
      
      // Trigger sync if online
      if (isOnline) {
        setTimeout(() => syncService.triggerSync(), 1000);
      }
      
    } catch (error) {
      console.error('Error deleting job:', error);
      Alert.alert('Error', 'Failed to delete job');
      setDeleteModalVisible(false);
    }
  };

  const handleEditJob = () => {
    router.push(`/edit-job/${id}`);
  };

  const handleManualSync = () => {
    syncService.triggerSync();
    Alert.alert('Sync Started', 'Syncing data with server...');
  };

  const handleViewVideo = (video: VideoData) => {
    setSelectedVideo(video);
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return 'Invalid date';
      }
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `${diffMins} min${diffMins !== 1 ? 's' : ''} ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    } else if (diffDays < 7) {
      return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    } else {
      return formatDate(dateString);
    }
  };

  const getVideoUploadStatus = (status: string) => {
    switch (status) {
      case 'uploaded': return { text: 'Uploaded', color: '#4CAF50', icon: 'checkmark-circle' };
      case 'uploading': return { text: 'Uploading...', color: '#FF9800', icon: 'time' };
      case 'failed': return { text: 'Upload Failed', color: '#F44336', icon: 'alert-circle' };
      default: return { text: 'Pending', color: '#9E9E9E', icon: 'cloud-upload-outline' };
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Loading job details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!job) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <Ionicons name="briefcase-outline" size={64} color="#CCC" />
          <Text style={styles.errorText}>Job not found</Text>
          <Text style={styles.errorSubtext}>
            The job you're looking for doesn't exist or has been removed.
          </Text>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={20} color="#FFF" />
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {job.title}
          </Text>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={handleManualSync} style={styles.headerIcon}>
              <Ionicons name="sync" size={22} color="#4CAF50" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setDeleteModalVisible(true)} style={styles.headerIcon}>
              <Ionicons name="trash-outline" size={22} color="#F44336" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView 
          style={styles.scrollView} 
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
        >
          {/* Status Banner */}
          <View style={styles.statusSection}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(job.sync_status) }]}>
              <Ionicons 
                name={getStatusIcon(job.sync_status)}
                size={16}
                color="#FFF"
              />
              <Text style={styles.statusText}>
                {getStatusText(job.sync_status)}
              </Text>
            </View>
            {job.server_id && (
              <Text style={styles.serverId}>Server ID: {job.server_id}</Text>
            )}
            <Text style={styles.clientId}>Ref: {job.clientJobId}</Text>
          </View>

          {/* Job Details Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Job Information</Text>
              <TouchableOpacity onPress={handleEditJob} style={styles.editButton}>
                <Feather name="edit-2" size={18} color="#2196F3" />
                <Text style={styles.editButtonText}>Edit</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.detailItem}>
              <View style={styles.detailIcon}>
                <Ionicons name="briefcase-outline" size={20} color="#666" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Title</Text>
                <Text style={styles.detailValue}>{job.title}</Text>
              </View>
            </View>

            <View style={styles.detailItem}>
              <View style={styles.detailIcon}>
                <Ionicons name="location-outline" size={20} color="#666" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Location</Text>
                <Text style={styles.detailValue}>{job.location || 'Not specified'}</Text>
              </View>
            </View>

            <View style={styles.detailItem}>
              <View style={styles.detailIcon}>
                <MaterialIcons name="description" size={20} color="#666" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Description</Text>
                <Text style={styles.detailValue}>{job.description}</Text>
              </View>
            </View>

            <View style={styles.detailItem}>
              <View style={styles.detailIcon}>
                <FontAwesome name="money" size={18} color="#666" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Budget</Text>
                <Text style={[styles.detailValue, styles.budgetValue]}>
                  ${job.budget.toFixed(2)}
                </Text>
              </View>
            </View>

            <View style={styles.detailItem}>
              <View style={styles.detailIcon}>
                <Ionicons name="calendar-outline" size={20} color="#666" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Created</Text>
                <Text style={styles.detailValue}>{formatDate(job.created_at)}</Text>
              </View>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Quick Actions</Text>
            <View style={styles.actionsGrid}>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => setNoteModalVisible(true)}
              >
                <View style={[styles.actionIcon, { backgroundColor: '#4CAF50' }]}>
                  <Ionicons name="document-text-outline" size={24} color="#FFF" />
                </View>
                <Text style={styles.actionText}>Add Note</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => setVideoModalVisible(true)}
              >
                <View style={[styles.actionIcon, { backgroundColor: '#2196F3' }]}>
                  <Ionicons name="videocam-outline" size={24} color="#FFF" />
                </View>
                <Text style={styles.actionText}>Add Video</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.actionButton}
                onPress={handleManualSync}
              >
                <View style={[styles.actionIcon, { backgroundColor: '#FF9800' }]}>
                  <Ionicons name="sync-outline" size={24} color="#FFF" />
                </View>
                <Text style={styles.actionText}>Sync Now</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => router.push(`/job-report/${id}`)}
              >
                <View style={[styles.actionIcon, { backgroundColor: '#9C27B0' }]}>
                  <Feather name="file-text" size={22} color="#FFF" />
                </View>
                <Text style={styles.actionText}>Report</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Notes Section */}
          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <Text style={styles.cardTitle}>Notes ({notes.length})</Text>
              <TouchableOpacity 
                onPress={() => setNoteModalVisible(true)}
                style={styles.addButton}
              >
                <Ionicons name="add-circle" size={22} color="#4CAF50" />
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
            </View>

            {notes.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="document-text-outline" size={48} color="#E0E0E0" />
                <Text style={styles.emptyText}>No notes yet</Text>
                <Text style={styles.emptySubtext}>
                  Add notes to track progress and important information
                </Text>
              </View>
            ) : (
              notes.map((note) => (
                <View key={note.local_id} style={styles.noteCard}>
                  <View style={styles.noteHeader}>
                    <View style={styles.noteMeta}>
                      <Text style={styles.noteTime}>
                        {formatTimeAgo(note.created_at)}
                      </Text>
                      {note.clientNoteId && (
                        <Text style={styles.noteId}>ID: {note.clientNoteId.substring(0, 8)}...</Text>
                      )}
                    </View>
                    <View style={[
                      styles.noteStatusBadge,
                      { backgroundColor: getStatusColor(note.sync_status) }
                    ]}>
                      <Ionicons 
                        name={getStatusIcon(note.sync_status)}
                        size={12}
                        color="#FFF"
                      />
                    </View>
                  </View>
                  <Text style={styles.noteContent}>{note.text}</Text>
                </View>
              ))
            )}
          </View>

          {/* Videos Section */}
          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <Text style={styles.cardTitle}>Site Videos ({videos.length})</Text>
              <TouchableOpacity 
                onPress={() => setVideoModalVisible(true)}
                style={styles.addButton}
              >
                <Ionicons name="add-circle" size={22} color="#2196F3" />
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
            </View>

            {videos.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="videocam-off-outline" size={48} color="#E0E0E0" />
                <Text style={styles.emptyText}>No videos yet</Text>
                <Text style={styles.emptySubtext}>
                  Add site videos for visual documentation
                </Text>
              </View>
            ) : (
              videos.map((video) => {
                const status = getVideoUploadStatus(video.upload_status);
                return (
                  <TouchableOpacity 
                    key={video.local_id}
                    style={styles.videoCard}
                    onPress={() => handleViewVideo(video)}
                  >
                    <View style={styles.videoPreview}>
                      <Ionicons name="videocam" size={24} color="#2196F3" />
                    </View>
                    <View style={styles.videoInfo}>
                      <Text style={styles.videoName} numberOfLines={1}>
                        {video.clientVideoId}
                      </Text>
                      <Text style={styles.videoDate}>
                        {formatTimeAgo(video.created_at)}
                      </Text>
                    </View>
                    <View style={[
                      styles.videoStatus,
                      { backgroundColor: status.color }
                    ]}>
                      <Ionicons name={status.icon as any} size={14} color="#FFF" />
                      <Text style={styles.videoStatusText}>{status.text}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </View>

          {/* Sync Information */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sync Information</Text>
            <View style={styles.syncInfo}>
              <View style={styles.syncItem}>
                <Ionicons 
                  name={getStatusIcon(job.sync_status)}
                  size={20}
                  color={getStatusColor(job.sync_status)}
                />
                <Text style={styles.syncLabel}>Job Status:</Text>
                <Text style={[
                  styles.syncValue,
                  { color: getStatusColor(job.sync_status) }
                ]}>
                  {getStatusText(job.sync_status)}
                </Text>
              </View>
              
              <View style={styles.syncItem}>
                <Ionicons 
                  name="document-text-outline"
                  size={20}
                  color="#666"
                />
                <Text style={styles.syncLabel}>Notes:</Text>
                <Text style={styles.syncValue}>
                  {notes.filter(n => n.sync_status === 'synced').length} of {notes.length} synced
                </Text>
              </View>
              
              <View style={styles.syncItem}>
                <Ionicons 
                  name="videocam-outline"
                  size={20}
                  color="#666"
                />
                <Text style={styles.syncLabel}>Videos:</Text>
                <Text style={styles.syncValue}>
                  {videos.filter(v => v.upload_status === 'uploaded').length} of {videos.length} uploaded
                </Text>
              </View>
            </View>
          </View>

          {/* Spacer for bottom buttons */}
          <View style={styles.spacer} />
        </ScrollView>
      </View>

      {/* Add Note Modal */}
      <Modal
        visible={noteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setNoteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Note</Text>
              <TouchableOpacity 
                onPress={() => setNoteModalVisible(false)}
                disabled={addingNote}
              >
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            <TextInput
              style={styles.noteTextArea}
              placeholder="Type your note here..."
              value={newNote}
              onChangeText={setNewNote}
              multiline
              numberOfLines={8}
              textAlignVertical="top"
              editable={!addingNote}
            />
            
            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.modalCancelButton}
                onPress={() => setNoteModalVisible(false)}
                disabled={addingNote}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.modalSaveButton,
                  (!newNote.trim() || addingNote) && styles.modalSaveButtonDisabled
                ]}
                onPress={handleAddNote}
                disabled={!newNote.trim() || addingNote}
              >
                {addingNote ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <>
                    <Ionicons name="save-outline" size={18} color="#FFF" />
                    <Text style={styles.modalSaveText}>Save Note</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Video Modal */}
      <Modal
        visible={videoModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setVideoModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Site Video</Text>
              <TouchableOpacity 
                onPress={() => setVideoModalVisible(false)}
                disabled={uploadingVideo}
              >
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.videoModalContent}>
              {videoUri ? (
                <View style={styles.selectedVideo}>
                  <View style={styles.videoPreviewLarge}>
                    <Ionicons name="videocam" size={40} color="#2196F3" />
                  </View>
                  <View style={styles.videoInfoLarge}>
                    <Text style={styles.videoNameLarge} numberOfLines={1}>
                      {videoName}
                    </Text>
                    <TouchableOpacity 
                      onPress={pickVideo}
                      disabled={uploadingVideo}
                      style={styles.changeVideoButton}
                    >
                      <Text style={styles.changeVideoText}>Change Video</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity 
                  style={styles.videoPickerButton}
                  onPress={pickVideo}
                  disabled={uploadingVideo}
                >
                  <Ionicons name="videocam-outline" size={48} color="#666" />
                  <Text style={styles.videoPickerText}>Select Video</Text>
                  <Text style={styles.videoPickerHint}>
                    Max 2 minutes • MP4 recommended
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            
            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.modalCancelButton}
                onPress={() => {
                  setVideoModalVisible(false);
                  setVideoUri(null);
                  setVideoName('');
                }}
                disabled={uploadingVideo}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.modalSaveButton,
                  (!videoUri || uploadingVideo) && styles.modalSaveButtonDisabled
                ]}
                onPress={handleAddVideo}
                disabled={!videoUri || uploadingVideo}
              >
                {uploadingVideo ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <>
                    <Ionicons name="cloud-upload-outline" size={18} color="#FFF" />
                    <Text style={styles.modalSaveText}>Save Video</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.deleteModalContainer}>
            <View style={styles.deleteModalHeader}>
              <Ionicons name="warning" size={40} color="#F44336" />
              <Text style={styles.deleteModalTitle}>Delete Job</Text>
              <Text style={styles.deleteModalText}>
                Are you sure you want to delete this job? This action cannot be undone.
              </Text>
            </View>
            
            <View style={styles.deleteModalButtons}>
              <TouchableOpacity 
                style={styles.deleteCancelButton}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={styles.deleteCancelText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.deleteConfirmButton}
                onPress={handleDeleteJob}
              >
                <Ionicons name="trash" size={18} color="#FFF" />
                <Text style={styles.deleteConfirmText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginHorizontal: 12,
    textAlign: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    padding: 4,
    marginLeft: 12,
  },
  scrollView: {
    flex: 1,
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    padding: 24,
  },
  errorText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
  },
  errorSubtext: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
    lineHeight: 22,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  backButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  statusSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  statusText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  serverId: {
    fontSize: 11,
    color: '#666',
    fontFamily: 'monospace',
  },
  clientId: {
    fontSize: 11,
    color: '#999',
  },
  card: {
    backgroundColor: '#FFF',
    marginTop: 10,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editButtonText: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: '600',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  detailIcon: {
    width: 24,
    marginRight: 12,
    marginTop: 2,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
  },
  budgetValue: {
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
    marginTop: 8,
  },
  actionButton: {
    alignItems: 'center',
    width: '25%',
    padding: 12,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addButtonText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 4,
    maxWidth: '80%',
  },
  noteCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  noteMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  noteTime: {
    fontSize: 11,
    color: '#666',
  },
  noteId: {
    fontSize: 10,
    color: '#999',
    fontFamily: 'monospace',
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  noteStatusBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noteContent: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  videoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F7FF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor:'#E3F2FD',
  },
  videoPreview: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  videoInfo: {
    flex: 1,
  },
  videoName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  videoDate: {
    fontSize: 12,
    color: '#666',
  },
  videoStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  videoStatusText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '600',
  },
  syncInfo: {
    marginTop: 8,
  },
  syncItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  syncLabel: {
    fontSize: 14,
    color: '#666',
    width: 80,
  },
  syncValue: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  spacer: {
    height: 100,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  noteTextArea: {
    minHeight: 200,
    padding: 16,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E9ECEF',
    margin: 16,
    borderRadius: 8,
  },
  videoModalContent: {
    padding: 16,
  },
  selectedVideo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F7FF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#2196F3',
    borderStyle: 'dashed',
  },
  videoPreviewLarge: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  videoInfoLarge: {
    flex: 1,
  },
  videoNameLarge: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  changeVideoButton: {
    alignSelf: 'flex-start',
  },
  changeVideoText: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: '600',
  },
  videoPickerButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8F9FA',
    borderWidth: 2,
    borderColor: '#E9ECEF',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 40,
  },
  videoPickerText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
    marginBottom: 4,
  },
  videoPickerHint: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  modalSaveButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    gap: 8,
  },
  modalSaveButtonDisabled: {
    backgroundColor: '#A5D6A7',
    opacity: 0.7,
  },
  modalSaveText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
  deleteModalContainer: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
    padding: 24,
  },
  deleteModalHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  deleteModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 12,
    marginBottom: 8,
  },
  deleteModalText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  deleteModalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  deleteCancelButton: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  deleteConfirmButton: {
    flex: 1,
    backgroundColor: '#F44336',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    gap: 8,
  },
  deleteConfirmText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
});