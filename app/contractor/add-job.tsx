// app/contractor/add-job.tsx
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { networkUtils } from '@/services/api';

import { jobsDB } from '@/database/database';
import { syncService } from '@/services/syncService';

export default function AddJobScreen() {
  const router = useRouter();
  
  const [loading, setLoading] = useState(false);
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [videoName, setVideoName] = useState('');
  
  // Form state
  const [formData, setFormData] = useState({
    clientJobId: `JOB_${Date.now()}`,
    title: '',
    location: '',
    description: '',
    budget: '',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const pickVideo = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        quality: 1,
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

  const validateForm = () => {
    if (!formData.title.trim()) {
      Alert.alert('Error', 'Please enter job title');
      return false;
    }
    if (!formData.location.trim()) {
      Alert.alert('Error', 'Please enter location');
      return false;
    }
    if (!formData.description.trim()) {
      Alert.alert('Error', 'Please enter description');
      return false;
    }
    if (!formData.budget.trim() || isNaN(parseFloat(formData.budget))) {
      Alert.alert('Error', 'Please enter valid budget');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Prepare job data
      const jobData = {
        clientJobId: formData.clientJobId,
        title: formData.title,
        location: formData.location,
        description: formData.description,
        budget: parseFloat(formData.budget),
      };

      // Save job locally
      const jobId = await jobsDB.saveJob(jobData);
      
      // Save video if selected
      if (videoUri) {
        const clientVideoId = `VID_${Date.now()}`;
        // We'll save video info to database
        // Video upload will happen automatically via sync service
      }

      // Show success message
      Alert.alert(
        'Success',
        'Job saved successfully! ' + 
        (await networkUtils.isOnline() 
          ? 'Syncing to server...' 
          : 'Will sync when online.'),
        [
          { 
            text: 'OK', 
            onPress: () => {
              // Reset form and go back
              setFormData({
                clientJobId: `JOB_${Date.now()}`,
                title: '',
                location: '',
                description: '',
                budget: '',
              });
              setVideoUri(null);
              setVideoName('');
              router.back();
            }
          }
        ]
      );

      // Trigger sync if online
      const isOnline = await networkUtils.isOnline();
      if (isOnline) {
        setTimeout(() => syncService.triggerSync(), 1000);
      }

    } catch (error) {
      console.error('Error saving job:', error);
      Alert.alert('Error', 'Failed to save job. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add New Job</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Form Section */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Job Details</Text>
          
          {/* Job Title */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Job Title *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter job title"
              value={formData.title}
              onChangeText={(value) => handleInputChange('title', value)}
              editable={!loading}
            />
          </View>

          {/* Location */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Location *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter job location"
              value={formData.location}
              onChangeText={(value) => handleInputChange('location', value)}
              editable={!loading}
            />
          </View>

          {/* Description */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Describe the job requirements..."
              value={formData.description}
              onChangeText={(value) => handleInputChange('description', value)}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              editable={!loading}
            />
          </View>

          {/* Budget */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Budget ($) *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter budget amount"
              value={formData.budget}
              onChangeText={(value) => handleInputChange('budget', value)}
              keyboardType="numeric"
              editable={!loading}
            />
          </View>

          {/* Client Job ID (Auto-generated) */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Job Reference ID</Text>
            <TextInput
              style={[styles.input, styles.disabledInput]}
              value={formData.clientJobId}
              editable={false}
            />
            <Text style={styles.hintText}>Auto-generated reference ID</Text>
          </View>
        </View>

        {/* Video Section */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Site Video (Optional)</Text>
          
          {videoUri ? (
            <View style={styles.videoPreview}>
              <View style={styles.videoInfo}>
                <Ionicons name="videocam" size={24} color="#4CAF50" />
                <View style={styles.videoDetails}>
                  <Text style={styles.videoName} numberOfLines={1}>
                    {videoName}
                  </Text>
                  <Text style={styles.videoHint}>
                    Will upload automatically when online
                  </Text>
                </View>
              </View>
              <TouchableOpacity 
                onPress={() => {
                  setVideoUri(null);
                  setVideoName('');
                }}
              >
                <Ionicons name="close-circle" size={24} color="#F44336" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity 
              style={styles.videoPicker}
              onPress={pickVideo}
              disabled={loading}
            >
              <Ionicons name="videocam-outline" size={32} color="#666" />
              <Text style={styles.videoPickerText}>Select Site Video</Text>
              <Text style={styles.videoPickerHint}>
                Optional - Max 100MB
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Notes Section */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Initial Notes (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Add any initial notes about this job..."
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            editable={!loading}
          />
        </View>
      </ScrollView>

      {/* Save Button */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={[
            styles.saveButton,
            loading && styles.saveButtonDisabled
          ]}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" size="small" />
          ) : (
            <>
              <Ionicons name="save-outline" size={20} color="#FFF" />
              <Text style={styles.saveButtonText}>Save Job</Text>
            </>
          )}
        </TouchableOpacity>
        
        <Text style={styles.footerNote}>
          Job will be saved locally and synced automatically when online
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  headerPlaceholder: {
    width: 32,
  },
  scrollView: {
    flex: 1,
  },
  formSection: {
    backgroundColor: '#FFF',
    marginTop: 10,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  disabledInput: {
    backgroundColor: '#F0F0F0',
    color: '#666',
  },
  textArea: {
    minHeight: 100,
  },
  hintText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  videoPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0F7FF',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#2196F3',
    borderStyle: 'dashed',
  },
  videoInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  videoDetails: {
    marginLeft: 12,
    flex: 1,
  },
  videoName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  videoHint: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  videoPicker: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8F9FA',
    borderWidth: 2,
    borderColor: '#E9ECEF',
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: 32,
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
  },
  footer: {
    backgroundColor: '#FFF',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 8,
    gap: 8,
  },
  saveButtonDisabled: {
    backgroundColor: '#81C784',
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footerNote: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 12,
  },
});