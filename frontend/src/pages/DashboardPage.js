import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { dashboardAPI } from '../services/api';

const COLORS = { completed: '#10b981', in_progress: '#00d4ff', todo: '#4a5568', overdue: '#ef4444', review: '#7c3aed', cancelled: '#6b7280' };
const PRIORITY_COLORS = { low: '#10b981', medium: '#f59e0b', high: '#f87171', critical: '#ef4444' };

const StatCard = ({ label, value, color, sub }) => (
  <div className="card stat-card">
    <div className="stat-value" style={{ color: color || 'var(--text-primary)' }}>{value}</div>
    <div className="stat-label">{label}</div>
    {sub && <div className="stat-change up">{sub}</div>}
  </div>
);

const statusDot = (status) => (
  <span style={{
    display: 'inline-block', width: 8, height: 8, borderRadius: '50%',
    background: COLORS[status] || '#4a5568', marginRight: 6
  }} />
);

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.get()
      .then(r => setData(r.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="loading-spinner" /></div>;
  if (!data) return <div className="empty-state"><div className="empty-state-icon">⚠️</div>Failed to load dashboard</div>;

  const { stats, recentTasks, tasksByPriority, tasksByStatus, productivityTrend } = data;

  const pieData = tasksByStatus.map(t => ({ name: t._id, value: t.count }));
  const barData = (tasksByPriority || []).map(t => ({ name: t._id, value: t.count }));
  const trendData = (productivityTrend || []).map(t => ({ date: t._id?.slice(5), count: t.count }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Your business operations at a glance</p>
        </div>
        <Link to="/tasks" className="btn btn-primary">+ New Task</Link>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <StatCard label="Total Tasks" value={stats.totalTasks} />
        <StatCard label="Completed" value={stats.completedTasks} color="var(--green)" sub={`${stats.completionRate}% rate`} />
        <StatCard label="In Progress" value={stats.inProgressTasks} color="var(--accent)" />
        <StatCard label="Overdue" value={stats.overdueTasks} color="var(--red)" />
        {stats.totalUsers != null && <StatCard label="Active Users" value={stats.totalUsers} />}
        {stats.totalResources != null && <StatCard label="Resources" value={stats.totalResources} />}
      </div>

      {/* Charts */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Productivity trend */}
        <div className="card">
          <h3 style={{ marginBottom: 20, fontSize: 15, fontWeight: 600 }}>Completed Tasks — Last 7 Days</h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={trendData}>
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8892b0' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#8892b0' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#12122a', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8, fontSize: 13 }} />
              <Line type="monotone" dataKey="count" stroke="#00d4ff" strokeWidth={2.5} dot={{ fill: '#00d4ff', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Status pie */}
        <div className="card">
          <h3 style={{ marginBottom: 20, fontSize: 15, fontWeight: 600 }}>Tasks by Status</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={3}>
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={COLORS[entry.name] || '#4a5568'} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#12122a', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8, fontSize: 13 }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1 }}>
              {pieData.map(d => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{statusDot(d.name)}{d.name?.replace('_', ' ')}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700 }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Priority bar + Recent tasks */}
      <div className="grid-2">
        {/* Priority bar */}
        <div className="card">
          <h3 style={{ marginBottom: 20, fontSize: 15, fontWeight: 600 }}>Tasks by Priority</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={barData} barSize={28}>
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#8892b0' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#8892b0' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#12122a', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8, fontSize: 13 }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {barData.map((entry, i) => (
                  <Cell key={i} fill={PRIORITY_COLORS[entry.name] || '#8892b0'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent tasks */}
        <div className="card">
          <div className="flex-between" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>Recent Tasks</h3>
            <Link to="/tasks" style={{ fontSize: 13, color: 'var(--accent)', textDecoration: 'none' }}>View all →</Link>
          </div>
          {(recentTasks || []).map(task => (
            <Link key={task._id} to={`/tasks/${task._id}`} style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0',
                borderBottom: '1px solid var(--border)', cursor: 'pointer',
              }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{task.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    {task.assignedTo?.map(u => u.name).join(', ') || 'Unassigned'}
                  </div>
                </div>
                <span className={`badge badge-${task.status}`}>{task.status?.replace('_', ' ')}</span>
              </div>
            </Link>
          ))}
          {!recentTasks?.length && <div className="empty-state" style={{ padding: '30px 0' }}><div className="empty-state-icon">📋</div>No tasks yet</div>}
        </div>
      </div>
    </div>
  );
}
