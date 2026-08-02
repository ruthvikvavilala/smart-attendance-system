import React from 'react';
import { QrCode, Download, ShieldCheck, User, X, Printer } from 'lucide-react';

export default function QRCodePassModal({ student, onClose }) {
  if (!student) return null;

  // Generate SVG QR code representation
  const qrData = JSON.stringify({ id: student.id, name: student.name, rollNo: student.rollNo });
  
  const handlePrintPass = () => {
    window.print();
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
      zIndex: 1400,
      padding: '20px'
    }}>
      <div className="glass-panel" style={{ width: '420px', padding: '24px', textAlign: 'center', background: '#ffffff', color: '#0f172a' }}>
        
        {/* Top bar */}
        <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span className="badge badge-indigo">Digital ID Pass</span>
          <button onClick={onClose} className="btn btn-secondary" style={{ padding: '6px' }}>
            <X size={16} />
          </button>
        </div>

        {/* Pass Card Document */}
        <div id="qr-pass-card" style={{ border: '2px solid #6366f1', borderRadius: '16px', padding: '20px', background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)', boxShadow: '0 10px 25px rgba(99, 102, 241, 0.15)' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '12px' }}>
            <ShieldCheck size={24} color="#4f46e5" />
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#312e81', letterSpacing: '0.05em' }}>
              OFFICIAL SMART ID PASS
            </h3>
          </div>

          <img
            src={student.photoUrl}
            alt={student.name}
            style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #6366f1', margin: '0 auto 12px' }}
          />

          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>{student.name}</h2>
          <div style={{ fontSize: '0.85rem', color: '#475569', fontWeight: 600 }}>{student.rollNo}</div>
          <div style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: '16px' }}>{student.department} • {student.role}</div>

          {/* QR Code graphic */}
          <div style={{ background: '#ffffff', padding: '12px', borderRadius: '12px', display: 'inline-block', border: '1px solid #cbd5e1', marginBottom: '12px' }}>
            <QrCode size={120} color="#0f172a" />
          </div>

          <div style={{ fontSize: '0.7rem', color: '#64748b', fontFamily: 'monospace' }}>
            ID: {student.id} • Biometric Enrolled
          </div>
        </div>

        {/* Action Buttons */}
        <div className="no-print" style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          <button onClick={handlePrintPass} className="btn btn-primary" style={{ flex: 1, fontSize: '0.85rem' }}>
            <Printer size={16} /> Print Pass Card
          </button>
          <button onClick={onClose} className="btn btn-secondary" style={{ flex: 1, fontSize: '0.85rem' }}>
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
