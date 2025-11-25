import React, { useState, useRef } from 'react';
import { User, AspectRatio, MotionStyle, VideoEntry } from '../types';
import { ASPECT_RATIOS, MOTION_STYLES } from '../constants';
import Button from '../components/Button';
import { Upload, X, AlertCircle } from 'lucide-react';
import { generateVideo, checkApiKey, promptForKey } from '../services/geminiService';
import { storageService } from '../services/storageService';

interface CreateVideoPageProps {
  user: User;
  onNavigate: (page: string, params?: any) => void;
}

const CreateVideoPage: React.FC<CreateVideoPageProps> = ({ user, onNavigate }) => {
  const [image, setImage] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.PORTRAIT);
  const [style, setStyle] = useState<MotionStyle>(MotionStyle.KENBURNS);
  const [intensity, setIntensity] = useState<number>(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError("File size too large. Please upload an image under 5MB.");
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError("Please upload a valid image file.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);

    try {
        const hasKey = await checkApiKey();
        if(!hasKey) {
            await promptForKey();
        }

      // generateVideo now returns a Blob directly
      const videoBlob = await generateVideo({
        image,
        aspectRatio,
        style,
        intensity,
        duration: "5s",
      });

      const newVideo: VideoEntry = {
        id: Date.now().toString(),
        userId: user.id,
        originalImageUrl: image,
        videoUrl: '', // URL is generated on fly from DB
        createdAt: Date.now(),
        duration: "5s",
        style,
        aspectRatio,
        intensity,
        prompt: `Style: ${style}, Intensity: ${intensity}`,
      };

      // Save to Local Cloud (IndexedDB)
      await storageService.saveVideo(newVideo, videoBlob);
      
      onNavigate('video', { id: newVideo.id });

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate video. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 mb-20 md:mb-0">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Create New Video</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Upload */}
        <div className="space-y-6">
          <div 
            className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors cursor-pointer relative h-80 flex flex-col justify-center items-center ${image ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'}`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => !image && fileInputRef.current?.click()}
          >
            {image ? (
              <>
                <img src={image} alt="Preview" className="max-h-full max-w-full object-contain rounded-lg shadow-sm" />
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setImage(null);
                  }}
                  className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md text-gray-500 hover:text-red-500"
                >
                  <X size={20} />
                </button>
              </>
            ) : (
              <>
                <Upload size={48} className="text-gray-400 mb-4" />
                <p className="text-lg font-medium text-gray-900">Click to upload or drag & drop</p>
                <p className="text-sm text-gray-500 mt-2">JPG, PNG, WEBP up to 5MB</p>
              </>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-4 bg-red-50 text-red-600 rounded-lg text-sm">
              <AlertCircle size={16} />
              {error}
            </div>
          )}
        </div>

        {/* Right Column: Controls */}
        <div className="space-y-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          
          {/* Aspect Ratio */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Aspect Ratio</label>
            <div className="grid grid-cols-2 gap-3">
              {ASPECT_RATIOS.map((ratio) => (
                <button
                  key={ratio.value}
                  onClick={() => setAspectRatio(ratio.value)}
                  className={`py-3 px-4 rounded-xl border text-sm font-medium transition-all ${
                    aspectRatio === ratio.value 
                    ? 'border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-500' 
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {ratio.label}
                </button>
              ))}
            </div>
          </div>

          {/* Motion Style */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Motion Style</label>
            <select 
              value={style} 
              onChange={(e) => setStyle(e.target.value as MotionStyle)}
              className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              {MOTION_STYLES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>

          {/* Intensity Slider */}
          <div>
            <div className="flex justify-between mb-2">
               <label className="block text-sm font-medium text-gray-700">Motion Intensity</label>
               <span className="text-sm text-gray-500">{intensity}/10</span>
            </div>
            <input 
              type="range" 
              min="1" 
              max="10" 
              value={intensity} 
              onChange={(e) => setIntensity(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>Subtle</span>
              <span>Extreme</span>
            </div>
          </div>

          <div className="pt-4">
             <Button 
               onClick={handleGenerate} 
               disabled={!image} 
               isLoading={loading}
               className="w-full text-lg py-4 shadow-lg shadow-blue-500/20"
             >
               ✨ Generate Video
             </Button>
          </div>

          <div className="text-xs text-gray-400 text-center">
            Powered by Google Veo. You will be asked to select an API Key.
          </div>

        </div>
      </div>
    </div>
  );
};

export default CreateVideoPage;