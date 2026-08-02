import * as faceapi from '@vladmandic/face-api';

const MODEL_CDN_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
const MODEL_FALLBACK_URL = 'https://raw.githubusercontent.com/vladmandic/face-api/main/model/';

let isModelsLoaded = false;
let isLoadingPromise = null;

/**
 * Load face-api AI models for detection, landmarks, and recognition embeddings
 */
export const loadFaceModels = async (onProgress) => {
  if (isModelsLoaded) return true;
  if (isLoadingPromise) return isLoadingPromise;

  isLoadingPromise = (async () => {
    try {
      if (onProgress) onProgress('Loading Tiny Face Detector model...');
      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_CDN_URL);

      if (onProgress) onProgress('Loading SSD MobileNet model...');
      await faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_CDN_URL);

      if (onProgress) onProgress('Loading 68 Facial Landmarks model...');
      await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_CDN_URL);

      if (onProgress) onProgress('Loading Face Recognition embedding model...');
      await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_CDN_URL);

      isModelsLoaded = true;
      if (onProgress) onProgress('AI Face Models loaded successfully!');
      return true;
    } catch (err) {
      console.warn('CDN model load failed, attempting fallback URL...', err);
      try {
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_FALLBACK_URL);
        await faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_FALLBACK_URL);
        await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_FALLBACK_URL);
        await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_FALLBACK_URL);
        isModelsLoaded = true;
        return true;
      } catch (fallbackErr) {
        console.error('Failed to load face-api models:', fallbackErr);
        throw new Error('Could not load Face AI Models. Check network connection.');
      }
    }
  })();

  return isLoadingPromise;
};

/**
 * Extract face descriptor (128-dimensional embedding) from an image element or video frame
 */
export const getFaceDescriptor = async (inputElement, useTiny = false) => {
  await loadFaceModels();

  const options = useTiny 
    ? new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 })
    : new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 });

  const detection = await faceapi
    .detectSingleFace(inputElement, options)
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (!detection) {
    return null;
  }

  return {
    descriptor: Array.from(detection.descriptor),
    detection: detection.detection,
    landmarks: detection.landmarks
  };
};

/**
 * Detect all faces in a video frame or canvas, with descriptors
 */
export const detectAllFacesInInput = async (inputElement, useTiny = true) => {
  await loadFaceModels();

  const options = useTiny 
    ? new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.45 })
    : new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 });

  const detections = await faceapi
    .detectAllFaces(inputElement, options)
    .withFaceLandmarks()
    .withFaceDescriptors();

  return detections;
};

/**
 * Build a FaceMatcher from registered student/employee profiles
 */
export const createFaceMatcher = (profiles, maxDescriptorDistance = 0.50) => {
  const labeledDescriptors = [];

  profiles.forEach(prof => {
    if (prof.descriptors && prof.descriptors.length > 0) {
      const float32ArrayDescriptors = prof.descriptors.map(d => new Float32Array(d));
      labeledDescriptors.push(new faceapi.LabeledFaceDescriptors(prof.id, float32ArrayDescriptors));
    }
  });

  if (labeledDescriptors.length === 0) {
    return null;
  }

  return new faceapi.FaceMatcher(labeledDescriptors, maxDescriptorDistance);
};

/**
 * Play pleasant chime audio for successful attendance marking
 */
export const playSuccessChime = () => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
    osc.frequency.exponentialRampToValueAtTime(659.25, audioCtx.currentTime + 0.1); // E5
    osc.frequency.exponentialRampToValueAtTime(783.99, audioCtx.currentTime + 0.2); // G5

    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.4);
  } catch (e) {
    // Audio Context might be muted by browser policy until interaction
  }
};
