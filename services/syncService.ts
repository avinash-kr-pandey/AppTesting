// syncService.ts - COMPLETE FIXED VERSION
import { jobsDB, syncQueueDB } from '@/database/database';
import { jobsAPI, notesAPI, prepareVideoFormData, videoAPI } from './api';
import { networkService } from './networkService';

interface SyncQueueItem {
  id: number;
  operation_type: string;
  entity_type: string;
  entity_id: string;
  payload: string;
  retry_count: number;
  max_retries: number;
  status: string;
  error_message?: string;
  created_at: string;
  last_retry_at?: string;
}

class SyncService {
  private isSyncing: boolean = false;
  private unsubscribeNetwork?: () => void;

  constructor() {
    this.init();
  }

  private init() {
    // ✅ FIXED: Use onOnline method instead of 'on'
    networkService.onOnline(() => {
      console.log('🔄 Network online - Starting sync');
      this.processSyncQueue();
    });

    // Optional: Also listen for network changes
    this.unsubscribeNetwork = networkService.subscribe((isOnline: boolean) => {
      if (isOnline && !this.isSyncing) {
        console.log('🌐 Network online detected via subscribe');
      }
    });
  }

  // Cleanup
  destroy() {
    if (this.unsubscribeNetwork) {
      this.unsubscribeNetwork();
    }
  }

  async triggerSync() {
    if (this.isSyncing) {
      console.log('Sync already in progress');
      return;
    }

    if (!networkService.isOnline()) {
      console.log('Device offline - Cannot sync now');
      return;
    }

    await this.processSyncQueue();
  }

  private async processSyncQueue() {
    if (this.isSyncing) return;
    
    this.isSyncing = true;
    console.log('🔄 Starting sync process...');

    try {
      const pendingItems = await syncQueueDB.getPendingItems();
      
      if (pendingItems.length === 0) {
        console.log('✅ No pending items to sync');
        this.isSyncing = false;
        return;
      }

      console.log(`📦 Found ${pendingItems.length} items to sync`);

      for (const item of pendingItems) {
        await this.processSyncItem(item);
      }
    } catch (error) {
      console.error('Sync process failed:', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      this.isSyncing = false;
      console.log('🔄 Sync process completed');
    }
  }

  private async processSyncItem(item: SyncQueueItem) {
    try {
      await syncQueueDB.updateItemStatus(item.id, 'in_progress');
      
      const success = await this.processItem(item);
      
      if (success) {
        await syncQueueDB.updateItemStatus(item.id, 'completed');
        console.log(`✅ Synced: ${item.operation_type} - ${item.entity_id}`);
      } else {
        await this.handleSyncFailure(item);
      }
    } catch (error) {
      console.error(`❌ Error syncing item ${item.id}:`, error instanceof Error ? error.message : 'Unknown error');
      await syncQueueDB.updateItemStatus(
        item.id, 
        'failed', 
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  }

  private async handleSyncFailure(item: SyncQueueItem) {
    const newRetryCount = (item.retry_count || 0) + 1;
    const maxRetries = item.max_retries || 3;
    
    if (newRetryCount < maxRetries) {
      await syncQueueDB.updateItemStatus(
        item.id, 
        'pending', 
        `Retry ${newRetryCount}/${maxRetries}`
      );
      console.log(`🔄 Retry scheduled for ${item.operation_type} (${newRetryCount}/${maxRetries})`);
    } else {
      await syncQueueDB.updateItemStatus(
        item.id, 
        'failed', 
        'Max retries exceeded'
      );
      console.error(`❌ Max retries exceeded for ${item.operation_type}`);
    }
  }

  private async processItem(item: SyncQueueItem): Promise<boolean> {
    try {
      const payload = JSON.parse(item.payload);
      
      switch (item.operation_type) {
        case 'create_job':
          return await this.syncCreateJob(item.entity_id, payload);
        
        case 'update_job':
          return await this.syncUpdateJob(item.entity_id, payload);
        
        case 'create_note':
          return await this.syncCreateNote(item.entity_id, payload);
        
        case 'update_note':
          return await this.syncUpdateNote(item.entity_id, payload);
        
        case 'upload_video':
          return await this.syncUploadVideo(item.entity_id, payload);
        
        case 'delete_job':
          return await this.syncDeleteJob(item.entity_id, payload);
        
        default:
          console.warn(`Unknown operation type: ${item.operation_type}`);
          return false;
      }
    } catch (error) {
      console.error(`Error parsing payload for item ${item.id}:`, error);
      return false;
    }
  }

  private async syncCreateJob(localId: string, jobData: any): Promise<boolean> {
    try {
      const result = await jobsAPI.createJob(jobData);
      
      if (result.success && result.data?.id) {
        await jobsDB.updateJobSyncStatus(localId, result.data.id, 'synced');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Job create sync failed:', error);
      return false;
    }
  }

  private async syncUpdateJob(localId: string, jobData: any): Promise<boolean> {
    try {
      const localJob = await jobsDB.getJobByLocalId(localId);
      
      if (!localJob?.server_id) {
        console.error('Cannot update job: Server ID not found for local job', localId);
        return false;
      }

      const result = await jobsAPI.updateJob(localJob.server_id, jobData);
      
      if (result.success) {
        await jobsDB.updateJobSyncStatus(localId, localJob.server_id, 'synced');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Job update sync failed:', error);
      return false;
    }
  }

  private async syncCreateNote(localId: string, noteData: any): Promise<boolean> {
    try {
      const { jobId, ...notePayload } = noteData;
      const result = await notesAPI.createNote(jobId, notePayload);
      
      if (result.success && result.data?.id) {
        return true;
      }
      return false;
    } catch (error) {
      console.error('Note create sync failed:', error);
      return false;
    }
  }

  private async syncUpdateNote(localId: string, noteData: any): Promise<boolean> {
    try {
      const { jobId, noteId, ...updateData } = noteData;
      
      if (!noteId) {
        console.error('Cannot update note: Note ID missing');
        return false;
      }

      const result = await notesAPI.updateNote(jobId, noteId, updateData);
      
      if (result.success) {
        return true;
      }
      return false;
    } catch (error) {
      console.error('Note update sync failed:', error);
      return false;
    }
  }

  private async syncUploadVideo(localId: string, videoData: any): Promise<boolean> {
    try {
      const { jobId, videoUri, clientVideoId } = videoData;
      
      const formData = prepareVideoFormData(videoUri, clientVideoId);
      
      const result = await videoAPI.uploadVideo(jobId, formData);
      
      if (result.success) {
        return true;
      }
      return false;
    } catch (error) {
      console.error('Video upload sync failed:', error);
      return false;
    }
  }

  private async syncDeleteJob(localId: string, jobData: any): Promise<boolean> {
    try {
      const localJob = await jobsDB.getJobByLocalId(localId);
      
      if (!localJob?.server_id) {
        console.error('Cannot delete job: Server ID not found for local job', localId);
        await jobsDB.updateJobSyncStatus(localId, '', 'deleted');
        return true;
      }

      return false;
    } catch (error) {
      console.error('Job delete sync failed:', error);
      return false;
    }
  }

  isSyncingInProgress(): boolean {
    return this.isSyncing;
  }

  async getSyncStats(): Promise<{
    pending: number;
    inProgress: number;
    completed: number;
    failed: number;
  }> {
    try {
      const stats = await syncQueueDB.getSyncStats();
      return stats;
    } catch (error) {
      console.error('Error getting sync stats:', error);
      return { pending: 0, inProgress: 0, completed: 0, failed: 0 };
    }
  }
}

export const syncService = new SyncService();