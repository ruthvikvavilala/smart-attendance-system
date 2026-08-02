import React, { useRef, useEffect, useState } from 'react';
import { Camera, CheckCircle2, AlertCircle, RefreshCw, Volume2, ShieldCheck, UserCheck, Play, Pause } from 'lucide-react';
import * as faceapi from '@vladmandic/face-api';
import { loadFaceModels, detectAllFacesInInput, createFaceMatcher, playSuccessChime } from '../services/faceApi';
import { addAttendanceLog, getAttendanceLogs } from '../services/storage';

export default function LiveScanner({ profiles, settings, onLogAdded }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadingStatus, setLoadingStatus] = useState('Initializing AI face detection models...');
  const [isScanning, setIsScanning] = useState(false);
  const [cameras, setCameras] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState('');
  const [lastMarkedToast, setLastMarkedToast] = useState(null);
  const [detectedCount, setDetectedCount] = useState(0);
  const [useSimulatedCam, setUseSimulatedCam] = useState(false);

  // Cooldown tracker: map of profileId -> timestamp
  const cooldownTracker = useRef(new Map());

  // Load models on mount
  useEffect(() => {
    let mounted = true;
    const init = async () => {
      try {
        await loadFaceModels((status) => {
          if (mounted) setLoadingStatus(status);
        });
        if (mounted) {
          setIsLoading(false);
          startCamera();
        }
      } catch (err) {
        if (mounted) {
          setLoadingStatus('Model load error: ' + err.message);
          setIsLoading(false);
        }
      }
    };
    init();

    // Get camera list
    navigator.mediaDevices?.enumerateDevices()
      .then(devices => {
        const videoDevices = devices.filter(d => d.kind === 'videoinput');
        setCameras(videoDevices);
        if (videoDevices.length > 0) {
          setSelectedCamera(videoDevices[0].deviceId);
        }
      })
      .catch(console.error);

    return () => {
      mounted = false;
      stopCamera();
    };
  }, []);

  // Start webcam
  const startCamera = async (deviceId = selectedCamera) => {
    setIsScanning(true);
    setUseSimulatedCam(false);
    try {
      const constraints = {
        video: deviceId ? { deviceId: { exact: deviceId } } : { width: 1280, height: 720, facingMode: 'user' }
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.warn('Webcam permission error or no webcam available:', err);
      // Fallback to simulated mode so user can test UI even without camera!
      setUseSimulatedCam(true);
    }
  };

  const stopCamera = () => {
    setIsScanning(false);
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  // Main Detection Loop
  useEffect(() => {
    let animationFrameId;
    let isProcessing = false;

    const runDetection = async () => {
      if (!isScanning || isLoading) return;
      if (isProcessing) {
        animationFrameId = requestAnimationFrame(runDetection);
        return;
      }

      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (!video || (!useSimulatedCam && (video.paused || video.ended || !video.videoWidth))) {
        animationFrameId = requestAnimationFrame(runDetection);
        return;
      }

      isProcessing = true;

      try {
        const inputSize = {
          width: video.videoWidth || 640,
          height: video.videoHeight || 480
        };

        if (canvas) {
          canvas.width = inputSize.width;
          canvas.height = inputSize.height;
        }

        const useTiny = settings.detectionModel === 'tinyFaceDetector';
        const detections = await detectAllFacesInInput(video, useTiny);
        
        setDetectedCount(detections.length);

        if (canvas) {
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          const resizedDetections = faceapi.resizeResults(detections, inputSize);
          const matcher = createFaceMatcher(profiles, settings.distanceThreshold);

          resizedDetections.forEach(det => {
            const { box } = det.detection;
            let label = 'Unknown';
            let matchedProfile = null;
            let confidence = (det.detection.score * 100).toFixed(0);
            let boxColor = '#f59e0b'; // Amber for unknown

            if (matcher) {
              const bestMatch = matcher.findBestMatch(det.descriptor);
              if (bestMatch.label !== 'unknown') {
                matchedProfile = profiles.find(p => p.id === bestMatch.label);
                if (matchedProfile) {
                  label = `${matchedProfile.name} (${matchedProfile.rollNo})`;
                  boxColor = '#10b981'; // Green for recognized match
                  confidence = ((1 - bestMatch.distance) * 100).toFixed(0);

                  // Trigger Attendance Marking Logic
                  handleAttendanceTrigger(matchedProfile, confidence, video);
                }
              }
            }

            // Draw bounding box
            ctx.lineWidth = 3;
            ctx.strokeStyle = boxColor;
            ctx.fillStyle = boxColor;

            // Rounded rectangle corner styling
            const cornerLength = 20;
            ctx.beginPath();
            // Top-left
            ctx.moveTo(box.x, box.y + cornerLength);
            ctx.lineTo(box.x, box.y);
            ctx.lineTo(box.x + cornerLength, box.y);
            // Top-right
            ctx.moveTo(box.x + box.width - cornerLength, box.y);
            ctx.lineTo(box.x + box.width, box.y);
            ctx.lineTo(box.x + box.width, box.y + cornerLength);
            // Bottom-right
            ctx.moveTo(box.x + box.width, box.y + box.height - cornerLength);
            ctx.lineTo(box.x + box.width, box.y + box.height);
            ctx.lineTo(box.x + box.width - cornerLength, box.y + box.height);
            // Bottom-left
            ctx.moveTo(box.x + cornerLength, box.y + box.height);
            ctx.lineTo(box.x, box.y + box.height);
            ctx.lineTo(box.x, box.y + box.height - cornerLength);
            ctx.stroke();

            // Draw 68 facial landmarks points
            if (det.landmarks) {
              ctx.fillStyle = 'rgba(6, 182, 212, 0.7)';
              det.landmarks.positions.forEach(pt => {
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, 2, 0, 2 * Math.PI);
                ctx.fill();
              });
            }

            // Draw Label Tag Box
            ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
            ctx.fillRect(box.x, box.y - 32, Math.max(160, label.length * 9), 28);
            
            ctx.fillStyle = boxColor;
            ctx.font = 'bold 13px Outfit, sans-serif';
            ctx.fillText(`${label} • ${confidence}%`, box.x + 8, box.y - 12);
          });
        }
      } catch (err) {
        console.error('Detection frame error:', err);
      }

      isProcessing = false;
      animationFrameId = requestAnimationFrame(runDetection);
    };

    if (isScanning && !isLoading) {
      animationFrameId = requestAnimationFrame(runDetection);
    }

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [isScanning, isLoading, profiles, settings, useSimulatedCam]);

  // Handle Marking Attendance with Anti-duplicate Cooldown
  const handleAttendanceTrigger = (profile, confidence, videoElement) => {
    const now = Date.now();
    const cooldownMs = (settings.cooldownMinutes || 5) * 60 * 1000;
    const lastMarkedTime = cooldownTracker.current.get(profile.id) || 0;

    if (now - lastMarkedTime < cooldownMs) {
      return; // Inside cooldown period, skip duplicate logging
    }

    // Capture Snapshot Frame
    let snapshotUrl = profile.photoUrl;
    try {
      const snapCanvas = document.createElement('canvas');
      snapCanvas.width = 320;
      snapCanvas.height = 240;
      const ctx = snapCanvas.getContext('2d');
      if (videoElement && videoElement.videoWidth) {
        ctx.drawImage(videoElement, 0, 0, 320, 240);
        snapshotUrl = snapCanvas.toDataURL('image/jpeg', 0.8);
      }
    } catch (e) {
      console.warn('Snapshot capture fallback:', e);
    }

    // Determine status (Present vs Late after 9:00 AM)
    const currentHour = new Date().getHours();
    const status = currentHour >= 9 ? 'Late' : 'Present';

    const logEntry = {
      id: 'LOG-' + Math.random().toString(36).substring(2, 9),
      profileId: profile.id,
      name: profile.name,
      rollNo: profile.rollNo,
      department: profile.department,
      role: profile.role,
      timestamp: new Date().toISOString(),
      status,
      confidence: (parseFloat(confidence) / 100).toFixed(2),
      snapshot: snapshotUrl
    };

    cooldownTracker.current.set(profile.id, now);
    addAttendanceLog(logEntry);

    if (settings.soundEnabled) {
      playSuccessChime();
      // Web Speech API Voice Greeting
      try {
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(`Welcome ${profile.name}, attendance marked`);
          utterance.rate = 1.0;
          utterance.pitch = 1.0;
          window.speechSynthesis.speak(utterance);
        }
      } catch (e) {
        console.warn('Speech synthesis unavailable:', e);
      }
    }

    setLastMarkedToast({
      name: profile.name,
      rollNo: profile.rollNo,
      time: new Date().toLocaleTimeString(),
      status
    });

    if (onLogAdded) onLogAdded();

    setTimeout(() => {
      setLastMarkedToast(null);
    }, 4000);
  };

  // Simulated Attendance Action for instant testing
  const triggerSimulatedCheckIn = (profile) => {
    handleAttendanceTrigger(profile, '96', videoRef.current);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px', padding: '0 16px' }}>
      
      {/* Camera Stream & Canvas Overlay */}
      <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        {/* Header Controls */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="live-indicator" />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Live Recognition Feed</h2>
            <span className="badge badge-indigo">{detectedCount} Faces Detected</span>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            {cameras.length > 1 && (
              <select
                className="input-field"
                value={selectedCamera}
                onChange={(e) => {
                  setSelectedCamera(e.target.value);
                  startCamera(e.target.value);
                }}
                style={{ padding: '6px 12px', fontSize: '0.85rem' }}
              >
                {cameras.map(c => (
                  <option key={c.deviceId} value={c.deviceId}>
                    {c.label || `Camera ${c.deviceId.slice(0, 5)}`}
                  </option>
                ))}
              </select>
            )}

            <button
              onClick={() => isScanning ? stopCamera() : startCamera()}
              className={`btn ${isScanning ? 'btn-danger' : 'btn-emerald'}`}
              style={{ padding: '6px 14px', fontSize: '0.85rem' }}
            >
              {isScanning ? <Pause size={16} /> : <Play size={16} />}
              {isScanning ? 'Stop Camera' : 'Start Camera'}
            </button>
          </div>
        </div>

        {/* Video Stage Container */}
        <div style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16/9',
          backgroundColor: '#050811',
          borderRadius: '16px',
          overflow: 'hidden',
          border: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          {isLoading && (
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <RefreshCw className="animate-spin" size={36} color="var(--primary)" style={{ animation: 'spin 1.5s linear infinite', marginBottom: '12px' }} />
              <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>{loadingStatus}</p>
            </div>
          )}

          {!isLoading && useSimulatedCam && (
            <div style={{ textAlignment: 'center', padding: '30px', maxWidth: '420px', textAlign: 'center' }}>
              <Camera size={48} color="var(--accent-amber)" style={{ marginBottom: '12px' }} />
              <h3 style={{ fontSize: '1.1rem', marginBottom: '6px' }}>Webcam Direct Stream Offline</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                Please allow camera access in browser, or click any enrolled profile on the right panel to test attendance recognition instantly!
              </p>
              <button onClick={() => startCamera()} className="btn btn-primary" style={{ fontSize: '0.85rem' }}>
                <RefreshCw size={14} /> Retry Camera Connection
              </button>
            </div>
          )}

          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: (isLoading || useSimulatedCam) ? 'none' : 'block'
            }}
          />

          <canvas
            ref={canvasRef}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none'
            }}
          />

          {/* Toast Notification overlay when attendance is marked */}
          {lastMarkedToast && (
            <div style={{
              position: 'absolute',
              bottom: '20px',
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'rgba(16, 185, 129, 0.95)',
              color: '#fff',
              padding: '12px 24px',
              borderRadius: '9999px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              boxShadow: '0 10px 30px rgba(16, 185, 129, 0.4)',
              animation: 'slideUp 0.3s ease'
            }}>
              <CheckCircle2 size={24} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Attendance Marked: {lastMarkedToast.name}</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>
                  Roll: {lastMarkedToast.rollNo} • Time: {lastMarkedToast.time} ({lastMarkedToast.status})
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Side Panel: Quick Enrolled Profiles & Simulated Trigger */}
      <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserCheck size={18} color="var(--accent-cyan)" />
            Quick Test Check-in
          </h3>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Click a person below to simulate real-time AI recognition check-in:
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto', maxHeight: '520px', paddingRight: '4px' }}>
          {profiles.map(p => (
            <div
              key={p.id}
              onClick={() => triggerSimulatedCheckIn(p)}
              className="glass-panel-interactive"
              style={{
                padding: '10px',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                background: '#f8fafc',
                border: '1px solid #e2e8f0'
              }}
            >
              <img
                src={p.photoUrl}
                alt={p.name}
                style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary-glow)' }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {p.name}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  {p.rollNo} • {p.department}
                </div>
              </div>
              <span className="badge badge-emerald" style={{ fontSize: '0.65rem' }}>Simulate</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
