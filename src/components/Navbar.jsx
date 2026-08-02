import React, { useState, useEffect } from 'react';
import { Camera, UserPlus, FileSpreadsheet, BarChart3, Settings, ShieldCheck, Clock, BookOpen, Scale, FileText } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, profileCount, onOpenSettings }) {
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setDateStr(now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { id: 'scanner', label: 'Live Scanner', icon: Camera },
    { id: 'sessions', label: 'Class Sessions', icon: BookOpen },
    { id: 'enrollment', label: 'Face Enrollment', icon: UserPlus },
    { id: 'logs', label: 'Attendance Logs', icon: FileSpreadsheet },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'rules', label: 'Policy Rules', icon: Scale },
    { id: 'leaves', label: 'Leave Portal', icon: FileText },
  ];

  return (
    <header className="glass-panel" style={{ margin: '16px', padding: '16px 24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      
      {/* Top Header Row with Centered Title */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', width: '100%' }}>
        
        {/* Left Status Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div className="live-indicator" />
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            {profileCount} Profiles Active
          </span>
        </div>

        {/* CENTERED BRAND TITLE */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(79, 70, 229, 0.3)'
          }}>
            <ShieldCheck size={24} color="#fff" />
          </div>
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)', margin: 0, letterSpacing: '-0.02em' }}>
              <span style={{ color: 'var(--primary)' }}>Face</span> Recognition
            </h1>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: 0, letterSpacing: '0.05em', textTransform: 'uppercase', fontWeight: 600 }}>
              Smart AI Biometric Attendance System
            </p>
          </div>
        </div>

        {/* Right Live Clock & Settings */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', background: '#f1f5f9', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <Clock size={16} color="var(--accent-cyan)" />
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, fontFamily: 'monospace', color: 'var(--text-main)' }}>
                {timeStr}
              </div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-dark)' }}>
                {dateStr}
              </div>
            </div>
          </div>

          <button
            onClick={onOpenSettings}
            className="btn btn-secondary"
            style={{ padding: '8px 12px', borderRadius: '10px' }}
            title="System Settings"
          >
            <Settings size={18} />
          </button>
        </div>

      </div>

      {/* CENTERED NAVIGATION TABS */}
      <div style={{ display: 'flex', justifyContent: 'center', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
        <nav style={{ display: 'flex', gap: '8px', background: 'rgba(241, 245, 249, 0.9)', padding: '6px', borderRadius: '12px', border: '1px solid #cbd5e1', flexWrap: 'wrap', justifyContent: 'center' }}>
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`btn ${isActive ? 'btn-primary' : 'btn-secondary'}`}
                style={{
                  padding: '8px 16px',
                  fontSize: '0.85rem',
                  borderRadius: '8px',
                  border: 'none',
                  background: isActive ? undefined : 'transparent'
                }}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

    </header>
  );
}
