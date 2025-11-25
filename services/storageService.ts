import { User, VideoEntry } from "../types";

const USERS_KEY = 'img2vid_users';
const VIDEOS_KEY = 'img2vid_videos';
const CURRENT_USER_KEY = 'img2vid_current_user';

// IndexedDB Configuration
const DB_NAME = 'Img2VidDB';
const DB_VERSION = 1;
const STORE_NAME = 'videos';

// Helper to open IndexedDB
const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("IndexedDB not supported"));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const storageService = {
  // Auth (kept in LocalStorage for simplicity)
  login: (email: string): User => {
    const usersStr = localStorage.getItem(USERS_KEY);
    const users: User[] = usersStr ? JSON.parse(usersStr) : [];
    
    let user = users.find(u => u.email === email);
    if (!user) {
      user = {
        id: Date.now().toString(),
        email,
        name: email.split('@')[0],
      };
      users.push(user);
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
    
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    return user;
  },

  logout: () => {
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  getCurrentUser: (): User | null => {
    const u = localStorage.getItem(CURRENT_USER_KEY);
    return u ? JSON.parse(u) : null;
  },

  // Videos
  // "Local Cloud" Implementation:
  // 1. Metadata stored in LocalStorage for fast list rendering.
  // 2. Heavy Video Blob stored in IndexedDB for persistence and offline access.
  saveVideo: async (video: VideoEntry, videoBlob: Blob) => {
    // Save Metadata (Lightweight)
    const videosStr = localStorage.getItem(VIDEOS_KEY);
    const videos: VideoEntry[] = videosStr ? JSON.parse(videosStr) : [];
    
    // Ensure we don't store any blob URL string in LS as it expires
    const videoMetadata = { ...video, videoUrl: '' }; 
    videos.unshift(videoMetadata);
    localStorage.setItem(VIDEOS_KEY, JSON.stringify(videos));

    // Save Blob to IndexedDB (Heavy)
    try {
      const db = await openDB();
      return new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const request = store.put(videoBlob, video.id); // Use video.id as key
        
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    } catch (e) {
      console.error("Failed to save to Local Cloud (IndexedDB):", e);
      throw e;
    }
  },

  getUserVideos: (userId: string): VideoEntry[] => {
    const videosStr = localStorage.getItem(VIDEOS_KEY);
    const videos: VideoEntry[] = videosStr ? JSON.parse(videosStr) : [];
    return videos.filter(v => v.userId === userId);
  },

  getVideoById: (id: string): VideoEntry | undefined => {
      const videosStr = localStorage.getItem(VIDEOS_KEY);
      const videos: VideoEntry[] = videosStr ? JSON.parse(videosStr) : [];
      return videos.find(v => v.id === id);
  },

  // Retrieve the actual video file from "Local Cloud"
  getVideoBlob: async (id: string): Promise<Blob | null> => {
    try {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const request = store.get(id);
        
        request.onsuccess = () => {
            if (request.result) {
                resolve(request.result as Blob);
            } else {
                resolve(null);
            }
        };
        request.onerror = () => reject(request.error);
      });
    } catch (e) {
      console.error("Failed to retrieve from Local Cloud:", e);
      return null;
    }
  }
};