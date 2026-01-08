// api.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import axios, { AxiosError } from 'axios';

// Base URL for your assignment
const API_BASE_URL = "https://sandbox-job-app.bosselt.com";

// Create axios instance with base config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // Increased timeout for mobile networks
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    } catch (error) {
      return config;
    }
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    console.log('API Error:', {
      status: error.response?.status,
      url: error.config?.url,
      message: error.message
    });

    // Handle 401 - Unauthorized
    if (error.response?.status === 401) {
      // Clear token and handle logout
      await AsyncStorage.removeItem('userToken');
      // Emit event or use navigation service to redirect to login
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('unauthorized'));
      }
      throw new Error('Session expired. Please login again.');
    }

    // Handle 429 - Rate limiting
    if (error.response?.status === 429) {
      console.warn('Rate limit exceeded, retrying after delay...');
      await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second delay
      throw new Error('Too many requests. Please try again.');
    }

    // Handle network errors
    if (!error.response) {
      throw new Error('Network error. Please check your connection.');
    }

    return Promise.reject(error);
  }
);

// Types for your API
export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface JobData {
  clientJobId: string;
  title: string;
  location: string;
  description: string;
  budget: number;
}

export interface UpdateJobData extends JobData {}

export interface NoteData {
  clientNoteId: string;
  text: string;
}

export interface UpdateNoteData {
  text: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface JobResponse {
  id: string;
  clientJobId: string;
  title: string;
  location: string;
  description: string;
  budget: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  notes?: NoteResponse[];
  video?: VideoResponse;
}

export interface NoteResponse {
  id: string;
  clientNoteId: string;
  text: string;
  jobId: string;
  createdAt: string;
  updatedAt: string;
}

export interface VideoResponse {
  id: string;
  clientVideoId: string;
  url: string;
  jobId: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  success: boolean;
  status?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}


// Login Response Type
export interface LoginResponseData {
  _id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  token: string;
}

// Register Response Type  
export interface RegisterResponseData {
  _id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

// Auth Response Type (for backward compatibility)
export interface AuthResponse {
  token: string;
  user: UserProfile;
}

// Update UserProfile type
export interface UserProfile {
  id: string;
  _id?: string;
  name: string;
  email: string;
  password?: string;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
  token?: string;
}

// AUTHENTICATION APIs
export const authAPI = {
  // POST /api/v1/auth/register
  register: async (userData: RegisterData): Promise<ApiResponse<RegisterResponseData>> => {
    try {
      const response = await api.post<{ 
        success: boolean;
        status: number;
        message: string;
        data: RegisterResponseData;
      }>('/api/v1/auth/register', userData);
      
      console.log('Register Response:', {
        success: response.data.success,
        message: response.data.message,
        hasData: !!response.data.data,
        hasId: !!response.data.data?._id
      });
      
      return {
        data: response.data.data,
        message: response.data.message,
        success: response.data.success,
        status: response.data.status
      };
    } catch (error: any) {
      console.error('Registration error:', error);
      return {
        message: error.response?.data?.message || error.message || 'Registration failed',
        success: false,
        status: error.response?.status
      };
    }
  },

  // POST /api/v1/auth/login
 login: async (credentials: LoginData): Promise<ApiResponse<LoginResponseData>> => {
    try {
      const response = await api.post<{
        success: boolean;
        status: number;
        message: string;
        data: LoginResponseData;
      }>('/api/v1/auth/login', credentials);
      
      console.log('Login Response:', {
        success: response.data.success,
        message: response.data.message,
        hasData: !!response.data.data,
        hasToken: !!response.data.data?.token
      });
      
      // Store token if received
      if (response.data.data?.token) {
        await AsyncStorage.setItem('userToken', response.data.data.token);
        await AsyncStorage.setItem('userEmail', credentials.email);
        await AsyncStorage.setItem('userName', response.data.data.name || '');
      }
      
      return {
        data: response.data.data,
        message: response.data.message,
        success: response.data.success,
        status: response.data.status
      };
    } catch (error: any) {
      console.error('Login error:', error);
      return {
        message: error.response?.data?.message || error.message || 'Login failed',
        success: false,
        status: error.response?.status
      };
    }
  },

  // GET /api/v1/auth/myProfile
 getMyProfile: async (): Promise<ApiResponse<UserProfile>> => {
    try {
      const response = await api.get<{
        success: boolean;
        status: number;
        message: string;
        data: UserProfile;
      }>('/api/v1/auth/myProfile');
      
      return {
        data: response.data.data,
        message: response.data.message,
        success: response.data.success,
        status: response.data.status
      };
    } catch (error: any) {
      return {
        message: error.response?.data?.message || error.message || 'Failed to fetch profile',
        success: false,
        status: error.response?.status
      };
    }
  },

  // POST /api/v1/auth/logout
  logout: async (): Promise<ApiResponse> => {
    try {
      const response = await api.post('/api/v1/auth/logout');
      
      // Clear local storage regardless of API response
      await AsyncStorage.multiRemove(['userToken', 'userEmail', 'userName']);
      
      return {
        data: response.data,
        success: true
      };
    } catch (error: any) {
      // Still clear token even if API call fails
      await AsyncStorage.multiRemove(['userToken', 'userEmail', 'userName']);
      return {
        message: error.response?.data?.message || error.message || 'Logout completed locally',
        success: false,
        status: error.response?.status
      };
    }
  },

  // DELETE /api/v1/auth/delAccount
  deleteAccount: async (): Promise<ApiResponse> => {
    try {
      const response = await api.delete('/api/v1/auth/delAccount');
      
      // Clear local storage after account deletion
      await AsyncStorage.multiRemove(['userToken', 'userEmail', 'userName']);
      
      return {
        data: response.data,
        success: true
      };
    } catch (error: any) {
      // Still clear local data on error
      await AsyncStorage.multiRemove(['userToken', 'userEmail', 'userName']);
      return {
        message: error.response?.data?.message || error.message || 'Failed to delete account',
        success: false,
        status: error.response?.status
      };
    }
  },

  // Refresh token (if supported)
  refreshToken: async (): Promise<ApiResponse<{ token: string }>> => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) {
        throw new Error('No token found');
      }

