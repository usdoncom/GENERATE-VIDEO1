import React, { useEffect, useState } from 'react';
import { VideoEntry } from '../types';
import { storageService } from '../services/storageService';
import Button from '../components/Button';
import { Download, ArrowLeft, RefreshCw, Loader2, Share2 } from 'lucide-react';

interface VideoDetailPageProps {
  id: string;
  onNavigate: (page: string, params?: any) => void;
}

const VideoDetailPage: React.FC<VideoDetailPageProps> = ({ id, onNavigate }) => {
  const [video, setVideo] = useState<VideoEntry | undefined>(undefined);
  const [videoBlobUrl, setVideoBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const metadata = storageService.getVideoById(id);
      if (metadata) {
        setVideo(metadata);
        // Load the heavy video file from Local Cloud (IndexedDB)
        const blob = await storageService.getVideoBlob(id);
        if (blob) {
          const url = URL.createObjectURL(blob);
          setVideoBlobUrl(url);
        } else {
            console.warn("Blob not found for id:", id);
        }
      }
      setLoading(false);
    };
    loadData();

    return () => {
      // Cleanup blob url when component unmounts to free memory
      if (videoBlobUrl) {
        URL.revokeObjectURL(videoBlobUrl);
      }
    };
  }, [id]);

  const handleShare = async () => {
    if (!video) return;
    setSharing(true);

    try {
      // Fetch the raw blob again for sharing
      const blob = await storageService.getVideoBlob(id);
      if (!blob) throw new Error("Video file not found in storage");

      const file = new File([blob], `img2vid-${id}.mp4`, { type: 'video/mp4' });
      const shareData = {
        files: [file],
        title: 'My AI Video',
        text: `Check out this ${video.style} video I created with IMG2VID AI PRO!`,
      };

      // Check if the browser supports sharing files
      if (navigator.canShare && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        // Fallback for browsers that don't support file sharing
        await navigator.clipboard.writeText(`Check out this ${video.style} video I created with IMG2VID AI PRO!`);
        alert("File sharing not supported on this browser. Video description copied to clipboard!");
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Error sharing:', error);
        alert('Failed to share video.');
      }
    } finally {
      setSharing(false);
    }
  };

  if (loading) {
    return (
        <div className="flex flex-col items-center justify-center min-h-[50vh]">
            <Loader2 className="animate-spin text-blue-600 mb-2" size={32} />
            <p className="text-gray-500">Loading from local cloud...</p>
        </div>
    );
  }

  if (!video || !videoBlobUrl) {
    return (
        <div className="p-8 text-center mt-20">
            <h2 className="text-xl font-semibold text-gray-800">Video not found</h2>
            <p className="text-gray-500 mt-2">It might have been deleted or cleared from browser storage.</p>
            <button onClick={() => onNavigate('dashboard')} className="mt-4 text-blue-600 hover:underline">Return to Dashboard</button>
        </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 mb-20 md:mb-0">
      <button 
        onClick={() => onNavigate('dashboard')}
        className="flex items-center text-gray-500 hover:text-gray-900 mb-6 transition-colors"
      >
        <ArrowLeft size={20} className="mr-2" />
        Back to Dashboard
      </button>

      <div className="bg-white rounded-3xl shadow-lg overflow-hidden border border-gray-100">
        <div className={`relative bg-gray-900 flex justify-center items-center ${video.aspectRatio === '9:16' ? 'aspect-[9/16] md:aspect-video' : 'aspect-video'}`}>
          <video 
            src={videoBlobUrl} 
            controls 
            autoPlay 
            loop 
            className={`max-h-[70vh] w-auto shadow-2xl ${video.aspectRatio === '9:16' ? 'aspect-[9/16]' : 'aspect-video'}`}
          />
          <div className="absolute bottom-4 right-4 text-white/40 text-xs font-mono select-none">IMG2VID AI PRO</div>
        </div>

        <div className="p-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{video.style} Animation</h1>
              <p className="text-sm text-gray-500 mt-1">Generated on {new Date(video.createdAt).toLocaleString()}</p>
            </div>
            <div className="flex flex-wrap gap-3 w-full md:w-auto">
              <Button 
                variant="secondary" 
                onClick={handleShare}
                disabled={sharing}
                className="flex-1 md:flex-none"
              >
                {sharing ? <Loader2 className="animate-spin" size={18} /> : <Share2 size={18} />} 
                {sharing ? 'Sharing...' : 'Share'}
              </Button>
              <a href={videoBlobUrl} download={`img2vid-${video.id}.mp4`} className="flex-1 md:flex-none">
                <Button className="w-full">
                  <Download size={18} /> Download
                </Button>
              </a>
              <Button 
                variant="outline" 
                onClick={() => onNavigate('create')}
                className="flex-1 md:flex-none"
              >
                <RefreshCw size={18} /> Create New
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-gray-100">
            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold">Aspect Ratio</p>
              <p className="font-medium text-gray-900 mt-1">{video.aspectRatio}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold">Intensity</p>
              <p className="font-medium text-gray-900 mt-1">{video.intensity}/10</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold">Style</p>
              <p className="font-medium text-gray-900 mt-1 truncate">{video.style}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold">Model</p>
              <p className="font-medium text-gray-900 mt-1">Veo 3.1 Fast</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoDetailPage;