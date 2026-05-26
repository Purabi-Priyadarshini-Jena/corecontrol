import React, { useEffect, useState, useCallback } from 'react';
import { usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ROLES = ['superadmin', 'admin', 'manager', 'employee'];
const roleColors = { superadmin: '#00d4ff', admin: '#7c3aed', manager: '#f59e0b', employee: '#10b981' };

function UserModal({ user: editUser, onClose, onSaved }) {
  const [form, setForm] = useState(editUser || {});
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await usersAPI.update(editUser._id, form);
      toast.success('User updated!');
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3 className="modal-title">Edit User</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="input-group">
              <label className="input-label">Full Name</label>
              <input className="input" value={form.name || ''} onChange={e => set('name', e.target.value)} />
            </div>
            <div className="input-group">
              <label className="input-label">Department</label>
              <input className="input" value={form.department || ''} onChange={e => set('department', e.target.value)} />
            </div>
            <div className="input-group">
              <label className="input-label">Role</label>
              <select className="input select" value={form.role || 'employee'} onChange={e => set('role', e.target.value)}>
                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Active Status</label>
              <select className="input select" value={form.isActive ? 'true' : 'false'} onChange={e => set('isActive', e.target.value === 'true')}>
                <option value="true">Active</option>
                <option value="false">Deactivated</option>
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function UsersPage() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [pagination, setPagination] = useState({ page: 1, total: 0 });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: pagination.page, limit: 20 };
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      const { data } = await usersAPI.getAll(params);
      setUsers(data.data);
      setPagination(p => ({ ...p, total: data.pagination.total }));
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  }, [search, roleFilter, pagination.page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">{pagination.total} total users</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20, padding: '14px 20px' }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <input className="input" style={{ width: 220 }} placeholder="🔍 Search by name or email..." value={search}
            onChange={e => setSearch(e.target.value)} />
          <select className="input select" style={{ width: 160 }} value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
            <option value="">All Roles</option>
            {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setRoleFilter(''); }}>Clear</button>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Department</th>
                <th>Team</th>
                <th>Performance</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40 }}><div className="loading-spinner" style={{ margin: '0 auto' }} /></td></tr>
              ) : users.map(u => (
                <tr key={u._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar avatar-sm">{u.name?.charAt(0)}</div>
                      <div>
                        <div style={{ fontWeight: 500, fontSize: 14 }}>{u.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span style={{ fontSize: 12, fontWeight: 600, color: roleColors[u.role] || 'var(--text-secondary)', background: `${roleColors[u.role]}18`, padding: '3px 10px', borderRadius: 99 }}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{u.department || '—'}</td>
                  <td style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{u.team?.name || '—'}</td>
                  <td>
                    <div style={{ fontSize: 13 }}>
                      <span style={{ color: 'var(--green)' }}>✓ {u.performance?.tasksCompleted || 0}</span>
                      <span style={{ color: 'var(--text-muted)', margin: '0 6px' }}>|</span>
                      <span style={{ color: 'var(--red)' }}>⚠ {u.performance?.tasksOverdue || 0}</span>
                    </div>
                    {u.performance?.productivityScore > 0 && (
                      <div style={{ fontSize: 12, color: 'var(--accent)', marginTop: 2 }}>
                        Score: {u.performance.productivityScore}%
                      </div>
                    )}
                  </td>
                  <td>
                    <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 99, background: u.isActive ? 'var(--green-dim)' : 'var(--red-dim)', color: u.isActive ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : 'Never'}
                  </td>
                  <td>
                    {me?.role === 'superadmin' && u._id !== me?._id && (
                      <button className="btn btn-ghost btn-sm" onClick={() => setModal(u)}>Edit</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pagination.total > 20 && (
          <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'center', gap: 8 }}>
            <button className="btn btn-ghost btn-sm" disabled={pagination.page === 1}
              onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}>← Prev</button>
            <span style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: '32px' }}>
              Page {pagination.page}
            </span>
            <button className="btn btn-ghost btn-sm" disabled={pagination.page >= Math.ceil(pagination.total / 20)}
              onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}>Next →</button>
          </div>
        )}
      </div>

      {modal && (
        <UserModal user={modal} onClose={() => setModal(null)} onSaved={() => { setModal(null); fetchUsers(); }} />
      )}
    </div>
  );
}