      const response = await api.post<{ token: string }>('/api/v1/auth/refresh', { token });
      
      if (response.data?.token) {
        await AsyncStorage.setItem('userToken', response.data.token);
      }
      
      return {
        data: response.data,
        success: true
      };
    } catch (error: any) {
      return {
        message: error.response?.data?.message || error.message || 'Failed to refresh token',
        success: false,
        status: error.response?.status
      };
    }
  }
};

// JOBS APIs
export const jobsAPI = {
  // POST /api/v1/jobs
  createJob: async (jobData: JobData): Promise<ApiResponse<JobResponse>> => {
    try {
      const response = await api.post<JobResponse>('/api/v1/jobs', jobData);
      return {
        data: response.data,
        success: true
      };
    } catch (error: any) {
      return {
        message: error.response?.data?.message || error.message || 'Failed to create job',
        success: false,
        status: error.response?.status
      };
    }
  },

  // PUT /api/v1/jobs/{jobId}
  updateJob: async (jobId: string, jobData: UpdateJobData): Promise<ApiResponse<JobResponse>> => {
    try {
      const response = await api.put<JobResponse>(`/api/v1/jobs/${jobId}`, jobData);
      return {
        data: response.data,
        success: true
      };
    } catch (error: any) {
      return {
        message: error.response?.data?.message || error.message || 'Failed to update job',
        success: false,
        status: error.response?.status
      };
    }
  },

  // GET /api/v1/jobs
  getAllJobs: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }): Promise<ApiResponse<PaginatedResponse<JobResponse>>> => {
    try {
      const response = await api.get<PaginatedResponse<JobResponse>>('/api/v1/jobs', {
        params
      });
      return {
        data: response.data,
        success: true
      };
    } catch (error: any) {
      return {
        message: error.response?.data?.message || error.message || 'Failed to fetch jobs',
        success: false,
        status: error.response?.status
      };
    }
  },

  // GET /api/v1/job-details/{jobId}
  getJobDetails: async (jobId: string): Promise<ApiResponse<JobResponse>> => {
    try {
      const response = await api.get<JobResponse>(`/api/v1/job-details/${jobId}`);
      return {
        data: response.data,
        success: true
      };
    } catch (error: any) {
      return {
        message: error.response?.data?.message || error.message || 'Failed to fetch job details',
        success: false,
        status: error.response?.status
      };
    }
  },

  // DELETE /api/v1/jobs/{jobId} (if exists)
  deleteJob: async (jobId: string): Promise<ApiResponse> => {
    try {
      const response = await api.delete(`/api/v1/jobs/${jobId}`);
      return {
        data: response.data,
        success: true
      };
    } catch (error: any) {
      return {
        message: error.response?.data?.message || error.message || 'Failed to delete job',
        success: false,
        status: error.response?.status
      };
    }
  },

  // GET /api/v1/jobs/{jobId}/notes (get notes for a job)
  getJobNotes: async (jobId: string): Promise<ApiResponse<NoteResponse[]>> => {
    try {
      const response = await api.get<NoteResponse[]>(`/api/v1/jobs/${jobId}/notes`);
      return {
        data: response.data,
        success: true
      };
    } catch (error: any) {
      return {
        message: error.response?.data?.message || error.message || 'Failed to fetch job notes',
        success: false,
        status: error.response?.status
      };
    }
  }
};

