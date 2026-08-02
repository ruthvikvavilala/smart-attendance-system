import React from 'react';
import { Settings, Sliders, Volume2, ShieldCheck, RefreshCw, X, Database } from 'lucide-react';

export default function SettingsModal({ settings, onSaveSettings, onClose, onResetDemoData }) {
  const [localSettings, setLocalSettings] = React.useState(settings);

  const handleSave = () => {
    onSaveSettings(localSettings);
    onClose();
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.8)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1100
    }}>
      <div className="glass-panel" style={{ width: '480px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Settings size={22} color="var(--primary)" />
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>System Configuration</h2>
          </div>
          <button onClick={onClose} className="btn btn-secondary" style={{ padding: '6px', borderRadius: '50%' }}>
            <X size={18} />
          </button>
        </div>

        {/* Settings Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Sensitivity Slider */}
          <div className="input-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
              <label className="input-label">Face Matching Sensitivity (Threshold)</label>
              <span style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>{localSettings.distanceThreshold}</span>
            </div>
            <input
              type="range"
              min="0.30"
              max="0.70"
              step="0.02"
              value={localSettings.distanceThreshold}
              onChange={(e) => setLocalSettings({ ...localSettings, distanceThreshold: parseFloat(e.target.value) })}
              style={{ width: '100%', accentColor: 'var(--primary)' }}
            />
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Lower = Strict matching (reduces false positives). Higher = Lenient matching.
            </span>
          </div>

          {/* Cooldown Window */}
          <div className="input-group">
            <label className="input-label">Anti-Duplicate Log Cooldown (Minutes)</label>
            <input
              type="number"
              min="1"
              max="60"
              className="input-field"
              value={localSettings.cooldownMinutes}
              onChange={(e) => setLocalSettings({ ...localSettings, cooldownMinutes: parseInt(e.target.value) || 5 })}
            />
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Time window before the same person can be logged again.
            </span>
          </div>

          {/* Model Selector */}
          <div className="input-group">
            <label className="input-label">AI Detection Neural Network</label>
            <select
              className="input-field"
              value={localSettings.detectionModel}
              onChange={(e) => setLocalSettings({ ...localSettings, detectionModel: e.target.value })}
            >
              <option value="tinyFaceDetector">Tiny Face Detector (High FPS / Fast Performance)</option>
              <option value="ssdMobilenetv1">SSD MobileNet V1 (High Precision Accuracy)</option>
            </select>
          </div>

          {/* Sound Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Volume2 size={18} color="var(--accent-emerald)" />
              <div>
                <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>Audio Confirmation Chime</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Play sound on successful attendance recognition</div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={localSettings.soundEnabled}
              onChange={(e) => setLocalSettings({ ...localSettings, soundEnabled: e.target.checked })}
              style={{ width: '18px', height: '18px', accentColor: 'var(--accent-emerald)' }}
            />
          </div>

          {/* Data Reset Action */}
          <div style={{ borderTop: '1px solid var(--glass-border)', pt: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>Reset Sample Demo Data</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Re-populate initial sample profiles and attendance history</div>
            </div>
            <button
              onClick={() => {
                if (confirm('Reset profiles and logs to original demo state?')) {
                  onResetDemoData();
                  onClose();
                }
              }}
              className="btn btn-secondary"
              style={{ fontSize: '0.8rem' }}
            >
              <Database size={14} /> Reset Data
            </button>
          </div>

        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
          <button onClick={onClose} className="btn btn-secondary" style={{ flex: 1 }}>
            Cancel
          </button>
          <button onClick={handleSave} className="btn btn-primary" style={{ flex: 1 }}>
            Save Settings
          </button>
        </div>

      </div>
    </div>
  );
}
