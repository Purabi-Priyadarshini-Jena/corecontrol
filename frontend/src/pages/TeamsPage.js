import React, { useEffect, useState } from 'react';
import { teamsAPI, usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

function TeamModal({ team, onClose, onSaved, users }) {
  const [form, setForm] = useState(team || { name: '', department: '', description: '', manager: '', members: [] });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (team?._id) await teamsAPI.update(team._id, form);
      else await teamsAPI.create(form);
      toast.success(team?._id ? 'Team updated!' : 'Team created!');
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save team');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3 className="modal-title">{team?._id ? 'Edit Team' : 'New Team'}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="input-group">
              <label className="input-label">Team Name *</label>
              <input className="input" value={form.name} onChange={e => set('name', e.target.value)} required placeholder="e.g. Engineering Team" />
            </div>
            <div className="input-group">
              <label className="input-label">Department</label>
              <input className="input" value={form.department} onChange={e => set('department', e.target.value)} placeholder="e.g. Engineering" />
            </div>
            <div className="input-group">
              <label className="input-label">Description</label>
              <textarea className="input" rows={3} value={form.description} onChange={e => set('description', e.target.value)} style={{ resize: 'vertical' }} />
            </div>
            <div className="input-group">
              <label className="input-label">Manager</label>
              <select className="input select" value={form.manager?._id || form.manager || ''} onChange={e => set('manager', e.target.value)}>
                <option value="">No manager</option>
                {users.filter(u => ['manager','admin','superadmin'].includes(u.role)).map(u => (
                  <option key={u._id} value={u._id}>{u.name}</option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Members</label>
              <select className="input select" multiple style={{ height: 120 }}
                value={form.members?.map(m => m._id || m) || []}
                onChange={e => set('members', Array.from(e.target.selectedOptions, o => o.value))}>
                {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.role})</option>)}
              </select>
              <small style={{ color: 'var(--text-muted)', fontSize: 12 }}>Hold Ctrl/Cmd to select multiple</small>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Team'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TeamsPage() {
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  const canManage = ['admin', 'superadmin', 'manager'].includes(user?.role);

  const fetch = async () => {
    setLoading(true);
    try {
      const [teamsRes, usersRes] = await Promise.all([
        teamsAPI.getAll(),
        usersAPI.getAll({ limit: 100 }),
      ]);
      setTeams(teamsRes.data.data);
      setUsers(usersRes.data.data);
    } catch { toast.error('Failed to load teams'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  if (loading) return <div className="loading-center"><div className="loading-spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Teams</h1>
          <p className="page-subtitle">{teams.length} teams across your organization</p>
        </div>
        {canManage && <button className="btn btn-primary" onClick={() => setModal('create')}>+ New Team</button>}
      </div>

      <div className="grid-3">
        {teams.map(team => (
          <div key={team._id} className="card">
            <div className="flex-between" style={{ marginBottom: 14 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{team.name}</div>
                {team.department && <div style={{ fontSize: 12, color: 'var(--accent)', marginTop: 2 }}>{team.department}</div>}
              </div>
              {canManage && (
                <button className="btn btn-ghost btn-sm" onClick={() => setModal(team)}>Edit</button>
              )}
            </div>

            {team.description && (
              <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 14, lineHeight: 1.6 }}>{team.description}</p>
            )}

            {team.manager && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, padding: '8px 12px', background: 'var(--bg-elevated)', borderRadius: 8 }}>
                <div className="avatar avatar-sm">{team.manager?.name?.charAt(0)}</div>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Manager</div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{team.manager?.name}</div>
                </div>
              </div>
            )}

            <div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 10 }}>
                Members ({team.members?.length || 0})
              </div>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {team.members?.slice(0, 8).map(m => (
                  <div key={m._id} className="avatar avatar-sm" title={m.name}>{m.name?.charAt(0)}</div>
                ))}
                {team.members?.length > 8 && (
                  <div className="avatar avatar-sm" style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}>
                    +{team.members.length - 8}
                  </div>
                )}
                {!team.members?.length && <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>No members yet</span>}
              </div>
            </div>

            <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border)', display: 'flex', gap: 20, fontSize: 13 }}>
              <span style={{ color: 'var(--text-muted)' }}>Tasks done: <strong style={{ color: 'var(--green)' }}>{team.performance?.tasksCompleted || 0}</strong></span>
              <span style={{ color: 'var(--text-muted)' }}>Overdue: <strong style={{ color: 'var(--red)' }}>{team.performance?.tasksOverdue || 0}</strong></span>
            </div>
          </div>
        ))}

        {teams.length === 0 && (
          <div className="empty-state" style={{ gridColumn: '1/-1' }}>
            <div className="empty-state-icon">👥</div>
            No teams yet. Create your first team.
          </div>
        )}
      </div>

      {modal && (
        <TeamModal
          team={modal === 'create' ? null : modal}
          users={users}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); fetch(); }}
        />
      )}
    </div>
  );
}
