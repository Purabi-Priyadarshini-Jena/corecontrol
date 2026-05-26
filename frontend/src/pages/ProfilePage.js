import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, refetchUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', department: user?.department || '' });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await usersAPI.update(user._id, form);
      await refetchUser();
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
    finally { setLoading(false); }
  };

  const roleColors = { superadmin: '#00d4ff', admin: '#7c3aed', manager: '#f59e0b', employee: '#10b981' };

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
      </div>

      {/* Profile card */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
          <div className="avatar avatar-lg" style={{ width: 72, height: 72, fontSize: 28 }}>
            {user?.name?.charAt(0)}
          </div>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 700 }}>{user?.name}</h2>
            <div style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 2 }}>{user?.email}</div>
            <div style={{ marginTop: 6 }}>
              <span style={{ fontSize: 12, padding: '3px 12px', borderRadius: 99, fontWeight: 700, background: `${roleColors[user?.role]}22`, color: roleColors[user?.role] }}>
                {user?.role}
              </span>
              {user?.isVerified && (
                <span style={{ fontSize: 12, marginLeft: 8, color: 'var(--green)' }}>✓ Verified</span>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={handleUpdate}>
          <div className="grid-2">
            <div className="input-group">
              <label className="input-label">Full Name</label>
              <input className="input" value={form.name} onChange={e => set('name', e.target.value)} />
            </div>
            <div className="input-group">
              <label className="input-label">Department</label>
              <input className="input" value={form.department} onChange={e => set('department', e.target.value)} />
            </div>
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Update Profile'}
          </button>
        </form>
      </div>

      {/* Performance */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Performance Overview</h3>
        <div className="grid-4">
          {[
            { label: 'Tasks Completed', value: user?.performance?.tasksCompleted || 0, color: 'var(--green)' },
            { label: 'On Time', value: user?.performance?.tasksOnTime || 0, color: 'var(--accent)' },
            { label: 'Overdue', value: user?.performance?.tasksOverdue || 0, color: 'var(--red)' },
            { label: 'Productivity', value: `${user?.performance?.productivityScore || 0}%`, color: 'var(--purple)' },
          ].map(s => (
            <div key={s.label} className="card stat-card" style={{ border: 'none', background: 'var(--bg-elevated)' }}>
              <div className="stat-value" style={{ color: s.color, fontSize: 24 }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Permissions */}
      <div className="card">
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Permissions</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {Object.entries(user?.permissions || {}).map(([key, val]) => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'var(--bg-elevated)', borderRadius: 8 }}>
              <span style={{ fontSize: 14, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                {key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}
              </span>
              <span style={{ fontSize: 13, fontWeight: 700, color: val ? 'var(--green)' : 'var(--red)' }}>
                {val ? '✓ Granted' : '✗ Denied'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
