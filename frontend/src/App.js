import React, { useState, useEffect } from 'react';
import { login, getCompanies, getAlerts, getAlertStats, analyzeAll, updateAlertStatus } from './services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = { low: '#22c55e', medium: '#f59e0b', high: '#ef4444' };

function getRiskColor(score) {
  if (score >= 60) return '#ef4444';
  if (score >= 30) return '#f59e0b';
  return '#22c55e';
}

function getRiskLabel(score) {
  if (score >= 60) return 'HIGH';
  if (score >= 30) return 'MEDIUM';
  return 'LOW';
}

// ---- LOGIN PAGE ----
function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('admin@der.kz');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await login(email, password);
      localStorage.setItem('token', res.data.access_token);
      onLogin(res.data);
    } catch {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.loginBg}>
      <div style={styles.loginCard}>
        <div style={styles.loginLogo}>🛢️</div>
        <h1 style={styles.loginTitle}>Smart Oil Security</h1>
        <p style={styles.loginSub}>Department of Economic Investigations<br/>Mangystau Region</p>
        <form onSubmit={handleSubmit}>
          <input style={styles.input} type="email" placeholder="Email"
            value={email} onChange={e => setEmail(e.target.value)} required />
          <input style={styles.input} type="password" placeholder="Password"
            value={password} onChange={e => setPassword(e.target.value)} required />
          {error && <p style={styles.error}>{error}</p>}
          <button style={styles.btnPrimary} type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p style={{ color: '#94a3b8', fontSize: 12, marginTop: 16 }}>
          Demo: admin@der.kz / admin123
        </p>
      </div>
    </div>
  );
}

