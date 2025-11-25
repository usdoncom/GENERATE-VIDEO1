import React, { useEffect, useState } from 'react';
import { User, VideoEntry } from '../types';
import { storageService } from '../services/storageService';
import { Play, ChevronRight, Calendar, Trash2 } from 'lucide-react';

interface HistoryPageProps {
  user: User;
  onNavigate: (page: string, params?: any) => void;
}

const HistoryPage: React.FC<HistoryPageProps> = ({ user, onNavigate }) => {
  const [videos, setVideos] = useState<VideoEntry[]>([]);

  useEffect(() => {
    setVideos(storageService.getUserVideos(user.id));
  }, [user.id]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mb-20 md:mb-0">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Your History</h1>

      {videos.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
           <div className="mx-auto h-16 w-16 text-gray-300 mb-4 bg-gray-50 rounded-full flex items-center justify-center">
               <Calendar size={32} />
           </div>
           <p className="text-gray-500">No generation history found.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {videos.map((video) => (
            <div key={video.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4 items-center">
              <div 
                className="h-24 w-24 flex-shrink-0 rounded-lg bg-gray-100 overflow-hidden relative cursor-pointer group"
                onClick={() => onNavigate('video', { id: video.id })}
              >
                <img src={video.originalImageUrl} alt="Original" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Play size={24} className="text-white" fill="currentColor"/>
                </div>
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-gray-900 truncate">{video.style}</h3>
                <div className="flex flex-wrap gap-2 mt-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {video.aspectRatio}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                      {video.duration}
                    </span>
                    <span className="text-xs text-gray-500 flex items-center">
                      {new Date(video.createdAt).toLocaleDateString()} {new Date(video.createdAt).toLocaleTimeString()}
                    </span>
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => onNavigate('video', { id: video.id })}
                  className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryPage;