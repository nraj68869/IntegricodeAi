import { useEffect, useState } from 'react';
import axios from 'axios';

function Dashboard() {
  const [violations, setViolations] = useState([]);
  const [stats, setStats] = useState({ total: 0, critical: 0, students: 0 });

  const fetchData = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/violations');
      setViolations(res.data);
      
      // Calculate Stats for the UI
      const uniqueStudents = new Set(res.data.map(v => v.studentId)).size;
      const criticalCount = res.data.filter(v => 
        v.type.includes('PERSISTENT') || v.type.includes('FINAL')
      ).length;

      setStats({ total: res.data.length, critical: criticalCount, students: uniqueStudents });
    } catch (err) {
      console.error("Dashboard fetch error");
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0f172a', color: '#f8fafc', padding: '40px', fontFamily: 'Inter, sans-serif' }}>
      
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '28px', letterSpacing: '-1px' }}>Proctor <span style={{ color: '#6366f1' }}>Control Center</span></h1>
          <p style={{ color: '#64748b', margin: '5px 0' }}>Real-time monitoring and integrity analytics</p>
        </div>
        <button onClick={fetchData} style={{ backgroundColor: '#1e293b', border: '1px solid #334155', color: '#fff', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }}>
          🔄 Refresh Data
        </button>
      </div>

      {/* STATS ROW */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '40px' }}>
        {[
          { label: 'Total Violations', value: stats.total, color: '#6366f1' },
          { label: 'Critical Offenses', value: stats.critical, color: '#f43f5e' },
          { label: 'Active Students', value: stats.students, color: '#22c55e' }
        ].map((stat, i) => (
          <div key={i} style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '16px', border: '1px solid #334155' }}>
            <div style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>{stat.label}</div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: stat.color }}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* VIOLATION LOG TABLE */}
      <div style={{ backgroundColor: '#1e293b', borderRadius: '20px', border: '1px solid #334155', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}>
        <div style={{ padding: '20px 25px', backgroundColor: '#111827', borderBottom: '1px solid #334155', fontWeight: 'bold' }}>
          Live Integrity Stream
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ color: '#64748b', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                <th style={{ padding: '20px 25px' }}>Student Identity</th>
                <th style={{ padding: '20px 25px' }}>Violation Event</th>
                <th style={{ padding: '20px 25px' }}>Timestamp</th>
                <th style={{ padding: '20px 25px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {violations.map((v) => {
                const isCritical = v.type.includes('PERSISTENT') || v.type.includes('FINAL');
                return (
                  <tr key={v._id} style={{ borderBottom: '1px solid #334155', transition: 'background 0.2s' }}>
                    <td style={{ padding: '20px 25px', fontWeight: '600' }}>{v.studentId}</td>
                    <td style={{ padding: '20px 25px' }}>
                      <code style={{ color: isCritical ? '#f43f5e' : '#fbbf24', fontSize: '13px' }}>{v.type}</code>
                    </td>
                    <td style={{ padding: '20px 25px', color: '#94a3b8', fontSize: '14px' }}>
                      {new Date(v.timestamp).toLocaleTimeString()}
                    </td>
                    <td style={{ padding: '20px 25px' }}>
                      <div style={{ 
                        display: 'inline-block', 
                        padding: '4px 12px', 
                        borderRadius: '20px', 
                        fontSize: '11px', 
                        fontWeight: 'bold',
                        backgroundColor: isCritical ? 'rgba(244, 63, 94, 0.1)' : 'rgba(251, 191, 36, 0.1)',
                        color: isCritical ? '#f43f5e' : '#fbbf24',
                        border: `1px solid ${isCritical ? '#f43f5e' : '#fbbf24'}`
                      }}>
                        {isCritical ? 'ACTION REQUIRED' : 'FLAGGED'}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;