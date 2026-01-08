// networkService.ts - SIMPLER VERSION
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

class SimpleNetworkService {
  private isConnected: boolean = false;
  private callbacks: Array<(isOnline: boolean) => void> = [];

  constructor() {
    this.init();
  }

  onOnline(callback: () => void): () => void {
    return this.subscribe((isOnline: boolean) => {
      if (isOnline) {
        callback();
      }
    });
  }

  private async init() {
    // Initial state
    const initialState = await NetInfo.fetch();
    this.isConnected = initialState.isConnected || false;
    console.log('Initial network state:', this.isConnected ? 'ONLINE' : 'OFFLINE');

    // Listen for changes
    NetInfo.addEventListener((state: NetInfoState) => {
      const newState = state.isConnected || false;
      if (this.isConnected !== newState) {
        this.isConnected = newState;
        console.log('Network changed to:', newState ? 'ONLINE' : 'OFFLINE');
        
        // Notify all callbacks
        this.callbacks.forEach(callback => callback(newState));
      }
    });
  }

  // Subscribe to network changes
  subscribe(callback: (isOnline: boolean) => void): () => void {
    this.callbacks.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.callbacks.indexOf(callback);
      if (index > -1) {
        this.callbacks.splice(index, 1);
      }
    };
  }

  // Check current status
  isOnline(): boolean {
    return this.isConnected;
  }

  // Get current status async
  async getStatus(): Promise<boolean> {
    const state = await NetInfo.fetch();
    return state.isConnected || false;
  }
}

export const networkService = new SimpleNetworkService();