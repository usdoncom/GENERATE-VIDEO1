import React, { useEffect, useState } from 'react';
import { User, VideoEntry } from '../types';
import { storageService } from '../services/storageService';
import { Plus, Play, Download } from 'lucide-react';
import Button from '../components/Button';

interface DashboardPageProps {
  user: User;
  onNavigate: (page: string, params?: any) => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ user, onNavigate }) => {
  const [videos, setVideos] = useState<VideoEntry[]>([]);

  useEffect(() => {
    setVideos(storageService.getUserVideos(user.id));
  }, [user.id]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 mb-20 md:mb-0">
      
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Hello, {user.name}! 👋</h1>
          <p className="text-indigo-100 mb-6 max-w-lg">Ready to transform your static images into cinematic experiences? Let's create something magic today.</p>
          <Button 
            variant="secondary" 
            className="bg-white text-indigo-600 hover:bg-gray-100 border-none"
            onClick={() => onNavigate('create')}
          >
            <Plus size={18} />
            Create New Video
          </Button>
        </div>
        {/* Abstract background shapes */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-48 h-48 bg-purple-900 opacity-20 rounded-full blur-2xl"></div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold">Total Videos</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{videos.length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold">Local Cloud</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">Active</p>
        </div>
      </div>

      {/* Recent History */}
      <div>
        <div className="flex justify-between items-end mb-4">
          <h2 className="text-xl font-bold text-gray-900">Recent Creations</h2>
          {videos.length > 0 && (
            <button 
              onClick={() => onNavigate('history')} 
              className="text-blue-600 text-sm hover:underline"
            >
              View All
            </button>
          )}
        </div>

        {videos.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-12 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400 mb-4">
               <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" /></svg>
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No videos yet</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by creating your first AI generated video.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.slice(0, 3).map((video) => (
              <div key={video.id} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-gray-100 group">
                <div 
                    className="aspect-video relative bg-gray-100 cursor-pointer"
                    onClick={() => onNavigate('video', { id: video.id })}
                >
                  <img 
                    src={video.originalImageUrl} 
                    alt="Thumbnail"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                     <button className="p-3 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/40 transition-colors">
                       <Play size={20} fill="currentColor" />
                     </button>
                  </div>
                  {/* Watermark overlay */}
                  <div className="absolute bottom-2 right-2 text-[8px] text-white/50 pointer-events-none">IMG2VID.AI</div>
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-gray-900 line-clamp-1">{video.style}</p>
                      <p className="text-xs text-gray-500 mt-1">{new Date(video.createdAt).toLocaleDateString()}</p>
                    </div>
                    {/* Direct download not available in list view due to async DB, user must go to details */}
                    <button 
                      onClick={() => onNavigate('video', { id: video.id })}
                      className="text-gray-400 hover:text-blue-600 transition-colors"
                      title="View & Download"
                    >
                      <Download size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;