// NOTES APIs
export const notesAPI = {
  // POST /api/v1/jobs/{jobId}/notes
  createNote: async (jobId: string, noteData: NoteData): Promise<ApiResponse<NoteResponse>> => {
    try {
      const response = await api.post<NoteResponse>(`/api/v1/jobs/${jobId}/notes`, noteData);
      return {
        data: response.data,
        success: true
      };
    } catch (error: any) {
      return {
        message: error.response?.data?.message || error.message || 'Failed to create note',
        success: false,
        status: error.response?.status
      };
    }
  },

  // PUT /api/v1/jobs/{jobId}/notes/{noteId}
  updateNote: async (jobId: string, noteId: string, noteData: UpdateNoteData): Promise<ApiResponse<NoteResponse>> => {
    try {
      const response = await api.put<NoteResponse>(`/api/v1/jobs/${jobId}/notes/${noteId}`, noteData);
      return {
        data: response.data,
        success: true
      };
    } catch (error: any) {
      return {
        message: error.response?.data?.message || error.message || 'Failed to update note',
        success: false,
        status: error.response?.status
      };
    }
  },

  // DELETE /api/v1/jobs/{jobId}/notes/{noteId} (if exists)
  deleteNote: async (jobId: string, noteId: string): Promise<ApiResponse> => {
    try {
      const response = await api.delete(`/api/v1/jobs/${jobId}/notes/${noteId}`);
      return {
        data: response.data,
        success: true
      };
    } catch (error: any) {
      return {
        message: error.response?.data?.message || error.message || 'Failed to delete note',
        success: false,
        status: error.response?.status
      };
    }
  },

  // GET /api/v1/notes/{noteId} (get single note)
  getNoteById: async (noteId: string): Promise<ApiResponse<NoteResponse>> => {
    try {
      const response = await api.get<NoteResponse>(`/api/v1/notes/${noteId}`);
      return {
        data: response.data,
        success: true
      };
    } catch (error: any) {
      return {
        message: error.response?.data?.message || error.message || 'Failed to fetch note',
        success: false,
        status: error.response?.status
      };
    }
  }
};

// VIDEO APIs
export const videoAPI = {
  // POST /api/v1/jobs/{jobId}/site-video
  uploadVideo: async (jobId: string, videoData: FormData): Promise<ApiResponse<VideoResponse>> => {
    try {
      const response = await api.post<VideoResponse>(
        `/api/v1/jobs/${jobId}/site-video`, 
        videoData, 
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          timeout: 120000, // 2 minutes for video upload
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
              const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
              console.log(`Upload progress: ${percentCompleted}%`);
              // You can emit this progress if needed
            }
          }
        }
      );
      
      return {
        data: response.data,
        success: true
      };
    } catch (error: any) {
      console.error('Video upload error:', error);
      return {
        message: error.response?.data?.message || error.message || 'Failed to upload video',
        success: false,
        status: error.response?.status
      };
    }
  },

  // GET /api/v1/jobs/{jobId}/site-video (get video details)
  getVideoDetails: async (jobId: string): Promise<ApiResponse<VideoResponse>> => {
    try {
      const response = await api.get<VideoResponse>(`/api/v1/jobs/${jobId}/site-video`);
      return {
        data: response.data,
        success: true
      };
    } catch (error: any) {
      return {
        message: error.response?.data?.message || error.message || 'Failed to fetch video details',
        success: false,
        status: error.response?.status
      };
    }
  },

  // DELETE /api/v1/jobs/{jobId}/site-video (delete video)
  deleteVideo: async (jobId: string): Promise<ApiResponse> => {
    try {
      const response = await api.delete(`/api/v1/jobs/${jobId}/site-video`);
      return {
        data: response.data,
        success: true
      };
    } catch (error: any) {
      return {
        message: error.response?.data?.message || error.message || 'Failed to delete video',
        success: false,
        status: error.response?.status
      };
    }
  }
};

