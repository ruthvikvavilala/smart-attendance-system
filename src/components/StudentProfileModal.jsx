import React from 'react';
import { User, Award, CheckCircle, Clock, Calendar, Mail, Shield, X, FileText } from 'lucide-react';

export default function StudentProfileModal({ student, logs, onClose }) {
  if (!student) return null;

  const studentLogs = logs.filter(l => l.profileId === student.id || l.rollNo === student.rollNo);
  const presentCount = studentLogs.filter(l => l.status === 'Present').length;
  const lateCount = studentLogs.filter(l => l.status === 'Late').length;
  const totalCount = studentLogs.length;

  const punctualityScore = totalCount > 0 
    ? ((presentCount / totalCount) * 100).toFixed(0) 
    : 100;

  const handleSendNotification = () => {
    alert(`Attendance Summary notification sent to ${student.email || student.name}`);
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.7)',
      backdropFilter: 'blur(6px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1200
    }}>
      <div className="glass-panel" style={{ width: '520px', maxWidth: '90vw', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', maxHeight: '90vh', overflowY: 'auto' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <img
              src={student.photoUrl}
              alt={student.name}
              style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--primary)' }}
            />
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{student.name}</h2>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {student.rollNo} • {student.department}
              </div>
              <span className="badge badge-emerald" style={{ marginTop: '4px' }}>
                <Shield size={10} /> Face Vector Enrolled
              </span>
            </div>
          </div>

          <button onClick={onClose} className="btn btn-secondary" style={{ padding: '6px', borderRadius: '50%' }}>
            <X size={18} />
          </button>
        </div>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', background: '#f8fafc', padding: '14px', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Check-ins</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--primary)' }}>{totalCount}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Punctuality</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--accent-emerald)' }}>{punctualityScore}%</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Late Count</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--accent-amber)' }}>{lateCount}</div>
          </div>
        </div>

        {/* Attendance Timeline */}
        <div>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '10px' }}>Recent Check-in History</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
            {studentLogs.length === 0 ? (
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center', padding: '16px' }}>
                No attendance logs recorded yet for this student.
              </div>
            ) : (
              studentLogs.map(l => (
                <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Calendar size={14} color="var(--primary)" />
                    <span>{new Date(l.timestamp).toLocaleString()}</span>
                  </div>
                  <span className={`badge ${l.status === 'Present' ? 'badge-emerald' : 'badge-amber'}`}>
                    {l.status} ({l.confidence ? (l.confidence * 100).toFixed(0) : '96'}%)
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={handleSendNotification} className="btn btn-secondary" style={{ flex: 1, fontSize: '0.85rem' }}>
            <Mail size={16} /> Send Email Alert
          </button>
          <button onClick={onClose} className="btn btn-primary" style={{ flex: 1, fontSize: '0.85rem' }}>
            Close Passport
          </button>
        </div>

      </div>
    </div>
  );
}
