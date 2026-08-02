import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import LiveScanner from './components/LiveScanner';
import ClassSessions from './components/ClassSessions';
import Enrollment from './components/Enrollment';
import AttendanceLogs from './components/AttendanceLogs';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import AttendanceRules from './components/AttendanceRules';
import LeaveRequests from './components/LeaveRequests';
import SettingsModal from './components/SettingsModal';
import StudentProfileModal from './components/StudentProfileModal';
import PrintableReportModal from './components/PrintableReportModal';
import QRCodePassModal from './components/QRCodePassModal';
import BatchImportModal from './components/BatchImportModal';
import CertificateModal from './components/CertificateModal';

import {
  getProfiles,
  addProfile,
  deleteProfile,
  getAttendanceLogs,
  saveAttendanceLogs,
  clearAttendanceLogs,
  getSettings,
  saveSettings,
  saveProfiles
} from './services/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState('scanner');
  const [profiles, setProfiles] = useState([]);
  const [logs, setLogs] = useState([]);
  const [settings, setSettingsState] = useState(getSettings());
  
  // Modals state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [qrPassStudent, setQrPassStudent] = useState(null);
  const [certificateStudent, setCertificateStudent] = useState(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [isBatchImportOpen, setIsBatchImportOpen] = useState(false);

  // Class sessions timetable (9:00 AM to 4:00 PM with 12:30 PM - 1:30 PM Lunch Break)
  const [sessions, setSessions] = useState([
    // --- ARTIFICIAL INTELLIGENCE & DATA SCIENCE (AI/DS) 9-4 TIMETABLE ---
    {
      id: 'SESS-AI-101',
      title: 'AI-101 Introduction to Artificial Intelligence & Python',
      instructor: 'Priya Sharma',
      department: 'Artificial Intelligence',
      room: 'AI Lab 1',
      startTime: '09:00',
      endTime: '10:15',
      status: 'Completed'
    },
    {
      id: 'SESS-AI-102',
      title: 'AI-302 Neural Networks & Deep Learning',
      instructor: 'Priya Sharma',
      department: 'Artificial Intelligence',
      room: 'Auditorium A',
      startTime: '10:15',
      endTime: '11:30',
      status: 'Active'
    },
    {
      id: 'SESS-AI-103',
      title: 'DS-204 Machine Learning & Big Data Mining',
      instructor: 'Priya Sharma',
      department: 'Artificial Intelligence',
      room: 'AI Lab 2',
      startTime: '11:30',
      endTime: '12:30',
      status: 'Scheduled'
    },
    {
      id: 'SESS-LUNCH',
      title: '🍱 Lunch & Campus Recess Break',
      instructor: 'Campus Dining Center',
      department: 'All Departments',
      room: 'Main Dining Hall',
      startTime: '12:30',
      endTime: '13:30',
      isBreak: true,
      status: 'Break'
    },
    {
      id: 'SESS-AI-104',
      title: 'AI-401 Natural Language Processing (NLP)',
      instructor: 'Priya Sharma',
      department: 'Artificial Intelligence',
      room: 'AI Lab 1',
      startTime: '13:30',
      endTime: '14:45',
      status: 'Scheduled'
    },
    {
      id: 'SESS-AI-105',
      title: 'AI-405 Autonomous Systems & Computer Vision',
      instructor: 'Priya Sharma',
      department: 'Artificial Intelligence',
      room: 'Robotics Lab',
      startTime: '14:45',
      endTime: '16:00',
      status: 'Scheduled'
    },

    // --- COMPUTER SCIENCE (CSE) 9-4 TIMETABLE ---
    {
      id: 'SESS-CS-101',
      title: 'CS-101 Data Structures & Algorithms',
      instructor: 'Dr. Robert Chen',
      department: 'Computer Science',
      room: 'Lab 304',
      startTime: '09:00',
      endTime: '10:15',
      status: 'Scheduled'
    },
    {
      id: 'SESS-CS-104',
      title: 'SE-401 Software Engineering Architecture',
      instructor: 'Sarah Smith',
      department: 'Computer Science',
      room: 'Lab 102',
      startTime: '13:30',
      endTime: '14:45',
      status: 'Scheduled'
    },
    {
      id: 'SESS-CS-105',
      title: 'CS-405 Cyber Security & Cryptography',
      instructor: 'Dr. Robert Chen',
      department: 'Computer Science',
      room: 'Auditorium B',
      startTime: '14:45',
      endTime: '16:00',
      status: 'Scheduled'
    }
  ]);
  const [activeSessionId, setActiveSessionId] = useState('SESS-AI-102');

  // Initialize data on mount
  useEffect(() => {
    setProfiles(getProfiles());
    setLogs(getAttendanceLogs());
  }, []);

  const handleAddProfile = (newProfile) => {
    const updated = addProfile(newProfile);
    setProfiles(updated);
  };

  const handleImportProfiles = (newProfilesList) => {
    const combined = [...newProfilesList, ...profiles];
    saveProfiles(combined);
    setProfiles(combined);
  };

  const handleDeleteProfile = (id) => {
    const updated = deleteProfile(id);
    setProfiles(updated);
  };

  const handleUpdateLogs = (updatedLogs) => {
    saveAttendanceLogs(updatedLogs);
    setLogs(updatedLogs);
  };

  const handleClearLogs = () => {
    const cleared = clearAttendanceLogs();
    setLogs(cleared);
  };

  const handleSaveSettings = (newSettings) => {
    saveSettings(newSettings);
    setSettingsState(newSettings);
  };

  const handleResetDemoData = () => {
    localStorage.clear();
    setProfiles(getProfiles());
    setLogs(getAttendanceLogs());
    setSettingsState(getSettings());
    alert('System demo data has been refreshed!');
  };

  const handleCreateSession = (newSess) => {
    setSessions([newSess, ...sessions]);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', paddingBottom: '40px' }}>
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        profileCount={profiles.length}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main View Area */}
      <main style={{ flex: 1, marginTop: '8px' }}>
        {activeTab === 'scanner' && (
          <LiveScanner
            profiles={profiles}
            settings={settings}
            onLogAdded={() => setLogs(getAttendanceLogs())}
          />
        )}

        {activeTab === 'sessions' && (
          <ClassSessions
            sessions={sessions}
            activeSessionId={activeSessionId}
            onSetActiveSession={setActiveSessionId}
            onCreateSession={handleCreateSession}
          />
        )}

        {activeTab === 'enrollment' && (
          <Enrollment
            profiles={profiles}
            onAddProfile={handleAddProfile}
            onDeleteProfile={handleDeleteProfile}
            onOpenBatchImport={() => setIsBatchImportOpen(true)}
            onOpenQRPass={(std) => setQrPassStudent(std)}
          />
        )}

        {activeTab === 'logs' && (
          <AttendanceLogs
            logs={logs}
            profiles={profiles}
            onUpdateLogs={handleUpdateLogs}
            onClearLogs={handleClearLogs}
            onOpenPrintableReport={() => setIsPrintModalOpen(true)}
            onSelectStudent={(std) => setSelectedStudent(std)}
            onOpenCertificate={(std) => setCertificateStudent(std)}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsDashboard
            profiles={profiles}
            logs={logs}
          />
        )}

        {activeTab === 'rules' && (
          <AttendanceRules
            profiles={profiles}
            logs={logs}
          />
        )}

        {activeTab === 'leaves' && (
          <LeaveRequests
            profiles={profiles}
            logs={logs}
            onUpdateLogs={handleUpdateLogs}
          />
        )}
      </main>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <SettingsModal
          settings={settings}
          onSaveSettings={handleSaveSettings}
          onClose={() => setIsSettingsOpen(false)}
          onResetDemoData={handleResetDemoData}
        />
      )}

      {/* Student Profile Passport Modal */}
      {selectedStudent && (
        <StudentProfileModal
          student={selectedStudent}
          logs={logs}
          onClose={() => setSelectedStudent(null)}
        />
      )}

      {/* Official Printable Register Modal */}
      {isPrintModalOpen && (
        <PrintableReportModal
          logs={logs}
          profiles={profiles}
          onClose={() => setIsPrintModalOpen(false)}
        />
      )}

      {/* Digital QR ID Pass Modal */}
      {qrPassStudent && (
        <QRCodePassModal
          student={qrPassStudent}
          onClose={() => setQrPassStudent(null)}
        />
      )}

      {/* Batch CSV Profile Importer Modal */}
      {isBatchImportOpen && (
        <BatchImportModal
          onImportProfiles={handleImportProfiles}
          onClose={() => setIsBatchImportOpen(false)}
        />
      )}

      {/* Certificate Modal */}
      {certificateStudent && (
        <CertificateModal
          student={certificateStudent}
          onClose={() => setCertificateStudent(null)}
        />
      )}

      {/* Footer */}
      <footer style={{ textAlign: 'center', padding: '24px', fontSize: '0.78rem', color: 'var(--text-dark)' }}>
        Smart Attendance System using AI Face Recognition
      </footer>

    </div>
  );
}