// Helper function to prepare video form data
export const prepareVideoFormData = (
  videoUri: string,
  clientVideoId: string,
  videoType: string = 'video/mp4'
): FormData => {
  const formData = new FormData();
  
  // Extract filename from URI
  const filename = videoUri.split('/').pop() || 'site_video.mp4';
  const fileExtension = filename.split('.').pop() || 'mp4';
  
  // Append video file
  formData.append('image', {
    uri: videoUri,
    type: `video/${fileExtension}`,
    name: filename,
  } as any);
  
  // Append client video ID
  formData.append('clientVideoId', clientVideoId);
  
  return formData;
};

// Network utilities
export const networkUtils = {
  // Check if device is online
  isOnline: async (): Promise<boolean> => {
    try {
      const state = await NetInfo.fetch();
      return state.isConnected || false;
    } catch (error) {
      console.error('Error checking network:', error);
      return false;
    }
  },

  // Get network type
  getNetworkType: async (): Promise<string> => {
    try {
      const state = await NetInfo.fetch();
      return state.type || 'unknown';
    } catch (error) {
      return 'unknown';
    }
  },

  // Wait for network connection
  waitForNetwork: async (timeout: number = 30000): Promise<boolean> => {
    return new Promise((resolve) => {
      // Check immediately
      NetInfo.fetch().then(state => {
        if (state.isConnected) {
          resolve(true);
          return;
        }

        // Set up listener
        const unsubscribe = NetInfo.addEventListener(state => {
          if (state.isConnected) {
            unsubscribe();
            resolve(true);
          }
        });

        // Timeout
        setTimeout(() => {
          unsubscribe();
          resolve(false);
        }, timeout);
      });
    });
  }
};

// Offline queue manager
export const offlineQueue = {
  // Check if there are pending sync operations
  hasPendingOperations: async (): Promise<boolean> => {
    try {
      const pendingOps = await AsyncStorage.getItem('pending_operations');
      return pendingOps ? JSON.parse(pendingOps).length > 0 : false;
    } catch (error) {
      return false;
    }
  },

  // Add operation to offline queue
  addToQueue: async (operation: {
    type: string;
    endpoint: string;
    data: any;
    timestamp: number;
  }): Promise<void> => {
    try {
      const existing = await AsyncStorage.getItem('pending_operations');
      const operations = existing ? JSON.parse(existing) : [];
      operations.push(operation);
      await AsyncStorage.setItem('pending_operations', JSON.stringify(operations));
    } catch (error) {
      console.error('Error adding to offline queue:', error);
    }
  },

  // Get all pending operations
  getPendingOperations: async (): Promise<any[]> => {
    try {
      const operations = await AsyncStorage.getItem('pending_operations');
      return operations ? JSON.parse(operations) : [];
    } catch (error) {
      return [];
    }
  },

  // Clear processed operations
  clearProcessedOperations: async (processedIds: number[]): Promise<void> => {
    try {
      const operations = await offlineQueue.getPendingOperations();
      const remaining = operations.filter((op: any, index: number) => !processedIds.includes(index));
      await AsyncStorage.setItem('pending_operations', JSON.stringify(remaining));
    } catch (error) {
      console.error('Error clearing processed operations:', error);
    }
  }
};

// API Health check
export const checkApiHealth = async (): Promise<boolean> => {
  try {
    const response = await api.get('/health', { timeout: 5000 });
    return response.status === 200;
  } catch (error) {
    return false;
  }
};

// Retry utility for failed requests
export const retryApiCall = async <T>(
  apiCall: () => Promise<ApiResponse<T>>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<ApiResponse<T>> => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await apiCall();
      if (result.success) {
        return result;
      }
      
      if (attempt < maxRetries) {
        console.log(`Retry attempt ${attempt}/${maxRetries} after ${delay}ms`);
        await new Promise(resolve => setTimeout(resolve, delay * attempt)); // Exponential backoff
      }
    } catch (error) {
      if (attempt === maxRetries) {
        return {
          message: error instanceof Error ? error.message : 'Request failed after retries',
          success: false
        };
      }
      await new Promise(resolve => setTimeout(resolve, delay * attempt));
    }
  }
  
  return {
    message: 'Max retries exceeded',
    success: false
  };
};

export default api;