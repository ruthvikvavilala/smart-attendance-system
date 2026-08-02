import React, { useState, useRef, useEffect } from 'react';
import { UserPlus, Camera, Upload, Trash2, CheckCircle, AlertTriangle, RefreshCw, UserCheck, QrCode, FileSpreadsheet } from 'lucide-react';
import { getFaceDescriptor } from '../services/faceApi';

export default function Enrollment({ profiles, onAddProfile, onDeleteProfile, onOpenBatchImport, onOpenQRPass }) {
  const [formData, setFormData] = useState({
    name: '',
    rollNo: '',
    department: 'Computer Science',
    role: 'Student',
    email: ''
  });

  const [capturedImage, setCapturedImage] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [descriptorStatus, setDescriptorStatus] = useState(null); // { success: boolean, msg: string, descriptor: array }

  const videoRef = useRef(null);
  const fileInputRef = useRef(null);

  // Departments list
  const departments = [
    'Computer Science',
    'Artificial Intelligence',
    'Electrical Eng',
    'Mechanical Eng',
    'Civil Eng',
    'Business & Mgmt'
  ];

  // Start enrollment webcam
  const startCamera = async () => {
    setIsCapturing(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      alert('Camera access failed: ' + err.message);
      setIsCapturing(false);
    }
  };

  const stopCamera = () => {
    setIsCapturing(false);
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  // Capture Snapshot from Camera
  const takeSnapshot = () => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);

    setCapturedImage(dataUrl);
    stopCamera();
    processFaceFeatureExtraction(dataUrl);
  };

  // Handle Image File Upload
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const dataUrl = evt.target.result;
      setCapturedImage(dataUrl);
      processFaceFeatureExtraction(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  // Run face-api feature extraction on captured image
  const processFaceFeatureExtraction = async (imageUrl) => {
    setIsProcessing(true);
    setDescriptorStatus(null);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageUrl;

    img.onload = async () => {
      try {
        const result = await getFaceDescriptor(img);
        if (result && result.descriptor) {
          setDescriptorStatus({
            success: true,
            msg: 'Face detected cleanly! 128-d AI descriptor calculated.',
            descriptor: result.descriptor
          });
        } else {
          setDescriptorStatus({
            success: false,
            msg: 'No clear face detected in photo. Please ensure face is well-lit and facing camera.',
            descriptor: []
          });
        }
      } catch (err) {
        setDescriptorStatus({
          success: false,
          msg: 'Face detection error: ' + err.message,
          descriptor: []
        });
      } finally {
        setIsProcessing(false);
      }
    };
  };

  // Submit Profile Registration
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.rollNo) {
      alert('Please fill in Student Name and Roll Number.');
      return;
    }

    if (!capturedImage) {
      alert('Please capture or upload a face photo.');
      return;
    }

    const newProfile = {
      id: 'PROF-' + Math.floor(1000 + Math.random() * 9000),
      name: formData.name,
      rollNo: formData.rollNo,
      department: formData.department,
      role: formData.role,
      email: formData.email || `${formData.name.toLowerCase().replace(/\s+/g, '.')}@university.edu`,
      photoUrl: capturedImage,
      descriptors: descriptorStatus?.descriptor ? [descriptorStatus.descriptor] : [],
      createdAt: new Date().toISOString()
    };

    onAddProfile(newProfile);

    // Reset Form
    setFormData({
      name: '',
      rollNo: '',
      department: 'Computer Science',
      role: 'Student',
      email: ''
    });
    setCapturedImage(null);
    setDescriptorStatus(null);
    alert(`Success! Profile for ${newProfile.name} has been enrolled into system.`);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '420px 1fr', gap: '20px', padding: '0 16px' }}>
      
      {/* Enrollment Registration Form Studio */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserPlus size={20} color="var(--primary)" />
            Face Enrollment Studio
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Register new students or staff by capturing their facial biometric profile.
          </p>
        </div>

        {/* Photo Capture / Upload Area */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{
            position: 'relative',
            width: '100%',
            height: '240px',
            borderRadius: '14px',
            backgroundColor: '#050811',
            border: '2px dashed var(--glass-border)',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {isCapturing && (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            )}

            {!isCapturing && capturedImage && (
              <img
                src={capturedImage}
                alt="Captured Face"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            )}

            {!isCapturing && !capturedImage && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                <Camera size={36} color="var(--text-dark)" style={{ marginBottom: '8px' }} />
                <p style={{ fontSize: '0.85rem' }}>No face photo captured yet</p>
              </div>
            )}

            {isProcessing && (
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(11, 15, 25, 0.85)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: '8px'
              }}>
                <RefreshCw size={28} className="animate-spin" color="var(--accent-cyan)" style={{ animation: 'spin 1s linear infinite' }} />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>Extracting 128-d Face Features...</span>
              </div>
            )}
          </div>

          {/* Action buttons for capture */}
          <div style={{ display: 'flex', gap: '10px' }}>
            {isCapturing ? (
              <button type="button" onClick={takeSnapshot} className="btn btn-emerald" style={{ flex: 1 }}>
                <Camera size={16} /> Snap Photo
              </button>
            ) : (
              <button type="button" onClick={startCamera} className="btn btn-primary" style={{ flex: 1 }}>
                <Camera size={16} /> Open Camera
              </button>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn btn-secondary"
            >
              <Upload size={16} /> Upload Image
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleFileUpload}
            />
          </div>

          {/* AI Feature status badge */}
          {descriptorStatus && (
            <div className={`badge ${descriptorStatus.success ? 'badge-emerald' : 'badge-amber'}`} style={{ padding: '8px 12px', borderRadius: '8px', fontSize: '0.78rem' }}>
              {descriptorStatus.success ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
              {descriptorStatus.msg}
            </div>
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="input-group">
            <label className="input-label">Full Name *</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. John Doe"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="input-group">
              <label className="input-label">Roll No / Student ID *</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. CS-2024-089"
                value={formData.rollNo}
                onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                required
              />
            </div>

            <div className="input-group">
              <label className="input-label">Role</label>
              <select
                className="input-field"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              >
                <option value="Student">Student</option>
                <option value="Faculty">Faculty</option>
                <option value="Staff">Staff</option>
              </select>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Department</label>
            <select
              className="input-field"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
            >
              {departments.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '8px' }}>
            <UserCheck size={18} /> Register Profile
          </button>
        </form>

      </div>

      {/* Profiles Directory Table */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Enrolled Profiles Directory</h2>
            <span className="badge badge-indigo" style={{ marginTop: '2px' }}>{profiles.length} Active Profiles</span>
          </div>

          <button onClick={onOpenBatchImport} className="btn btn-secondary" style={{ fontSize: '0.82rem' }}>
            <FileSpreadsheet size={16} /> Batch Import CSV
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                <th style={{ padding: '12px' }}>Photo</th>
                <th style={{ padding: '12px' }}>Name & Roll</th>
                <th style={{ padding: '12px' }}>Department</th>
                <th style={{ padding: '12px' }}>Role</th>
                <th style={{ padding: '12px' }}>AI Vector</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '0.9rem' }}>
                  <td style={{ padding: '12px' }}>
                    <img
                      src={p.photoUrl}
                      alt={p.name}
                      style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                  </td>
                  <td style={{ padding: '12px' }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{p.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.rollNo}</div>
                  </td>
                  <td style={{ padding: '12px', color: 'var(--text-muted)' }}>{p.department}</td>
                  <td style={{ padding: '12px' }}>
                    <span className={`badge ${p.role === 'Student' ? 'badge-indigo' : 'badge-emerald'}`}>
                      {p.role}
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>
                    {p.descriptors && p.descriptors.length > 0 ? (
                      <span className="badge badge-emerald">Ready (128d)</span>
                    ) : (
                      <span className="badge badge-amber">Standard</span>
                    )}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                      <button
                        onClick={() => onOpenQRPass && onOpenQRPass(p)}
                        className="btn btn-secondary"
                        style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                        title="View Digital QR ID Pass"
                      >
                        <QrCode size={14} /> Pass
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete profile for ${p.name}?`)) {
                            onDeleteProfile(p.id);
                          }
                        }}
                        className="btn btn-secondary"
                        style={{ padding: '6px 10px', color: 'var(--accent-rose)' }}
                        title="Delete Profile"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
