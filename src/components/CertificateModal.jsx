import React from 'react';
import { Award, Printer, ShieldCheck, X } from 'lucide-react';

export default function CertificateModal({ student, onClose }) {
  if (!student) return null;

  const handlePrintCertificate = () => {
    window.print();
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.75)',
      backdropFilter: 'blur(6px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1500,
      padding: '20px'
    }}>
      <div className="glass-panel" style={{ width: '700px', maxWidth: '100%', padding: '32px', background: '#ffffff', color: '#0f172a', maxHeight: '90vh', overflowY: 'auto' }}>
        
        {/* Controls */}
        <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
          <span className="badge badge-emerald">Perfect Attendance Award</span>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={handlePrintCertificate} className="btn btn-primary" style={{ fontSize: '0.85rem' }}>
              <Printer size={16} /> Print Certificate
            </button>
            <button onClick={onClose} className="btn btn-secondary" style={{ padding: '6px' }}>
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Certificate Sheet */}
        <div style={{
          border: '8px double #4f46e5',
          borderRadius: '16px',
          padding: '40px 30px',
          textAlign: 'center',
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          boxShadow: '0 20px 40px rgba(79, 70, 229, 0.1)',
          position: 'relative'
        }}>
          
          <div style={{ color: '#4f46e5', marginBottom: '12px' }}>
            <Award size={56} style={{ margin: '0 auto' }} />
          </div>

          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#1e1b4b', marginBottom: '4px' }}>
            CERTIFICATE OF EXCELLENCE
          </h1>
          <div style={{ fontSize: '0.9rem', color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '24px' }}>
            FOR HIGH PUNCTUALITY & OUTSTANDING ATTENDANCE
          </div>

          <p style={{ fontSize: '0.95rem', color: '#64748b' }}>This certificate is proudly awarded to</p>

          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', borderBottom: '2px solid #cbd5e1', display: 'inline-block', padding: '0 30px 4px', margin: '16px 0' }}>
            {student.name}
          </h2>

          <p style={{ fontSize: '0.9rem', color: '#475569', maxWidth: '480px', margin: '0 auto 30px', lineHeight: 1.6 }}>
            In recognition of maintaining exemplary biometric attendance compliance and punctuality in the <strong>{student.department}</strong> department ({student.rollNo}).
          </p>

          {/* Seals and Signatures */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '40px', paddingTop: '20px', borderTop: '1px solid #e2e8f0' }}>
            <div style={{ textAlign: 'center', width: '180px' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>{new Date().toLocaleDateString()}</div>
              <div style={{ borderTop: '1px solid #64748b', marginTop: '4px', paddingTop: '2px', fontSize: '0.75rem', color: '#64748b' }}>Date Issued</div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#059669' }}>
              <ShieldCheck size={28} />
              <div style={{ textAlign: 'left', fontSize: '0.75rem', fontWeight: 700 }}>
                VERIFIED BIOMETRIC<br />ATTENDANCE SEAL
              </div>
            </div>

            <div style={{ textAlign: 'center', width: '180px' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>Director of Academics</div>
              <div style={{ borderTop: '1px solid #64748b', marginTop: '4px', paddingTop: '2px', fontSize: '0.75rem', color: '#64748b' }}>Authorized Signature</div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