// ---- DASHBOARD ----
function Dashboard({ companies, alertStats, onAnalyze, analyzing }) {
  const highRisk = companies.filter(c => c.risk_score >= 60).length;
  const medRisk = companies.filter(c => c.risk_score >= 30 && c.risk_score < 60).length;
  const lowRisk = companies.filter(c => c.risk_score < 30).length;

  return (
    <div>
      <div style={styles.kpiRow}>
        {[
          { label: 'Total Companies', value: companies.length, color: '#3b82f6' },
          { label: 'High Risk', value: highRisk, color: '#ef4444' },
          { label: 'Medium Risk', value: medRisk, color: '#f59e0b' },
          { label: 'Low Risk', value: lowRisk, color: '#22c55e' },
          { label: 'Active Alerts', value: alertStats.new || 0, color: '#8b5cf6' },
        ].map(k => (
          <div key={k.label} style={{ ...styles.kpiCard, borderTop: `4px solid ${k.color}` }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: k.color }}>{k.value}</div>
            <div style={{ color: '#94a3b8', fontSize: 13 }}>{k.label}</div>
          </div>
        ))}
      </div>

      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h3 style={styles.cardTitle}>Risk Score by Company</h3>
          <button style={styles.btnPrimary} onClick={onAnalyze} disabled={analyzing}>
            {analyzing ? '⏳ Analyzing...' : '🔍 Run ML Analysis'}
          </button>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={companies} margin={{ top: 10, right: 20, left: 0, bottom: 60 }}>
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} angle={-25} textAnchor="end" />
            <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <Tooltip formatter={(v) => [`${v}%`, 'Risk Score']}
              contentStyle={{ background: '#1e293b', border: '1px solid #334155', color: '#f1f5f9' }} />
            <Bar dataKey="risk_score" radius={[4, 4, 0, 0]}>
              {companies.map((c, i) => <Cell key={i} fill={getRiskColor(c.risk_score)} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ---- COMPANIES TABLE ----
function CompaniesPage({ companies, onAnalyze }) {
  return (
    <div style={styles.card}>
      <div style={styles.cardHeader}>
        <h3 style={styles.cardTitle}>Oil Companies — Mangystau Region</h3>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={styles.table}>
          <thead>
            <tr>
              {['Company', 'BIN', 'Field', 'Production (t)', 'Reported (t)', 'Discrepancy', 'Risk Score', 'Status'].map(h => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {companies.map(c => {
              const diff = c.production_volume - c.reported_volume;
              const diffPct = c.production_volume > 0 ? (diff / c.production_volume * 100).toFixed(1) : 0;
              return (
                <tr key={c.id} style={styles.tr}>
                  <td style={styles.td}>{c.name}</td>
                  <td style={styles.td}>{c.bin}</td>
                  <td style={styles.td}>{c.field_name}</td>
                  <td style={styles.td}>{c.production_volume.toLocaleString()}</td>
                  <td style={styles.td}>{c.reported_volume.toLocaleString()}</td>
                  <td style={{ ...styles.td, color: diff > 0 ? '#ef4444' : '#22c55e' }}>
                    {diff > 0 ? '+' : ''}{diff.toLocaleString()} ({diffPct}%)
                  </td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, background: getRiskColor(c.risk_score) }}>
                      {c.risk_score.toFixed(1)}% {getRiskLabel(c.risk_score)}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, background: '#334155' }}>{c.status}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---- ALERTS PAGE ----
function AlertsPage({ alerts, onUpdateStatus }) {
  const [filter, setFilter] = useState('all');
  const filtered = filter === 'all' ? alerts : alerts.filter(a => a.status === filter);

  return (
    <div style={styles.card}>
      <div style={styles.cardHeader}>
        <h3 style={styles.cardTitle}>Alerts</h3>
        <div>
          {['all', 'new', 'in_progress', 'closed'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              style={{ ...styles.filterBtn, background: filter === f ? '#3b82f6' : '#334155' }}>
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>
      {filtered.length === 0 ? (
        <p style={{ color: '#94a3b8', textAlign: 'center', padding: 40 }}>No alerts found</p>
      ) : filtered.map(a => (
        <div key={a.id} style={styles.alertCard}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                <span style={{ ...styles.badge, background: getRiskColor(a.risk_score) }}>
                  Risk: {a.risk_score.toFixed(1)}%
                </span>
                <span style={{ ...styles.badge, background: '#334155' }}>{a.alert_type}</span>
                <span style={{ ...styles.badge, background: a.status === 'new' ? '#7c3aed' : a.status === 'in_progress' ? '#d97706' : '#16a34a' }}>
                  {a.status}
                </span>
              </div>
              <div style={{ color: '#f1f5f9', fontWeight: 600 }}>{a.company_name}</div>
              <div style={{ color: '#94a3b8', fontSize: 13, marginTop: 4 }}>{a.description}</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {a.status === 'new' && (
                <button style={{ ...styles.btnSmall, background: '#d97706' }}
                  onClick={() => onUpdateStatus(a.id, 'in_progress')}>Investigate</button>
              )}
              {a.status === 'in_progress' && (
                <button style={{ ...styles.btnSmall, background: '#16a34a' }}
                  onClick={() => onUpdateStatus(a.id, 'closed')}>Close</button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---- MAIN APP ----
export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('dashboard');
  const [companies, setCompanies] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [alertStats, setAlertStats] = useState({});
  const [analyzing, setAnalyzing] = useState(false);

  const fetchData = async () => {
    try {
      const [comp, alrt, stats] = await Promise.all([getCompanies(), getAlerts(), getAlertStats()]);
      setCompanies(comp.data);
      setAlerts(alrt.data);
      setAlertStats(stats.data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      await analyzeAll();
      await fetchData();
    } finally { setAnalyzing(false); }
  };

  const handleUpdateStatus = async (id, status) => {
    await updateAlertStatus(id, status);
    await fetchData();
  };

  if (!user) return <LoginPage onLogin={setUser} />;

  return (
    <div style={styles.app}>
      {/* SIDEBAR */}
      <div style={styles.sidebar}>
        <div style={styles.sidebarLogo}>🛢️ Smart Oil<br/>Security</div>
        {[
          { id: 'dashboard', icon: '📊', label: 'Dashboard' },
          { id: 'companies', icon: '🏭', label: 'Companies' },
          { id: 'alerts', icon: '🚨', label: `Alerts ${alertStats.new ? `(${alertStats.new})` : ''}` },
        ].map(item => (
          <div key={item.id} onClick={() => setPage(item.id)}
            style={{ ...styles.navItem, background: page === item.id ? '#3b82f6' : 'transparent' }}>
            {item.icon} {item.label}
          </div>
        ))}
        <div style={{ marginTop: 'auto', color: '#64748b', fontSize: 12, padding: '0 16px 16px' }}>
          <div>{user.full_name}</div>
          <div style={{ color: '#3b82f6' }}>{user.role}</div>
          <button style={{ ...styles.btnSmall, marginTop: 8, background: '#334155' }}
            onClick={() => { localStorage.removeItem('token'); setUser(null); }}>
            Sign Out
          </button>
        </div>
      </div>

      {/* MAIN */}
      <div style={styles.main}>
        <div style={styles.topbar}>
          <h2 style={{ color: '#f1f5f9', margin: 0 }}>
            {page === 'dashboard' ? '📊 Dashboard' : page === 'companies' ? '🏭 Companies' : '🚨 Alerts'}
          </h2>
          <span style={{ color: '#64748b', fontSize: 13 }}>DER Mangystau Region</span>
        </div>
        <div style={{ padding: 24 }}>
          {page === 'dashboard' && <Dashboard companies={companies} alertStats={alertStats} onAnalyze={handleAnalyze} analyzing={analyzing} />}
          {page === 'companies' && <CompaniesPage companies={companies} onAnalyze={handleAnalyze} />}
          {page === 'alerts' && <AlertsPage alerts={alerts} onUpdateStatus={handleUpdateStatus} />}
        </div>
      </div>
    </div>
  );
}

const styles = {
  app: { display: 'flex', height: '100vh', background: '#0f172a', fontFamily: 'Inter, sans-serif', color: '#f1f5f9' },
  sidebar: { width: 220, background: '#1e293b', display: 'flex', flexDirection: 'column', borderRight: '1px solid #334155' },
  sidebarLogo: { padding: '20px 16px', fontSize: 16, fontWeight: 700, color: '#3b82f6', borderBottom: '1px solid #334155', lineHeight: 1.4 },
  navItem: { padding: '12px 16px', cursor: 'pointer', borderRadius: 8, margin: '2px 8px', fontSize: 14, transition: 'background 0.2s' },
  main: { flex: 1, overflow: 'auto' },
  topbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderBottom: '1px solid #334155', background: '#1e293b' },
  kpiRow: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16, marginBottom: 24 },
  kpiCard: { background: '#1e293b', borderRadius: 12, padding: 20, textAlign: 'center' },
  card: { background: '#1e293b', borderRadius: 12, padding: 20, marginBottom: 24 },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  cardTitle: { margin: 0, fontSize: 16, color: '#f1f5f9' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
  th: { background: '#0f172a', color: '#94a3b8', padding: '10px 12px', textAlign: 'left', borderBottom: '1px solid #334155', whiteSpace: 'nowrap' },
  td: { padding: '12px 12px', borderBottom: '1px solid #1e293b', color: '#e2e8f0' },
  tr: { transition: 'background 0.1s', cursor: 'default' },
  badge: { display: 'inline-block', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600, color: '#fff' },
  alertCard: { background: '#0f172a', borderRadius: 8, padding: 16, marginBottom: 12, border: '1px solid #334155' },
  loginBg: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#0f172a' },
  loginCard: { background: '#1e293b', borderRadius: 16, padding: 40, width: 380, textAlign: 'center', border: '1px solid #334155' },
  loginLogo: { fontSize: 48, marginBottom: 12 },
  loginTitle: { color: '#f1f5f9', margin: '0 0 8px', fontSize: 22 },
  loginSub: { color: '#94a3b8', fontSize: 13, marginBottom: 24 },
  input: { width: '100%', padding: '12px 14px', background: '#0f172a', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9', fontSize: 14, marginBottom: 12, boxSizing: 'border-box' },
  btnPrimary: { background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', cursor: 'pointer', fontSize: 14, fontWeight: 600 },
  btnSmall: { background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 12px', cursor: 'pointer', fontSize: 12 },
  filterBtn: { color: '#fff', border: 'none', borderRadius: 6, padding: '6px 12px', cursor: 'pointer', fontSize: 12, marginLeft: 6 },
  error: { color: '#ef4444', fontSize: 13, marginBottom: 12 },
};
