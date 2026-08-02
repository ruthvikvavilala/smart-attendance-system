// Storage helper for Smart Attendance System (Profiles, Logs, Settings)

const PROFILES_KEY = 'smart_attendance_profiles_v1';
const LOGS_KEY = 'smart_attendance_logs_v1';
const SETTINGS_KEY = 'smart_attendance_settings_v1';

// Initial Demo Profiles
const DEMO_PROFILES = [
  {
    id: 'PROF-1001',
    name: 'Alex Rivera',
    rollNo: 'CS-2024-001',
    department: 'Computer Science',
    role: 'Student',
    email: 'alex.rivera@university.edu',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    createdAt: new Date().toISOString(),
    descriptors: [] // Will be generated or simulated
  },
  {
    id: 'PROF-1002',
    name: 'Sarah Smith',
    rollNo: 'EE-2024-042',
    department: 'Electrical Eng',
    role: 'Student',
    email: 'sarah.smith@university.edu',
    photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400',
    createdAt: new Date().toISOString(),
    descriptors: []
  },
  {
    id: 'PROF-1003',
    name: 'Dr. Robert Chen',
    rollNo: 'FAC-809',
    department: 'Computer Science',
    role: 'Faculty',
    email: 'robert.chen@university.edu',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    createdAt: new Date().toISOString(),
    descriptors: []
  },
  {
    id: 'PROF-1004',
    name: 'Priya Sharma',
    rollNo: 'AI-2024-015',
    department: 'Artificial Intelligence',
    role: 'Student',
    email: 'priya.sharma@university.edu',
    photoUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400',
    createdAt: new Date().toISOString(),
    descriptors: []
  }
];

// Initial Demo Logs
const generateDemoLogs = () => {
  const today = new Date();
  const logs = [];
  
  const sampleTimes = [
    { hour: 8, min: 45, status: 'Present' },
    { hour: 8, min: 52, status: 'Present' },
    { hour: 9, min: 14, status: 'Late' },
    { hour: 9, min: 28, status: 'Late' }
  ];

  DEMO_PROFILES.forEach((prof, idx) => {
    const logDate = new Date(today);
    logDate.setHours(sampleTimes[idx].hour, sampleTimes[idx].min, 0);

    logs.push({
      id: 'LOG-' + Math.random().toString(36).substring(2, 9),
      profileId: prof.id,
      name: prof.name,
      rollNo: prof.rollNo,
      department: prof.department,
      role: prof.role,
      timestamp: logDate.toISOString(),
      status: sampleTimes[idx].status,
      confidence: (0.91 + (idx * 0.02)).toFixed(2),
      snapshot: prof.photoUrl
    });
  });

  return logs;
};

// Default Settings
const DEFAULT_SETTINGS = {
  distanceThreshold: 0.50, // Euclidean distance threshold for matching
  cooldownMinutes: 5,     // Anti-duplicate log cooldown
  soundEnabled: true,
  detectionModel: 'tinyFaceDetector', // 'tinyFaceDetector' or 'ssdMobilenetv1'
  cameraDeviceId: '',
  theme: 'dark'
};

// Storage Helpers
export const getProfiles = () => {
  try {
    const stored = localStorage.getItem(PROFILES_KEY);
    if (!stored) {
      localStorage.setItem(PROFILES_KEY, JSON.stringify(DEMO_PROFILES));
      return DEMO_PROFILES;
    }
    return JSON.parse(stored);
  } catch (err) {
    console.error('Error reading profiles:', err);
    return DEMO_PROFILES;
  }
};

export const saveProfiles = (profiles) => {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch (err) {
    console.error('Error saving profiles:', err);
  }
};

export const addProfile = (newProfile) => {
  const profiles = getProfiles();
  const updated = [newProfile, ...profiles];
  saveProfiles(updated);
  return updated;
};

export const deleteProfile = (id) => {
  const profiles = getProfiles().filter(p => p.id !== id);
  saveProfiles(profiles);
  return profiles;
};

export const getAttendanceLogs = () => {
  try {
    const stored = localStorage.getItem(LOGS_KEY);
    if (!stored) {
      const initialLogs = generateDemoLogs();
      localStorage.setItem(LOGS_KEY, JSON.stringify(initialLogs));
      return initialLogs;
    }
    return JSON.parse(stored);
  } catch (err) {
    console.error('Error reading attendance logs:', err);
    return [];
  }
};

export const saveAttendanceLogs = (logs) => {
  try {
    localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
  } catch (err) {
    console.error('Error saving logs:', err);
  }
};

export const addAttendanceLog = (logEntry) => {
  const logs = getAttendanceLogs();
  const updated = [logEntry, ...logs];
  saveAttendanceLogs(updated);
  return updated;
};

export const clearAttendanceLogs = () => {
  saveAttendanceLogs([]);
  return [];
};

export const getSettings = () => {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (!stored) {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
      return DEFAULT_SETTINGS;
    }
    return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
  } catch (err) {
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (newSettings) => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));
  } catch (err) {
    console.error('Error saving settings:', err);
  }
};

export const exportLogsToCSV = (logs) => {
  if (!logs || logs.length === 0) return;
  const headers = ['Log ID', 'Name', 'Roll/ID', 'Department', 'Role', 'Date & Time', 'Status', 'Confidence'];
  const rows = logs.map(l => [
    l.id,
    `"${l.name}"`,
    `"${l.rollNo}"`,
    `"${l.department}"`,
    `"${l.role}"`,
    `"${new Date(l.timestamp).toLocaleString()}"`,
    l.status,
    `${(l.confidence * 100).toFixed(1)}%`
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' 
    + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Attendance_Report_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
