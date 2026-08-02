import React, { useState } from 'react';
import { FileSpreadsheet, Search, Download, Trash2, Calendar, Filter, Eye, CheckCircle, Clock, AlertCircle, Edit3, Printer, User } from 'lucide-react';
import { exportLogsToCSV } from '../services/storage';

export default function AttendanceLogs({ logs, profiles, onUpdateLogs, onClearLogs, onOpenPrintableReport, onSelectStudent, onOpenCertificate }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedSnapshot, setSelectedSnapshot] = useState(null);
  const [editingLog, setEditingLog] = useState(null);

  // Departments for filter
  const departments = ['ALL', 'Computer Science', 'Artificial Intelligence', 'Electrical Eng', 'Mechanical Eng', 'Civil Eng', 'Business & Mgmt'];

  // Filter logs based on inputs
  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          log.rollNo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept === 'ALL' || log.department === selectedDept;
    const matchesStatus = selectedStatus === 'ALL' || log.status === selectedStatus;
    return matchesSearch && matchesDept && matchesStatus;
  });

  // Handle Manual Status Edit
  const handleStatusChange = (logId, newStatus) => {
    const updated = logs.map(l => l.id === logId ? { ...l, status: newStatus } : l);
    onUpdateLogs(updated);
    setEditingLog(null);
  };

  return (
    <div className="glass-panel" style={{ padding: '24px', margin: '0 16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Header & Actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileSpreadsheet size={22} color="var(--accent-emerald)" />
            Real-Time Attendance Audit Logs
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Showing {filteredLogs.length} of {logs.length} total attendance records.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={onOpenPrintableReport}
            className="btn btn-secondary"
            style={{ fontSize: '0.85rem' }}
          >
            <Printer size={16} /> Official Register
          </button>

          <button
            onClick={() => exportLogsToCSV(filteredLogs)}
            className="btn btn-emerald"
            style={{ fontSize: '0.85rem' }}
          >
            <Download size={16} /> Export CSV
          </button>

          {logs.length > 0 && (
            <button
              onClick={() => {
                if (confirm('Clear all attendance logs?')) {
                  onClearLogs();
                }
              }}
              className="btn btn-secondary"
              style={{ fontSize: '0.85rem', color: 'var(--accent-rose)' }}
            >
              <Trash2 size={16} /> Clear Logs
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '12px', background: '#f8fafc', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
        
        {/* Search */}
        <div style={{ position: 'relative' }}>
          <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            className="input-field"
            placeholder="Search by student name or roll number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '38px', width: '100%' }}
          />
        </div>

        {/* Department Filter */}
        <select
          className="input-field"
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
        >
          {departments.map(d => (
            <option key={d} value={d}>Dept: {d}</option>
          ))}
        </select>

        {/* Status Filter */}
        <select
          className="input-field"
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
        >
          <option value="ALL">Status: All</option>
          <option value="Present">Present</option>
          <option value="Late">Late</option>
          <option value="Absent">Absent</option>
        </select>

      </div>

      {/* Logs Datatable */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
              <th style={{ padding: '12px' }}>Snapshot</th>
              <th style={{ padding: '12px' }}>Name & ID</th>
              <th style={{ padding: '12px' }}>Department</th>
              <th style={{ padding: '12px' }}>Date & Time</th>
              <th style={{ padding: '12px' }}>Status</th>
              <th style={{ padding: '12px' }}>AI Match</th>
              <th style={{ padding: '12px', textAlign: 'right' }}>Override</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  No attendance records found matching filters.
                </td>
              </tr>
            ) : (
              filteredLogs.map(log => {
                const dateObj = new Date(log.timestamp);
                const formattedDate = dateObj.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
                const formattedTime = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                return (
                  <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '0.9rem' }}>
                    <td style={{ padding: '12px' }}>
                      <div
                        onClick={() => setSelectedSnapshot(log)}
                        style={{ cursor: 'pointer', position: 'relative', width: '44px', height: '44px' }}
                        title="Click to view snapshot image"
                      >
                        <img
                          src={log.snapshot}
                          alt={log.name}
                          style={{ width: '100%', height: '100%', borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--glass-border)' }}
                        />
                        <Eye size={12} style={{ position: 'absolute', bottom: 2, right: 2, background: 'rgba(0,0,0,0.7)', borderRadius: '4px', padding: '1px', color: '#fff' }} />
                      </div>
                    </td>

                    <td style={{ padding: '12px' }}>
                      <div
                        onClick={() => {
                          const foundProf = profiles?.find(p => p.id === log.profileId || p.name === log.name);
                          if (foundProf && onSelectStudent) onSelectStudent(foundProf);
                        }}
                        style={{ fontWeight: 600, color: 'var(--primary)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        title="Click to view student passport"
                      >
                        {log.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{log.rollNo}</div>
                    </td>

                    <td style={{ padding: '12px', color: 'var(--text-muted)' }}>{log.department}</td>

                    <td style={{ padding: '12px' }}>
                      <div style={{ fontWeight: 500 }}>{formattedTime}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-dark)' }}>{formattedDate}</div>
                    </td>

                    <td style={{ padding: '12px' }}>
                      <span className={`badge ${log.status === 'Present' ? 'badge-emerald' : log.status === 'Late' ? 'badge-amber' : 'badge-rose'}`}>
                        {log.status}
                      </span>
                    </td>

                    <td style={{ padding: '12px' }}>
                      <span className="badge badge-indigo">
                        {log.confidence ? `${(log.confidence * 100).toFixed(0)}%` : '95%'}
                      </span>
                    </td>

                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => {
                            const foundProf = profiles?.find(p => p.id === log.profileId || p.name === log.name);
                            if (foundProf && onOpenCertificate) onOpenCertificate(foundProf);
                          }}
                          className="btn btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '0.78rem', color: 'var(--accent-emerald)' }}
                          title="Generate Award Certificate"
                        >
                          Certificate
                        </button>
                        <button
                          onClick={() => setEditingLog(log)}
                          className="btn btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                        >
                          <Edit3 size={14} /> Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Image Snapshot Viewer Modal */}
      {selectedSnapshot && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="glass-panel" style={{ width: '400px', padding: '24px', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>Camera Capture Frame</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              {selectedSnapshot.name} • {new Date(selectedSnapshot.timestamp).toLocaleString()}
            </p>
            <img
              src={selectedSnapshot.snapshot}
              alt="Face Snapshot"
              style={{ width: '100%', borderRadius: '12px', border: '2px solid var(--primary)', marginBottom: '20px' }}
            />
            <button onClick={() => setSelectedSnapshot(null)} className="btn btn-primary" style={{ width: '100%' }}>
              Close Preview
            </button>
          </div>
        </div>
      )}

      {/* Manual Status Override Modal */}
      {editingLog && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="glass-panel" style={{ width: '380px', padding: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>Edit Attendance Status</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
              Student: {editingLog.name} ({editingLog.rollNo})
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
              {['Present', 'Late', 'Absent'].map(st => (
                <button
                  key={st}
                  onClick={() => handleStatusChange(editingLog.id, st)}
                  className={`btn ${editingLog.status === st ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ justifyContent: 'flex-start', padding: '12px 16px' }}
                >
                  <CheckCircle size={16} /> Mark as {st}
                </button>
              ))}
            </div>

            <button onClick={() => setEditingLog(null)} className="btn btn-secondary" style={{ width: '100%' }}>
              Cancel
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
