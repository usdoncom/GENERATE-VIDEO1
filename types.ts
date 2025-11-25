export interface User {
  id: string;
  email: string;
  name: string;
}

export enum AspectRatio {
  PORTRAIT = '9:16',
  LANDSCAPE = '16:9',
}

export enum MotionStyle {
  KENBURNS = 'Kenburns (Slow Zoom)',
  PARALLAX = 'Cinematic Parallax',
  DEPTH_MOVE = '3D Depth Move',
  ZOOM_IN_OUT = 'Smooth Zoom In-Out',
  SOFT_FLOAT = 'Soft Float Motion',
}

export interface VideoEntry {
  id: string;
  userId: string;
  originalImageUrl: string; // Base64 or URL
  videoUrl: string;
  createdAt: number;
  duration: string;
  style: MotionStyle;
  aspectRatio: AspectRatio;
  intensity: number;
  prompt: string;
}

export interface GenerationConfig {
  image: string; // Base64
  duration: string;
  aspectRatio: AspectRatio;
  style: MotionStyle;
  intensity: number;
  promptOverride?: string;
}
