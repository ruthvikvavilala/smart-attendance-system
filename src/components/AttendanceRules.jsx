import React, { useState } from 'react';
import { ShieldAlert, CheckCircle2, AlertTriangle, Scale, Save, Users } from 'lucide-react';

export default function AttendanceRules({ profiles, logs }) {
  const [minThreshold, setMinThreshold] = useState(75);
  const [latePenaltyRatio, setLatePenaltyRatio] = useState(3); // 3 lates = 1 absence
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Compute student compliance
  const complianceData = profiles.map(p => {
    const studentLogs = logs.filter(l => l.profileId === p.id || l.rollNo === p.rollNo);
    const present = studentLogs.filter(l => l.status === 'Present').length;
    const late = studentLogs.filter(l => l.status === 'Late').length;
    const total = studentLogs.length;

    const rate = total > 0 ? ((present / total) * 100).toFixed(0) : 100;
    const isEligible = rate >= minThreshold;

    return {
      ...p,
      total,
      present,
      late,
      rate,
      isEligible
    };
  });

  const ineligibleCount = complianceData.filter(c => !c.isEligible).length;

  const handleSavePolicy = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '0 16px' }}>
      
      {/* Policy Configuration Panel */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Scale size={22} color="var(--primary)" />
            Attendance Policy & Exam Eligibility Rules
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Define minimum attendance percentage requirements and automated penalty rules.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          
          <div className="input-group" style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #cbd5e1' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <label className="input-label">Minimum Attendance Requirement</label>
              <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{minThreshold}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="90"
              step="5"
              value={minThreshold}
              onChange={e => setMinThreshold(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary)' }}
            />
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Students below {minThreshold}% attendance will be flagged ineligible for term exams.
            </span>
          </div>

          <div className="input-group" style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #cbd5e1' }}>
            <label className="input-label">Late Arrivals Penalty Conversion</label>
            <select
              className="input-field"
              value={latePenaltyRatio}
              onChange={e => setLatePenaltyRatio(parseInt(e.target.value))}
            >
              <option value="2">2 Late Check-ins = 1 Absence</option>
              <option value="3">3 Late Check-ins = 1 Absence</option>
              <option value="5">5 Late Check-ins = 1 Absence</option>
              <option value="0">Disabled (Lates counted separately)</option>
            </select>
          </div>

        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {savedSuccess ? (
            <span className="badge badge-emerald"><CheckCircle2 size={14} /> Policy Rules Updated!</span>
          ) : <div />}

          <button onClick={handleSavePolicy} className="btn btn-primary" style={{ fontSize: '0.85rem' }}>
            <Save size={16} /> Save Attendance Policy
          </button>
        </div>
      </div>

      {/* Compliance Overview Table */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Student Exam Eligibility Compliance</h3>
          {ineligibleCount > 0 && (
            <span className="badge badge-rose"><AlertTriangle size={12} /> {ineligibleCount} Students Below {minThreshold}% Rule</span>
          )}
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                <th style={{ padding: '12px' }}>Student</th>
                <th style={{ padding: '12px' }}>Department</th>
                <th style={{ padding: '12px' }}>Check-ins</th>
                <th style={{ padding: '12px' }}>Attendance Rate</th>
                <th style={{ padding: '12px' }}>Exam Status</th>
              </tr>
            </thead>
            <tbody>
              {complianceData.map(c => (
                <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9', fontSize: '0.9rem' }}>
                  <td style={{ padding: '12px' }}>
                    <div style={{ fontWeight: 600 }}>{c.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.rollNo}</div>
                  </td>
                  <td style={{ padding: '12px', color: 'var(--text-muted)' }}>{c.department}</td>
                  <td style={{ padding: '12px' }}>{c.present} Present / {c.total} Total</td>
                  <td style={{ padding: '12px', fontWeight: 700 }}>{c.rate}%</td>
                  <td style={{ padding: '12px' }}>
                    <span className={`badge ${c.isEligible ? 'badge-emerald' : 'badge-rose'}`}>
                      {c.isEligible ? 'Eligible' : 'Warning: Low Attendance'}
                    </span>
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
