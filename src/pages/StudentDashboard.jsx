import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis
} from 'recharts';

export default function StudentDashboard() {
  const { user } = useAuth();
  const location = useLocation();
  const path = location.pathname;

  let activeTab = 'overview';
  if (path.includes('/records')) activeTab = 'records';
  else if (path.includes('/alerts') || path.includes('/interventions')) activeTab = 'alerts';

  const [risk, setRisk] = useState(null);
  const [records, setRecords] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [interventions, setInterventions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get(`/student/my-risk?username=${user.username}`),
      API.get(`/student/my-records?username=${user.username}`),
      API.get(`/student/my-alerts?username=${user.username}`),
      API.get(`/student/my-interventions?username=${user.username}`),
    ]).then(([riskRes, recRes, alertRes, intRes]) => {
      setRisk(riskRes.data);
      setRecords(recRes.data);
      setAlerts(alertRes.data);
      setInterventions(intRes.data);
    }).finally(() => setLoading(false));
  }, []);

  const markRead = async (alertId) => {
    await API.put(`/student/alerts/${alertId}/read`);
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, read: true } : a));
  };

  const radarData = risk ? [
    { subject: 'Attendance', value: risk.avgAttendance },
    { subject: 'Marks', value: risk.avgInternalMarks },
    { subject: 'Assignments', value: risk.avgAssignmentCompletion },
    { subject: 'Overall Safety', value: 100 - risk.riskScore },
  ] : [];

  const lineData = records.map((r, i) => ({ name: r.subject || `Record ${i+1}`, attendance: r.attendancePercentage, marks: r.internalMarks }));

  if (loading) return <div className="spinner" />;

  const unreadCount = alerts.filter(a => !a.read).length;

  return (
    <div className="slide-up">
      <div className="topbar">
        <div>
          <div className="page-title">My Academic Overview</div>
          <div className="page-subtitle">Hello, {user?.username} 👋 — Track your performance and risk status</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {unreadCount > 0 && <div className="tag" style={{ background: 'rgba(255,77,109,0.15)', color: 'var(--danger)', border: '1px solid rgba(255,77,109,0.3)' }}>🔔 {unreadCount}</div>}
          <div className="avatar">{user?.username?.slice(0,2).toUpperCase()}</div>
        </div>
      </div>

      {/* Risk Status Banner */}
      {risk && (
        <div className="card mb-4" style={{
          background: risk.riskCategory === 'HIGH'
            ? 'linear-gradient(135deg, rgba(255,77,109,0.1), rgba(18,20,31,0.9))'
            : risk.riskCategory === 'MEDIUM'
            ? 'linear-gradient(135deg, rgba(255,209,102,0.08), rgba(18,20,31,0.9))'
            : 'linear-gradient(135deg, rgba(6,214,160,0.08), rgba(18,20,31,0.9))',
          border: `1px solid ${risk.riskCategory === 'HIGH' ? 'rgba(255,77,109,0.3)' : risk.riskCategory === 'MEDIUM' ? 'rgba(255,209,102,0.25)' : 'rgba(6,214,160,0.2)'}`
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>Your Risk Status</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ fontSize: '2.5rem', fontWeight: 800, color: risk.riskCategory === 'HIGH' ? 'var(--danger)' : risk.riskCategory === 'MEDIUM' ? 'var(--warning-dark)' : 'var(--success)' }}>
                  {risk.riskScore}
                </span>
                <span className={`risk-badge ${risk.riskCategory}`} style={{ fontSize: '0.9rem', padding: '0.4rem 1rem' }}>{risk.riskCategory} RISK</span>
                {risk.dropoutRisk && <span className="risk-badge HIGH pulse" style={{ fontSize: '0.8rem' }}>⚠️ Dropout Risk</span>}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1.5rem', textAlign: 'center' }}>
              <div><div style={{ fontWeight: 700, fontSize: '1.4rem' }}>{risk.avgAttendance}%</div><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Attendance</div></div>
              <div><div style={{ fontWeight: 700, fontSize: '1.4rem' }}>{risk.avgInternalMarks}</div><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Avg Marks</div></div>
              <div><div style={{ fontWeight: 700, fontSize: '1.4rem' }}>{risk.avgAssignmentCompletion}%</div><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Assignments</div></div>
            </div>
          </div>
          {risk.recommendations && (
            <div style={{ marginTop: '1rem', padding: '0.75rem 1rem', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              💡 {risk.recommendations}
            </div>
          )}
        </div>
      )}

      {/* ─── OVERVIEW TAB ─── */}
      {activeTab === 'overview' && (
        <>
          {/* Charts */}
      <div className="grid-2 mb-4">
        <div className="card chart-card">
          <div className="chart-title">Performance Radar</div>
          <div className="chart-subtitle">Your academic profile overview</div>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="var(--border-light)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <Radar dataKey="value" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="card chart-card">
          <div className="chart-title">Subject-wise Performance</div>
          <div className="chart-subtitle">Attendance & marks per subject</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={lineData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }} />
              <Line type="monotone" dataKey="attendance" stroke="var(--primary)" strokeWidth={2} dot={{ fill: 'var(--primary)' }} name="Attendance %" />
              <Line type="monotone" dataKey="marks" stroke="var(--accent)" strokeWidth={2} dot={{ fill: 'var(--accent)' }} name="Marks" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      </>
      )}

      {/* ─── ALERTS & INTERVENTIONS TAB ─── */}
      {activeTab === 'alerts' && (
      <div className="grid-2">
        <div className="card">
          <div className="section-title mb-3">🔔 My Alerts</div>
          {alerts.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem', fontSize: '0.875rem' }}>🎉 No alerts – you're doing great!</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {alerts.map(a => (
                <div key={a.id} style={{
                  padding: '0.75rem 1rem',
                  background: a.read ? 'var(--bg-input)' : 'rgba(255,77,109,0.07)',
                  border: `1px solid ${a.read ? 'var(--border-light)' : 'rgba(255,77,109,0.2)'}`,
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem'
                }}>
                  <div>
                    <div style={{ fontSize: '0.845rem', color: a.read ? 'var(--text-muted)' : 'var(--text-primary)' }}>{a.message}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{new Date(a.createdAt).toLocaleString()}</div>
                  </div>
                  {!a.read && (
                    <button className="btn btn-sm btn-ghost" onClick={() => markRead(a.id)}>Mark Read</button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="section-title mb-3">🤝 My Interventions</div>
          {interventions.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem', fontSize: '0.875rem' }}>No interventions assigned yet.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {interventions.map(i => (
                <div key={i.id} style={{ padding: '0.875rem 1rem', background: 'var(--bg-surface)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                    <span className="tag purple">{i.type?.replace('_', ' ')}</span>
                    <span className={`tag ${i.status === 'COMPLETED' ? 'teal' : ''}`}>{i.status}</span>
                  </div>
                  <div style={{ fontSize: '0.845rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>{i.description}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                    Assigned by {i.assignedBy?.username} · {new Date(i.assignedAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      )}

      {/* ─── ACADEMIC RECORDS TAB ─── */}
      {activeTab === 'records' && (
      <div className="card mt-4">
        <div className="section-title mb-3">📋 My Academic Records (Marks & Attendance)</div>
        {records.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem', fontSize: '0.875rem' }}>No academic records available yet.</div>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sem</th>
                  <th>Subject</th>
                  <th>Attendance</th>
                  <th>Internal Marks</th>
                  <th>Prev Sem Marks</th>
                  <th>Assignments Sub (%)</th>
                  <th>Logged Date</th>
                </tr>
              </thead>
              <tbody>
                {records.map(r => (
                  <tr key={r.id}>
                    <td><span className="tag">Sem {r.semester}</span></td>
                    <td style={{ fontWeight: 600 }}>{r.subject || 'N/A'}</td>
                    <td>
                      <div className="progress-bar-wrap mb-1" style={{ width: '80%' }}>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${r.attendancePercentage}%`, background: r.attendancePercentage < 75 ? 'var(--danger)' : 'var(--success)' }} />
                        </div>
                      </div>
                      <span style={{ fontSize: '0.75rem' }}>{r.attendancePercentage}%</span>
                    </td>
                    <td>{r.internalMarks}</td>
                    <td>{r.previousSemesterMarks}</td>
                    <td>{r.assignmentSubmissionPercentage}%</td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(r.createdAt || Date.now()).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      )}

    </div>
  );
}
