import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { reportsAPI } from '../services/api';
import toast from 'react-hot-toast';

const REPORT_TYPES = [
  { value: 'resource_utilization', label: 'Resource Utilization', icon: '⚙️', desc: 'Allocation and usage across all resources' },
  { value: 'workflow_efficiency', label: 'Workflow Efficiency', icon: '⟳', desc: 'Task completion rates and workflow performance' },
  { value: 'team_performance', label: 'Team Performance', icon: '◈', desc: 'Individual and team productivity metrics' },
];

export default function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [latest, setLatest] = useState(null);
  const [form, setForm] = useState({
    type: 'workflow_efficiency',
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    to: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    reportsAPI.getAll().then(r => setReports(r.data.data)).catch(console.error);
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const { data } = await reportsAPI.generate({ type: form.type, dateRange: { from: form.from, to: form.to } });
      setLatest(data.data);
      setReports(prev => [data.data.report, ...prev]);
      toast.success('Report generated!');
    } catch (err) {
      toast.error('Failed to generate report');
    } finally { setGenerating(false); }
  };

  const renderReportData = (report) => {
    if (!report?.data) return null;
    const d = report.data;

    if (report.type === 'workflow_efficiency') {
      return (
        <div>
          <div className="grid-4" style={{ marginBottom: 20 }}>
            {[
              { label: 'Total Tasks', value: d.totalTasks, color: 'var(--accent)' },
              { label: 'Completed', value: d.completedTasks, color: 'var(--green)' },
              { label: 'Completion Rate', value: `${d.completionRate}%`, color: d.completionRate > 70 ? 'var(--green)' : 'var(--orange)' },
              { label: 'Overdue Tasks', value: d.overdueTasks, color: 'var(--red)' },
            ].map(s => (
              <div key={s.label} className="card stat-card">
                <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="card">
            <h4 style={{ marginBottom: 4, fontSize: 14 }}>Avg Completion Time: <span style={{ color: 'var(--accent)' }}>{d.avgHours}h</span></h4>
          </div>
        </div>
      );
    }

    if (report.type === 'resource_utilization') {
      const chartData = (d.resources || []).map(r => ({ name: r.name.slice(0, 12), utilization: r.utilization }));
      return (
        <div>
          <div className="card stat-card" style={{ marginBottom: 16 }}>
            <div className="stat-value" style={{ color: 'var(--accent)' }}>{d.avgUtilization}%</div>
            <div className="stat-label">Average Resource Utilization</div>
          </div>
          <div className="card">
            <h4 style={{ marginBottom: 16, fontSize: 15 }}>Resource Breakdown</h4>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#8892b0' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#8892b0' }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip contentStyle={{ background: '#12122a', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8, fontSize: 13 }} />
                <Bar dataKey="utilization" radius={[4, 4, 0, 0]}>
                  {chartData.map((e, i) => (
                    <Cell key={i} fill={e.utilization >= 90 ? '#ef4444' : e.utilization >= 70 ? '#f59e0b' : '#10b981'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      );
    }

    if (report.type === 'team_performance') {
      return (
        <div className="grid-2">
          {(Array.isArray(d) ? d : []).map((t, i) => (
            <div key={i} className="card">
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 10 }}>{t.team}</div>
              <div style={{ display: 'flex', gap: 20, fontSize: 14 }}>
                <span style={{ color: 'var(--text-muted)' }}>Members: <strong style={{ color: 'var(--text-primary)' }}>{t.members}</strong></span>
                <span style={{ color: 'var(--text-muted)' }}>Tasks: <strong style={{ color: 'var(--green)' }}>{t.tasksCompleted}</strong></span>
                <span style={{ color: 'var(--text-muted)' }}>Productivity: <strong style={{ color: 'var(--accent)' }}>{t.avgProductivity}%</strong></span>
              </div>
            </div>
          ))}
        </div>
      );
    }
    return <pre style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{JSON.stringify(d, null, 2)}</pre>;
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="page-subtitle">Generate and analyze business performance data</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: 24, alignItems: 'start' }}>
        {/* Generator */}
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ marginBottom: 16, fontSize: 16, fontWeight: 700 }}>Generate Report</h3>
            <form onSubmit={handleGenerate}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {REPORT_TYPES.map(rt => (
                  <label key={rt.value} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 12, padding: 14,
                    background: form.type === rt.value ? 'var(--accent-dim)' : 'var(--bg-elevated)',
                    border: `1px solid ${form.type === rt.value ? 'var(--accent)' : 'var(--border)'}`,
                    borderRadius: 10, cursor: 'pointer', transition: 'all 0.15s'
                  }}>
                    <input type="radio" name="type" value={rt.value} checked={form.type === rt.value}
                      onChange={e => setForm(f => ({ ...f, type: e.target.value }))} style={{ marginTop: 3 }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{rt.icon} {rt.label}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{rt.desc}</div>
                    </div>
                  </label>
                ))}
              </div>

              <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="input-group">
                  <label className="input-label">From</label>
                  <input className="input" type="date" value={form.from} onChange={e => setForm(f => ({ ...f, from: e.target.value }))} />
                </div>
                <div className="input-group">
                  <label className="input-label">To</label>
                  <input className="input" type="date" value={form.to} onChange={e => setForm(f => ({ ...f, to: e.target.value }))} />
                </div>
              </div>

              <button className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} disabled={generating}>
                {generating ? 'Generating...' : '▦ Generate Report'}
              </button>
            </form>
          </div>

          {/* History */}
          <div className="card">
            <h3 style={{ marginBottom: 14, fontSize: 15, fontWeight: 600 }}>Report History</h3>
            {reports.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>No reports yet</div>}
            {reports.map(r => (
              <div key={r._id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
                onClick={() => setLatest({ report: r, data: r.data })}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{r.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  {new Date(r.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Result */}
        <div>
          {latest ? (
            <div>
              <div className="page-header" style={{ marginBottom: 20 }}>
                <div>
                  <h2 style={{ fontSize: 18, fontWeight: 700 }}>{latest.report?.title || 'Report Results'}</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
                    {latest.report?.dateRange?.from && new Date(latest.report.dateRange.from).toLocaleDateString()} –{' '}
                    {latest.report?.dateRange?.to && new Date(latest.report.dateRange.to).toLocaleDateString()}
                  </p>
                </div>
              </div>
              {renderReportData(latest.report || { type: latest.type, data: latest.data })}
            </div>
          ) : (
            <div className="empty-state" style={{ minHeight: 300 }}>
              <div className="empty-state-icon">▦</div>
              <p>Select a report type and click Generate to see results</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
