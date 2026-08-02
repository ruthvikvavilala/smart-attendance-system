import React, { useState, useRef } from 'react';
import { Upload, Download, FileText, CheckCircle, AlertCircle, X } from 'lucide-react';

export default function BatchImportModal({ onImportProfiles, onClose }) {
  const [csvContent, setCsvContent] = useState('');
  const [parsedCount, setParsedCount] = useState(0);
  const fileInputRef = useRef(null);

  const sampleTemplate = `Name,RollNo,Department,Role,Email
David Miller,CS-2024-099,Computer Science,Student,david.miller@university.edu
Elena Rostova,AI-2024-102,Artificial Intelligence,Student,elena.rostova@university.edu
Prof. James Vance,EE-801,Electrical Eng,Faculty,james.vance@university.edu`;

  const handleDownloadTemplate = () => {
    const encodedUri = encodeURI('data:text/csv;charset=utf-8,' + sampleTemplate);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'Student_Import_Template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target.result;
      setCsvContent(text);
      parseCSV(text);
    };
    reader.readAsText(file);
  };

  const parseCSV = (text) => {
    const lines = text.split('\n').filter(l => l.trim().length > 0);
    if (lines.length <= 1) return;
    setParsedCount(lines.length - 1);
  };

  const handleImport = () => {
    if (!csvContent) return;
    const lines = csvContent.split('\n').filter(l => l.trim().length > 0);
    const newProfiles = [];

    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map(p => p.trim().replace(/^"|"$/g, ''));
      if (parts.length >= 2) {
        newProfiles.push({
          id: 'PROF-' + Math.floor(1000 + Math.random() * 9000),
          name: parts[0] || 'Unknown',
          rollNo: parts[1] || `REG-${i}`,
          department: parts[2] || 'Computer Science',
          role: parts[3] || 'Student',
          email: parts[4] || `${parts[0]?.toLowerCase().replace(/\s+/g, '.')}@university.edu`,
          photoUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=400',
          descriptors: [],
          createdAt: new Date().toISOString()
        });
      }
    }

    if (newProfiles.length > 0) {
      onImportProfiles(newProfiles);
      alert(`Success! Bulk imported ${newProfiles.length} profiles.`);
      onClose();
    }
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
      <div className="glass-panel" style={{ width: '480px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Batch CSV Profile Importer</h3>
          <button onClick={onClose} className="btn btn-secondary" style={{ padding: '6px' }}>
            <X size={16} />
          </button>
        </div>

        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Import dozens of student profiles instantly using a CSV spreadsheet file.
        </p>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={handleDownloadTemplate} className="btn btn-secondary" style={{ flex: 1, fontSize: '0.82rem' }}>
            <Download size={14} /> Sample CSV Template
          </button>

          <button onClick={() => fileInputRef.current?.click()} className="btn btn-primary" style={{ flex: 1, fontSize: '0.82rem' }}>
            <Upload size={14} /> Upload CSV File
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
        </div>

        {csvContent && (
          <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle size={14} /> Parsed {parsedCount} Student Profiles Ready
            </div>
            <pre style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '6px', maxHeight: '100px', overflowY: 'auto' }}>
              {csvContent.slice(0, 300)}...
            </pre>
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
          <button onClick={onClose} className="btn btn-secondary" style={{ flex: 1 }}>
            Cancel
          </button>
          <button onClick={handleImport} disabled={!csvContent} className="btn btn-emerald" style={{ flex: 1 }}>
            Import {parsedCount} Profiles
          </button>
        </div>

      </div>
    </div>
  );
}
