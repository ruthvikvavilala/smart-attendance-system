import React from 'react';
import { Users, CheckCircle, Clock, AlertTriangle, TrendingUp, Award, BarChart2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

export default function AnalyticsDashboard({ profiles, logs }) {
  const totalProfiles = profiles.length;
  
  // Calculate today's stats
  const todayStr = new Date().toISOString().split('T')[0];
  const todayLogs = logs.filter(l => l.timestamp.startsWith(todayStr));
  
  const presentTodayCount = todayLogs.filter(l => l.status === 'Present').length;
  const lateTodayCount = todayLogs.filter(l => l.status === 'Late').length;
  const totalAttendedToday = presentTodayCount + lateTodayCount;
  
  const attendanceRate = totalProfiles > 0 
    ? ((totalAttendedToday / totalProfiles) * 100).toFixed(1) 
    : 0;

  // Department Breakdown
  const deptMap = {};
  profiles.forEach(p => {
    if (!deptMap[p.department]) {
      deptMap[p.department] = { dept: p.department, enrolled: 0, present: 0 };
    }
    deptMap[p.department].enrolled += 1;
  });

  todayLogs.forEach(l => {
    if (deptMap[l.department]) {
      deptMap[l.department].present += 1;
    }
  });

  const deptChartData = Object.values(deptMap);

  // Hourly Distribution
  const hourlyCounts = Array(12).fill(0); // 8 AM to 7 PM
  logs.forEach(l => {
    const hour = new Date(l.timestamp).getHours();
    if (hour >= 8 && hour <= 19) {
      hourlyCounts[hour - 8] += 1;
    }
  });

  const hourlyChartData = [
    { time: '8 AM', count: hourlyCounts[0] },
    { time: '9 AM', count: hourlyCounts[1] },
    { time: '10 AM', count: hourlyCounts[2] },
    { time: '11 AM', count: hourlyCounts[3] },
    { time: '12 PM', count: hourlyCounts[4] },
    { time: '1 PM', count: hourlyCounts[5] },
    { time: '2 PM', count: hourlyCounts[6] },
    { time: '3 PM', count: hourlyCounts[7] },
    { time: '4 PM', count: hourlyCounts[8] },
    { time: '5 PM', count: hourlyCounts[9] },
  ];

  // Status Pie Data
  const pieData = [
    { name: 'Present On-Time', value: presentTodayCount || 1, color: '#10b981' },
    { name: 'Late Arrivals', value: lateTodayCount || 0, color: '#f59e0b' },
    { name: 'Absent / Unmarked', value: Math.max(0, totalProfiles - totalAttendedToday), color: '#6366f1' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '0 16px' }}>
      
      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)' }}>
            <Users size={26} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Enrolled</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)' }}>{totalProfiles}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent-emerald)' }}>
            <CheckCircle size={26} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Present Today</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)' }}>{presentTodayCount}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.15)', color: 'var(--accent-amber)' }}>
            <Clock size={26} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Late Check-ins</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)' }}>{lateTodayCount}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.15)', color: 'var(--accent-cyan)' }}>
            <TrendingUp size={26} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Attendance Rate</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)' }}>{attendanceRate}%</div>
          </div>
        </div>

      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
        
        {/* Hourly Trend Area Chart */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart2 size={18} color="var(--accent-cyan)" />
            Peak Hourly Check-in Distribution
          </h3>

          <div style={{ width: '100%', height: '260px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyChartData}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip contentStyle={{ background: '#121826', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution Pie Chart */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Today's Status Breakdown</h3>
          
          <div style={{ width: '100%', height: '220px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#121826', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
            {pieData.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: item.color }} />
                <span>{item.name}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Department Breakdown Bar Chart */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px' }}>
          Department-wise Attendance Comparison
        </h3>
        <div style={{ width: '100%', height: '240px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={deptChartData}>
              <XAxis dataKey="dept" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip contentStyle={{ background: '#121826', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
              <Bar dataKey="enrolled" name="Enrolled" fill="#475569" radius={[4, 4, 0, 0]} />
              <Bar dataKey="present" name="Present Today" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
