import { GoogleGenAI } from "@google/genai";
import { GenerationConfig } from "../types";

// Helper to safely access window.aistudio
const getAIStudio = (): any => {
  return (window as any).aistudio;
};

export const checkApiKey = async (): Promise<boolean> => {
  const aistudio = getAIStudio();
  if (aistudio && aistudio.hasSelectedApiKey) {
    return await aistudio.hasSelectedApiKey();
  }
  return false;
};

export const promptForKey = async (): Promise<void> => {
  const aistudio = getAIStudio();
  if (aistudio && aistudio.openSelectKey) {
    await aistudio.openSelectKey();
  }
};

/**
 * Creates and displays a DOM-based modal to explain why the API key is needed.
 * Returns true if user clicks "Select Key", false if cancelled.
 */
const showApiKeyExplanationModal = (): Promise<boolean> => {
  return new Promise((resolve) => {
    // Create overlay
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);backdrop-filter:blur(4px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:1rem;opacity:0;transition:opacity 0.2s ease-out;';
    
    // Create card
    const card = document.createElement('div');
    card.className = 'bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center transform scale-95 transition-transform duration-200';
    
    // Icon
    const iconWrapper = document.createElement('div');
    iconWrapper.className = 'mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4';
    iconWrapper.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-blue-600"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`;
    
    // Title
    const title = document.createElement('h3');
    title.className = 'text-lg font-bold text-gray-900 mb-2';
    title.innerText = 'Secure Access Required';
    
    // Text
    const desc = document.createElement('p');
    desc.className = 'text-sm text-gray-600 mb-6 leading-relaxed';
    desc.innerText = 'To generate AI videos with Veo, you need to select a Google Cloud API key. This ensures your usage is private and secure.';
    
    // Buttons Container
    const btnGroup = document.createElement('div');
    btnGroup.className = 'flex flex-col gap-3';
    
    // Action Button
    const actionBtn = document.createElement('button');
    actionBtn.className = 'w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-blue-500/30';
    actionBtn.innerText = 'Select API Key';
    
    // Cancel Button
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'text-sm text-gray-500 hover:text-gray-800 font-medium py-2';
    cancelBtn.innerText = 'Cancel';
    
    // Assemble
    card.appendChild(iconWrapper);
    card.appendChild(title);
    card.appendChild(desc);
    btnGroup.appendChild(actionBtn);
    btnGroup.appendChild(cancelBtn);
    card.appendChild(btnGroup);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    
    // Animate in
    requestAnimationFrame(() => {
        overlay.style.opacity = '1';
        card.style.transform = 'scale(1)';
    });
    
    // Logic
    const close = (result: boolean) => {
        overlay.style.opacity = '0';
        card.style.transform = 'scale(0.95)';
        setTimeout(() => {
            if (document.body.contains(overlay)) {
                document.body.removeChild(overlay);
            }
            resolve(result);
        }, 200);
    };

    actionBtn.onclick = async () => {
        // We close the modal first, then trigger the system prompt
        // This prevents z-index fighting between our modal and the system popup
        overlay.style.opacity = '0';
        setTimeout(async () => {
            if (document.body.contains(overlay)) {
                document.body.removeChild(overlay);
            }
            try {
                await promptForKey();
                resolve(true);
            } catch (e) {
                resolve(false);
            }
        }, 200);
    };

    cancelBtn.onclick = () => close(false);
  });
}

export const generateVideo = async (config: GenerationConfig): Promise<Blob> => {
  // 1. Ensure we have a key before starting
  const hasKey = await checkApiKey();
  
  if (!hasKey) {
    // Show custom modal instead of direct prompt
    const userAgreed = await showApiKeyExplanationModal();
    if (!userAgreed) {
        throw new Error("API Key selection is required to generate videos.");
    }
    // Note: Race condition mentioned in docs is handled by the generic instruction to proceed
    // immediately after promptForKey returns.
  }

  // 2. Initialize GenAI with the injected environment key.
  // We create the instance here to ensure we get the latest process.env.API_KEY.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const model = 'veo-3.1-fast-generate-preview';

  // Construct a prompt based on style and config
  const promptText = `Cinematic video. ${config.style}. Intensity level ${config.intensity}/10. ${config.promptOverride || "High quality animation of the provided image."}`;

  // Clean base64 string (remove data URL prefix if present)
  const base64Data = config.image.includes('base64,') 
    ? config.image.split('base64,')[1] 
    : config.image;

  try {
    let operation = await ai.models.generateVideos({
      model: model,
      prompt: promptText,
      image: {
        imageBytes: base64Data,
        mimeType: 'image/png', 
      },
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: config.aspectRatio,
      }
    });

    // Poll for completion
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
      operation = await ai.operations.getVideosOperation({ operation: operation });
      console.log('Video generation status:', operation.metadata);
    }

    if (operation.error) {
      throw new Error(operation.error.message || "Unknown generation error");
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    
    if (!videoUri) {
      throw new Error("No video URI returned from API");
    }

    // Proxy fetch to download the video blob because the URI requires the API Key attached
    const finalVideoUrl = `${videoUri}&key=${process.env.API_KEY}`;
    
    const vidResponse = await fetch(finalVideoUrl);
    if (!vidResponse.ok) {
        throw new Error("Failed to download generated video content.");
    }
    
    // Return the Blob directly so we can save it to IndexedDB
    return await vidResponse.blob();

  } catch (error: any) {
    console.error("Veo Generation Error:", error);
    // Specific handling for missing/invalid key error from Veo
    if (error.message && error.message.includes('Requested entity was not found')) {
       console.warn("Key might be invalid or expired. Prompting for key...");
       
       // Also show modal for re-authentication to be polite
       const userAgreed = await showApiKeyExplanationModal();
       if (userAgreed) {
          throw new Error("API Key refreshed. Please try generating again.");
       } else {
          throw new Error("API Key session expired. Please refresh the page or try again.");
       }
    }
    throw error;
  }
};