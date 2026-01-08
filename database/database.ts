// database.ts
import SQLite, { ResultSet, SQLiteDatabase } from 'react-native-sqlite-storage';

// TypeScript declaration
declare module 'react-native-sqlite-storage' {
  export interface Transaction {
    executeSql: (
      sql: string,
      args?: any[],
      success?: (transaction: Transaction, resultSet: ResultSet) => void,
      error?: (transaction: Transaction, error: any) => boolean
    ) => void;
  }
}

// Database instance
let db: SQLiteDatabase;

// Initialize database
export const initDatabase = (): Promise<SQLiteDatabase> => {
  return new Promise((resolve, reject) => {
    db = SQLite.openDatabase(
      { name: 'contractor_app.db', location: 'default' },
      () => {
        console.log('Database opened');
        createTables().then(() => resolve(db)).catch(reject);
      },
      (error: any) => {
        console.error('Database error:', error);
        reject(error);
      }
    );
  });
};

// Create tables
const createTables = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      // 1. JOBS table
      tx.executeSql(`
        CREATE TABLE IF NOT EXISTS jobs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          local_id TEXT UNIQUE,
          server_id TEXT,
          clientJobId TEXT,
          title TEXT NOT NULL,
          location TEXT,
          description TEXT,
          budget REAL,
          status TEXT DEFAULT 'draft',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          sync_status TEXT DEFAULT 'pending'
        )
      `);

      // 2. NOTES table
      tx.executeSql(`
        CREATE TABLE IF NOT EXISTS notes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          local_id TEXT UNIQUE,
          server_id TEXT,
          job_id TEXT,
          clientNoteId TEXT,
          text TEXT NOT NULL,
          status TEXT DEFAULT 'draft',
          sync_status TEXT DEFAULT 'pending',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // 3. SYNC QUEUE table
      tx.executeSql(`
        CREATE TABLE IF NOT EXISTS sync_queue (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          operation_type TEXT NOT NULL,
          entity_type TEXT NOT NULL,
          entity_id TEXT,
          payload TEXT NOT NULL,
          retry_count INTEGER DEFAULT 0,
          max_retries INTEGER DEFAULT 3,
          status TEXT DEFAULT 'pending',
          error_message TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          last_retry_at DATETIME
        )
      `);

      // 4. VIDEOS table
      tx.executeSql(`
        CREATE TABLE IF NOT EXISTS videos (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          local_id TEXT UNIQUE,
          server_id TEXT,
          job_id TEXT,
          clientVideoId TEXT,
          video_path TEXT NOT NULL,
          upload_status TEXT DEFAULT 'pending',
          retry_count INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // 5. APP STATE table
      tx.executeSql(`
        CREATE TABLE IF NOT EXISTS app_state (
          key TEXT PRIMARY KEY,
          value TEXT
        )
      `);

      // 6. USERS table (for auth token)
      tx.executeSql(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE,
          token TEXT,
          name TEXT,
          last_sync_at DATETIME
        )
      `);

      console.log('Database tables created successfully');
      resolve();
    }, (error: any) => {
      console.error('Database initialization error:', error);
      reject(error);
    }, () => {
      resolve();
    });
  });
};

// Helper: Add to sync queue
const addToSyncQueue = (queueItem: {
  operation_type: string;
  entity_type: string;
  entity_id: string;
  payload: string;
}): Promise<number> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        `INSERT INTO sync_queue (operation_type, entity_type, entity_id, payload, status) 
         VALUES (?, ?, ?, ?, ?)`,
        [
          queueItem.operation_type,
          queueItem.entity_type,
          queueItem.entity_id,
          queueItem.payload,
          'pending'
        ],
        (_, result: ResultSet) => {
          resolve(result.insertId);
          console.log('Added to sync queue:', queueItem.operation_type);
        },
        (_, error: any) => {
          reject(error);
          return false;
        }
      );
    });
  });
};

// JOBS operations
export const jobsDB = {
  // Save job locally
  saveJob: (jobData: any): Promise<number> => {
    return new Promise((resolve, reject) => {
      const localId = `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      db.transaction((tx) => {
        tx.executeSql(
          `INSERT INTO jobs (local_id, clientJobId, title, location, description, budget, status, sync_status) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            localId,
            jobData.clientJobId,
            jobData.title,
            jobData.location,
            jobData.description,
            jobData.budget,
            'draft',
            'pending'
          ],
          (_, result: ResultSet) => {
            resolve(result.insertId);
            
            addToSyncQueue({
              operation_type: 'create_job',
              entity_type: 'job',
              entity_id: localId,
              payload: JSON.stringify(jobData)
            });
          },
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Get all jobs
  getAllJobs: (): Promise<any[]> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          'SELECT * FROM jobs WHERE status != "deleted" ORDER BY created_at DESC',
          [],
          (_, results: ResultSet) => {
            const jobs = [];
            for (let i = 0; i < results.rows.length; i++) {
              jobs.push(results.rows.item(i));
            }
            resolve(jobs);
          },
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Update job sync status
  updateJobSyncStatus: (localId: string, serverId: string, status: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          'UPDATE jobs SET server_id = ?, sync_status = ?, status = ? WHERE local_id = ?',
          [serverId, status, 'synced', localId],
          () => resolve(),
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Get job by local ID
  getJobByLocalId: (localId: string): Promise<any> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          'SELECT * FROM jobs WHERE local_id = ? LIMIT 1',
          [localId],
          (_, results: ResultSet) => {
            if (results.rows.length > 0) {
              resolve(results.rows.item(0));
            } else {
              resolve(null);
            }
          },
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Mark job as deleted
  markJobAsDeleted: (localId: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          'UPDATE jobs SET status = "deleted", sync_status = "pending" WHERE local_id = ?',
          [localId],
          () => resolve(),
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Get job by server ID
  getJobByServerId: (serverId: string): Promise<any> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          'SELECT * FROM jobs WHERE server_id = ? LIMIT 1',
          [serverId],
          (_, results: ResultSet) => {
            if (results.rows.length > 0) {
              resolve(results.rows.item(0));
            } else {
              resolve(null);
            }
          },
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Update job locally
  updateJobLocally: (localId: string, jobData: any): Promise<void> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          `UPDATE jobs SET 
            clientJobId = ?, 
            title = ?, 
            location = ?, 
            description = ?, 
            budget = ?,
            sync_status = 'pending',
            updated_at = CURRENT_TIMESTAMP
           WHERE local_id = ?`,
          [
            jobData.clientJobId,
            jobData.title,
            jobData.location,
            jobData.description,
            jobData.budget,
            localId
          ],
          () => resolve(),
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  }
};

// NOTES operations
export const notesDB = {
  // Save note locally
  saveNote: (jobId: string, noteData: any): Promise<number> => {
    return new Promise((resolve, reject) => {
      const localId = `note_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      db.transaction((tx) => {
        tx.executeSql(
          `INSERT INTO notes (local_id, job_id, clientNoteId, text, status, sync_status) 
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            localId,
            jobId,
            noteData.clientNoteId,
            noteData.text,
            'draft',
            'pending'
          ],
          (_, result: ResultSet) => {
            resolve(result.insertId);
            
            addToSyncQueue({
              operation_type: 'create_note',
              entity_type: 'note',
              entity_id: localId,
              payload: JSON.stringify({ jobId, ...noteData })
            });
          },
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Get notes by job ID
  getNotesByJobId: (jobId: string): Promise<any[]> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          'SELECT * FROM notes WHERE job_id = ? ORDER BY created_at DESC',
          [jobId],
          (_, results: ResultSet) => {
            const notes = [];
            for (let i = 0; i < results.rows.length; i++) {
              notes.push(results.rows.item(i));
            }
            resolve(notes);
          },
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Get note by local ID
  getNoteByLocalId: (localId: string): Promise<any> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          'SELECT * FROM notes WHERE local_id = ? LIMIT 1',
          [localId],
          (_, results: ResultSet) => {
            if (results.rows.length > 0) {
              resolve(results.rows.item(0));
            } else {
              resolve(null);
            }
          },
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Update note sync status
  updateNoteSyncStatus: (localId: string, serverId: string, status: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          'UPDATE notes SET server_id = ?, sync_status = ?, status = ? WHERE local_id = ?',
          [serverId, status, 'synced', localId],
          () => resolve(),
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Update note locally
  updateNoteLocally: (localId: string, noteData: any): Promise<void> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          `UPDATE notes SET 
            text = ?,
            sync_status = 'pending',
            updated_at = CURRENT_TIMESTAMP
           WHERE local_id = ?`,
          [noteData.text, localId],
          () => resolve(),
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  }
};

// SYNC QUEUE operations
export const syncQueueDB = {
  // Add to queue
  addToQueue: addToSyncQueue,

  // Get pending items
  getPendingItems: (): Promise<any[]> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          'SELECT * FROM sync_queue WHERE status = "pending" ORDER BY created_at ASC',
          [],
          (_, results: ResultSet) => {
            const items = [];
            for (let i = 0; i < results.rows.length; i++) {
              items.push(results.rows.item(i));
            }
            resolve(items);
          },
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Update item status
  updateItemStatus: (id: number, status: string, errorMessage?: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          'UPDATE sync_queue SET status = ?, error_message = ?, last_retry_at = CURRENT_TIMESTAMP WHERE id = ?',
          [status, errorMessage || null, id],
          () => resolve(),
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Get sync statistics
  getSyncStats: (): Promise<{
    pending: number;
    inProgress: number;
    completed: number;
    failed: number;
  }> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          `SELECT 
            SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
            SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
            SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
            SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed
           FROM sync_queue`,
          [],
          (_, results: ResultSet) => {
            if (results.rows.length > 0) {
              const row = results.rows.item(0);
              resolve({
                pending: row.pending || 0,
                inProgress: row.in_progress || 0,
                completed: row.completed || 0,
                failed: row.failed || 0
              });
            } else {
              resolve({ pending: 0, inProgress: 0, completed: 0, failed: 0 });
            }
          },
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Cleanup old items
  cleanupOldItems: (days: number = 7): Promise<void> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          `DELETE FROM sync_queue 
           WHERE (status = 'completed' OR status = 'failed') 
           AND created_at < datetime('now', ?)`,
          [`-${days} days`],
          () => resolve(),
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  }
};

// VIDEO operations
export const videosDB = {
  // Save video locally
  saveVideo: (jobId: string, videoUri: string, clientVideoId: string): Promise<number> => {
    return new Promise((resolve, reject) => {
      const localId = `video_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      db.transaction((tx) => {
        tx.executeSql(
          `INSERT INTO videos (local_id, job_id, clientVideoId, video_path, upload_status) 
           VALUES (?, ?, ?, ?, ?)`,
          [localId, jobId, clientVideoId, videoUri, 'pending'],
          (_, result: ResultSet) => {
            resolve(result.insertId);
            
            addToSyncQueue({
              operation_type: 'upload_video',
              entity_type: 'video',
              entity_id: localId,
              payload: JSON.stringify({ jobId, videoUri, clientVideoId })
            });
          },
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Update video upload status
  updateVideoUploadStatus: (localId: string, status: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          'UPDATE videos SET upload_status = ? WHERE local_id = ?',
          [status, localId],
          () => resolve(),
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Get video by local ID
  getVideoByLocalId: (localId: string): Promise<any> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          'SELECT * FROM videos WHERE local_id = ? LIMIT 1',
          [localId],
          (_, results: ResultSet) => {
            if (results.rows.length > 0) {
              resolve(results.rows.item(0));
            } else {
              resolve(null);
            }
          },
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Get videos by job ID
  getVideosByJobId: (jobId: string): Promise<any[]> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          'SELECT * FROM videos WHERE job_id = ? ORDER BY created_at DESC',
          [jobId],
          (_, results: ResultSet) => {
            const videos = [];
            for (let i = 0; i < results.rows.length; i++) {
              videos.push(results.rows.item(i));
            }
            resolve(videos);
          },
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  }
};

// APP STATE operations
export const appStateDB = {
  // Save app state
  saveState: (key: string, value: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          `INSERT OR REPLACE INTO app_state (key, value) VALUES (?, ?)`,
          [key, value],
          () => resolve(),
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Get app state
  getState: (key: string): Promise<string | null> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          'SELECT value FROM app_state WHERE key = ? LIMIT 1',
          [key],
          (_, results: ResultSet) => {
            if (results.rows.length > 0) {
              resolve(results.rows.item(0).value);
            } else {
              resolve(null);
            }
          },
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Delete app state
  deleteState: (key: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          'DELETE FROM app_state WHERE key = ?',
          [key],
          () => resolve(),
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  }
};

// USER operations
export const userDB = {
  // Save user token
  saveUserToken: (email: string, token: string, name?: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          `INSERT OR REPLACE INTO users (email, token, name, last_sync_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)`,
          [email, token, name || ''],
          () => resolve(),
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Get user token
  getUserToken: (email: string): Promise<string | null> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          'SELECT token FROM users WHERE email = ? LIMIT 1',
          [email],
          (_, results: ResultSet) => {
            if (results.rows.length > 0) {
              resolve(results.rows.item(0).token);
            } else {
              resolve(null);
            }
          },
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Delete user token
  deleteUserToken: (email: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          'DELETE FROM users WHERE email = ?',
          [email],
          () => resolve(),
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Get all users
  getAllUsers: (): Promise<any[]> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          'SELECT * FROM users ORDER BY last_sync_at DESC',
          [],
          (_, results: ResultSet) => {
            const users = [];
            for (let i = 0; i < results.rows.length; i++) {
              users.push(results.rows.item(i));
            }
            resolve(users);
          },
          (_, error: any) => {
            reject(error);
            return false;
          }
        );
      });
    });
  }
};

