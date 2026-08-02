import React, { useState } from 'react';
import { BookOpen, Plus, Play, Pause, Calendar, Clock, Users, CheckCircle2, Sun, Coffee, Layers, Laptop, Cpu, Zap } from 'lucide-react';

export default function ClassSessions({ sessions, activeSessionId, onSetActiveSession, onCreateSession }) {
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [selectedBranch, setSelectedBranch] = useState('ALL');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newSession, setNewSession] = useState({
    title: 'CS-101 Data Structures',
    instructor: 'Dr. Robert Chen',
    department: 'Computer Science',
    room: 'Lab 304',
    startTime: '09:00',
    endTime: '10:30'
  });

  const daysOfWeek = [
    { id: 'Monday', label: 'Mon' },
    { id: 'Tuesday', label: 'Tue' },
    { id: 'Wednesday', label: 'Wed' },
    { id: 'Thursday', label: 'Thu' },
    { id: 'Friday', label: 'Fri' },
    { id: 'Saturday', label: 'Sat (Holiday)', isHoliday: true },
    { id: 'Sunday', label: 'Sun (Holiday)', isHoliday: true }
  ];

  const branches = [
    { id: 'ALL', label: 'All Branches / Departments', icon: Layers },
    { id: 'Computer Science', label: 'Computer Science (CSE)', icon: Laptop, color: '#4f46e5' },
    { id: 'Artificial Intelligence', label: 'AI & Data Science (AI/DS)', icon: Cpu, color: '#0891b2' },
    { id: 'Electrical Eng', label: 'Electrical Engineering (EEE)', icon: Zap, color: '#d97706' },
  ];

  const handleCreate = (e) => {
    e.preventDefault();
    const created = {
      id: 'SESS-' + Math.floor(1000 + Math.random() * 9000),
      ...newSession,
      status: 'Active',
      createdAt: new Date().toISOString()
    };
    onCreateSession(created);
    onSetActiveSession(created.id);
    setShowCreateModal(false);
  };

  const isWeekendHoliday = selectedDay === 'Saturday' || selectedDay === 'Sunday';

  // Filter sessions by branch
  const filteredSessions = sessions.filter(s => {
    if (selectedBranch === 'ALL') return true;
    if (s.isBreak || s.status === 'Break') return true; // Always show break
    return s.department === selectedBranch;
  });

  // Group by branch
  const branchGroups = {};
  filteredSessions.forEach(s => {
    const key = (s.isBreak || s.status === 'Break') ? 'Campus Recess Break' : s.department;
    if (!branchGroups[key]) branchGroups[key] = [];
    branchGroups[key].push(s);
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '0 16px' }}>
      
      {/* Header */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BookOpen size={22} color="var(--primary)" />
            Branch-Wise Class Schedule & Timetable
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Arranged cleanly by Academic Branch / Department (CSE, AI, EEE) with 9:00 AM - 4:00 PM Timetable.
          </p>
        </div>

        <button onClick={() => setShowCreateModal(true)} className="btn btn-primary">
          <Plus size={16} /> Schedule New Class
        </button>
      </div>

      {/* Day & Branch Selector Container */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        
        {/* Day Selector Tabs */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', width: '100px' }}>Select Day:</span>
          {daysOfWeek.map(d => {
            const isActive = selectedDay === d.id;
            return (
              <button
                key={d.id}
                onClick={() => setSelectedDay(d.id)}
                className={`btn ${isActive ? 'btn-primary' : 'btn-secondary'}`}
                style={{
                  padding: '6px 14px',
                  fontSize: '0.82rem',
                  borderRadius: '10px',
                  background: isActive ? undefined : d.isHoliday ? '#fff1f2' : undefined,
                  borderColor: d.isHoliday && !isActive ? '#fecdd3' : undefined,
                  color: d.isHoliday && !isActive ? '#e11d48' : undefined
                }}
              >
                {d.isHoliday && <Coffee size={14} />}
                {d.label}
              </button>
            );
          })}
        </div>

        {/* Branch Selector Tabs */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', width: '100px' }}>Filter Branch:</span>
          {branches.map(b => {
            const Icon = b.icon;
            const isActive = selectedBranch === b.id;
            return (
              <button
                key={b.id}
                onClick={() => setSelectedBranch(b.id)}
                className={`btn ${isActive ? 'btn-primary' : 'btn-secondary'}`}
                style={{
                  padding: '6px 14px',
                  fontSize: '0.82rem',
                  borderRadius: '10px',
                  background: isActive ? undefined : 'transparent'
                }}
              >
                <Icon size={14} color={isActive ? '#fff' : b.color || 'var(--text-muted)'} />
                {b.label}
              </button>
            );
          })}
        </div>

      </div>

      {/* Weekend Holiday Banner */}
      {isWeekendHoliday ? (
        <div className="glass-panel" style={{ padding: '40px 24px', textAlign: 'center', background: 'linear-gradient(135deg, #fff1f2 0%, #fffbeb 100%)', border: '2px solid #fecdd3' }}>
          <Sun size={48} color="#e11d48" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#9f1239', marginBottom: '6px' }}>
            🏖️ OFFICIAL WEEKEND HOLIDAY ({selectedDay.toUpperCase()})
          </h3>
          <p style={{ fontSize: '0.9rem', color: '#be123c', maxWidth: '520px', margin: '0 auto' }}>
            No lectures or classes scheduled for {selectedDay}. Campus is closed for the weekend. Face recognition scanner is set to holiday standby mode.
          </p>
        </div>
      ) : (
        <>
          {/* Active Session Tag Indicator */}
          {activeSessionId && (
            <div style={{ background: 'linear-gradient(135deg, #e0e7ff 0%, #fae8ff 100%)', border: '2px solid #a5b4fc', padding: '16px 20px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div className="live-indicator" />
                <div>
                  <span className="badge badge-indigo">Currently Tagging Attendance To</span>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#3730a3', marginTop: '2px' }}>
                    {sessions.find(s => s.id === activeSessionId)?.title || 'General Session'}
                  </h3>
                </div>
              </div>
              <button onClick={() => onSetActiveSession(null)} className="btn btn-secondary" style={{ background: '#fff', fontSize: '0.8rem' }}>
                Detach Session
              </button>
            </div>
          )}

          {/* Grouped Branch Sections */}
          {Object.keys(branchGroups).map(branchName => (
            <div key={branchName} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              
              {/* Branch Section Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '8px' }}>
                <div style={{ width: '4px', height: '20px', borderRadius: '4px', background: branchName.includes('Computer') ? '#4f46e5' : branchName.includes('Artificial') ? '#0891b2' : branchName.includes('Electrical') ? '#d97706' : '#10b981' }} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                  {branchName} Section
                </h3>
                <span className="badge badge-indigo" style={{ fontSize: '0.7rem' }}>
                  {branchGroups[branchName].length} Session(s)
                </span>
              </div>

              {/* Sessions Grid for this Branch */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                {branchGroups[branchName].map(s => {
                  const isActive = s.id === activeSessionId;
                  const isBreak = s.isBreak || s.status === 'Break';
                  return (
                    <div
                      key={s.id}
                      className="glass-panel"
                      style={{
                        padding: '20px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '14px',
                        border: isActive ? '2px solid var(--primary)' : isBreak ? '2px dashed #f59e0b' : '1px solid #e2e8f0',
                        background: isActive ? '#f5f3ff' : isBreak ? '#fffbeb' : '#ffffff'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <span className={`badge ${isBreak ? 'badge-amber' : 'badge-indigo'}`} style={{ fontSize: '0.68rem' }}>
                            {isBreak ? 'Recess / Break' : s.department}
                          </span>
                          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: '4px', color: isBreak ? '#92400e' : '#0f172a' }}>{s.title}</h3>
                        </div>
                        {isActive && <span className="badge badge-emerald"><CheckCircle2 size={12} /> Active</span>}
                        {isBreak && <span className="badge badge-amber">12:30 - 13:30</span>}
                      </div>

                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Users size={14} color={isBreak ? 'var(--accent-amber)' : 'var(--primary)'} /> {s.instructor}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Clock size={14} color="var(--accent-cyan)" /> Time: {s.startTime} - {s.endTime} ({s.room})
                        </div>
                      </div>

                      {!isBreak ? (
                        <button
                          onClick={() => onSetActiveSession(isActive ? null : s.id)}
                          className={`btn ${isActive ? 'btn-secondary' : 'btn-primary'}`}
                          style={{ fontSize: '0.85rem', width: '100%', marginTop: 'auto' }}
                        >
                          {isActive ? <Pause size={14} /> : <Play size={14} />}
                          {isActive ? 'Pause Session Tagging' : 'Start Live Scanner For This Class'}
                        </button>
                      ) : (
                        <div style={{ textAlign: 'center', fontSize: '0.78rem', color: '#b45309', fontWeight: 600, padding: '8px', background: '#fef3c7', borderRadius: '8px', marginTop: 'auto' }}>
                          ☕ Scanner Paused During Lunch Recess Break
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

            </div>
          ))}
        </>
      )}

      {/* Create Modal */}
      {showCreateModal && (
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
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>Schedule New Class Session</h3>
            
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="input-group">
                <label className="input-label">Course Title</label>
                <input
                  type="text"
                  className="input-field"
                  value={newSession.title}
                  onChange={e => setNewSession({ ...newSession, title: e.target.value })}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label">Instructor Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={newSession.instructor}
                  onChange={e => setNewSession({ ...newSession, instructor: e.target.value })}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label">Branch / Department</label>
                <select
                  className="input-field"
                  value={newSession.department}
                  onChange={e => setNewSession({ ...newSession, department: e.target.value })}
                >
                  <option value="Computer Science">Computer Science (CSE)</option>
                  <option value="Artificial Intelligence">AI & Data Science (AI/DS)</option>
                  <option value="Electrical Eng">Electrical Engineering (EEE)</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="input-group">
                  <label className="input-label">Start Time</label>
                  <input
                    type="time"
                    className="input-field"
                    value={newSession.startTime}
                    onChange={e => setNewSession({ ...newSession, startTime: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">End Time</label>
                  <input
                    type="time"
                    className="input-field"
                    value={newSession.endTime}
                    onChange={e => setNewSession({ ...newSession, endTime: e.target.value })}
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Room / Hall</label>
                <input
                  type="text"
                  className="input-field"
                  value={newSession.room}
                  onChange={e => setNewSession({ ...newSession, room: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Start Class
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
