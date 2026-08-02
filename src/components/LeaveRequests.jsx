import React, { useState } from 'react';
import { FileText, Plus, CheckCircle2, XCircle, Clock, Calendar, User, Check, X } from 'lucide-react';

export default function LeaveRequests({ profiles, logs, onUpdateLogs }) {
  const [requests, setRequests] = useState([
    {
      id: 'LEAVE-101',
      studentName: 'Alex Rivera',
      rollNo: 'CS-2024-001',
      department: 'Computer Science',
      reasonType: 'Medical Leave',
      description: 'Severe fever and doctor recommended 2 days rest.',
      startDate: '2026-08-02',
      endDate: '2026-08-04',
      status: 'Pending',
      submittedAt: new Date().toISOString()
    },
    {
      id: 'LEAVE-102',
      studentName: 'Sarah Smith',
      rollNo: 'EE-2024-042',
      department: 'Electrical Eng',
      reasonType: 'Official Duty',
      description: 'Representing university in National Robotics Hackathon.',
      startDate: '2026-08-01',
      endDate: '2026-08-03',
      status: 'Approved',
      submittedAt: new Date(Date.now() - 86400000).toISOString()
    }
  ]);

  const [showApplyModal, setShowApplyModal] = useState(false);
  const [newRequest, setNewRequest] = useState({
    rollNo: 'CS-2024-001',
    reasonType: 'Medical Leave',
    description: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  const handleApply = (e) => {
    e.preventDefault();
    const prof = profiles.find(p => p.rollNo === newRequest.rollNo) || profiles[0];
    const created = {
      id: 'LEAVE-' + Math.floor(1000 + Math.random() * 9000),
      studentName: prof ? prof.name : 'Student',
      rollNo: newRequest.rollNo,
      department: prof ? prof.department : 'Computer Science',
      reasonType: newRequest.reasonType,
      description: newRequest.description,
      startDate: newRequest.startDate,
      endDate: newRequest.endDate,
      status: 'Pending',
      submittedAt: new Date().toISOString()
    };

    setRequests([created, ...requests]);
    setShowApplyModal(false);
  };

  const handleStatusChange = (id, newStatus) => {
    const updated = requests.map(r => r.id === id ? { ...r, status: newStatus } : r);
    setRequests(updated);

    // If approved, automatically add excused log entry!
    const target = requests.find(r => r.id === id);
    if (target && newStatus === 'Approved') {
      const excusedLog = {
        id: 'LOG-EXC-' + Math.random().toString(36).substring(2, 7),
        profileId: target.rollNo,
        name: target.studentName,
        rollNo: target.rollNo,
        department: target.department,
        role: 'Student',
        timestamp: new Date().toISOString(),
        status: 'Excused Leave',
        confidence: '1.00',
        snapshot: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'
      };
      onUpdateLogs([excusedLog, ...logs]);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '0 16px' }}>
      
      {/* Header */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileText size={22} color="var(--primary)" />
            Absence Leave & Medical Excusal Portal
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Review student absence applications and automatically credit approved leave status.
          </p>
        </div>

        <button onClick={() => setShowApplyModal(true)} className="btn btn-primary">
          <Plus size={16} /> Submit Leave Request
        </button>
      </div>

      {/* Requests List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {requests.map(req => (
          <div
            key={req.id}
            className="glass-panel"
            style={{
              padding: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              borderLeft: req.status === 'Approved' ? '6px solid var(--accent-emerald)' : req.status === 'Rejected' ? '6px solid var(--accent-rose)' : '6px solid var(--accent-amber)'
            }}
          >
            <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
              <div style={{ padding: '12px', borderRadius: '12px', background: '#f1f5f9', color: 'var(--primary)' }}>
                <User size={24} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{req.studentName}</h3>
                  <span className="badge badge-indigo" style={{ fontSize: '0.68rem' }}>{req.rollNo}</span>
                  <span className={`badge ${req.status === 'Approved' ? 'badge-emerald' : req.status === 'Rejected' ? 'badge-rose' : 'badge-amber'}`}>
                    {req.status}
                  </span>
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  <strong>{req.reasonType}</strong> • {req.startDate} to {req.endDate}
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-dark)', marginTop: '4px' }}>
                  "{req.description}"
                </p>
              </div>
            </div>

            {req.status === 'Pending' && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => handleStatusChange(req.id, 'Approved')}
                  className="btn btn-emerald"
                  style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                >
                  <Check size={14} /> Approve Leave
                </button>
                <button
                  onClick={() => handleStatusChange(req.id, 'Rejected')}
                  className="btn btn-danger"
                  style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                >
                  <X size={14} /> Reject
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal */}
      {showApplyModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1100
        }}>
          <div className="glass-panel" style={{ width: '420px', padding: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>Submit Absence Leave Request</h3>

            <form onSubmit={handleApply} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="input-group">
                <label className="input-label">Select Student</label>
                <select
                  className="input-field"
                  value={newRequest.rollNo}
                  onChange={e => setNewRequest({ ...newRequest, rollNo: e.target.value })}
                >
                  {profiles.map(p => (
                    <option key={p.id} value={p.rollNo}>{p.name} ({p.rollNo})</option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label className="input-label">Leave Category</label>
                <select
                  className="input-field"
                  value={newRequest.reasonType}
                  onChange={e => setNewRequest({ ...newRequest, reasonType: e.target.value })}
                >
                  <option value="Medical Leave">Medical Leave</option>
                  <option value="Official Duty">Official University Duty</option>
                  <option value="Personal Emergency">Personal Emergency</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="input-group">
                  <label className="input-label">From Date</label>
                  <input
                    type="date"
                    className="input-field"
                    value={newRequest.startDate}
                    onChange={e => setNewRequest({ ...newRequest, startDate: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">To Date</label>
                  <input
                    type="date"
                    className="input-field"
                    value={newRequest.endDate}
                    onChange={e => setNewRequest({ ...newRequest, endDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Reason / Notes</label>
                <textarea
                  className="input-field"
                  rows="3"
                  placeholder="Provide brief explanation..."
                  value={newRequest.description}
                  onChange={e => setNewRequest({ ...newRequest, description: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowApplyModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
