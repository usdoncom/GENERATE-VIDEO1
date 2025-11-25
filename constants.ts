import { AspectRatio, MotionStyle } from "./types";

export const APP_NAME = "IMG2VID AI PRO";
export const APP_VERSION = "1.0.0";

export const ASPECT_RATIOS = [
  { value: AspectRatio.PORTRAIT, label: "9:16 (TikTok/Reels)" },
  { value: AspectRatio.LANDSCAPE, label: "16:9 (Landscape)" },
];

export const MOTION_STYLES = [
  { value: MotionStyle.KENBURNS, label: "Kenburns (Slow Zoom)" },
  { value: MotionStyle.PARALLAX, label: "Cinematic Parallax" },
  { value: MotionStyle.DEPTH_MOVE, label: "3D Depth Move" },
  { value: MotionStyle.ZOOM_IN_OUT, label: "Smooth Zoom In-Out" },
  { value: MotionStyle.SOFT_FLOAT, label: "Soft Float Motion" },
];

export const DURATIONS = [
  "5 seconds",
  "10 seconds" 
];
// Note: Veo 3.1 fast preview often defaults to a fixed duration, but we allow selection to prompt the model.
