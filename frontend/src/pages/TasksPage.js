import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { tasksAPI, usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STATUSES = ['todo', 'in_progress', 'review', 'completed', 'overdue', 'cancelled'];
const PRIORITIES = ['low', 'medium', 'high', 'critical'];

function TaskModal({ task, onClose, onSaved, users }) {
  const { user } = useAuth();
  const [form, setForm] = useState(task || {
    title: '', description: '', status: 'todo', priority: 'medium',
    dueDate: '', assignedTo: [], estimatedHours: '', tags: '', isTemplate: false, templateName: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        tags: typeof form.tags === 'string' ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : form.tags,
        estimatedHours: parseFloat(form.estimatedHours) || 0,
      };
      if (task?._id) await tasksAPI.update(task._id, payload);
      else await tasksAPI.create(payload);
      toast.success(task?._id ? 'Task updated!' : 'Task created!');
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save task');
    } finally {
      setLoading(false);
    }
  };

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3 className="modal-title">{task?._id ? 'Edit Task' : 'New Task'}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="input-group">
              <label className="input-label">Title *</label>
              <input className="input" value={form.title} onChange={e => set('title', e.target.value)} required placeholder="Task title" />
            </div>
            <div className="input-group">
              <label className="input-label">Description</label>
              <textarea className="input" value={form.description} onChange={e => set('description', e.target.value)}
                rows={3} placeholder="Describe the task..." style={{ resize: 'vertical' }} />
            </div>
            <div className="grid-2">
              <div className="input-group">
                <label className="input-label">Status</label>
                <select className="input select" value={form.status} onChange={e => set('status', e.target.value)}>
                  {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Priority</label>
                <select className="input select" value={form.priority} onChange={e => set('priority', e.target.value)}>
                  {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Due Date</label>
                <input className="input" type="date" value={form.dueDate?.slice?.(0, 10) || ''} onChange={e => set('dueDate', e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">Estimated Hours</label>
                <input className="input" type="number" min="0" step="0.5" value={form.estimatedHours} onChange={e => set('estimatedHours', e.target.value)} placeholder="e.g. 8" />
              </div>
            </div>
            {user?.permissions?.canAssignTask && (
              <div className="input-group">
                <label className="input-label">Assign To</label>
                <select className="input select" multiple value={form.assignedTo}
                  onChange={e => set('assignedTo', Array.from(e.target.selectedOptions, o => o.value))}
                  style={{ height: 100 }}>
                  {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.role})</option>)}
                </select>
                <small style={{ color: 'var(--text-muted)', fontSize: 12 }}>Hold Ctrl/Cmd to select multiple</small>
              </div>
            )}
            <div className="input-group">
              <label className="input-label">Tags (comma-separated)</label>
              <input className="input" value={Array.isArray(form.tags) ? form.tags.join(', ') : form.tags}
                onChange={e => set('tags', e.target.value)} placeholder="frontend, urgent, design" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <input type="checkbox" id="isTemplate" checked={form.isTemplate} onChange={e => set('isTemplate', e.target.checked)} />
              <label htmlFor="isTemplate" style={{ fontSize: 14, color: 'var(--text-secondary)', cursor: 'pointer' }}>Save as Template</label>
            </div>
            {form.isTemplate && (
              <div className="input-group" style={{ marginTop: 12 }}>
                <label className="input-label">Template Name</label>
                <input className="input" value={form.templateName} onChange={e => set('templateName', e.target.value)} placeholder="e.g. Monthly Reporting" />
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : task?._id ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'create' | task object
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });
  const [pagination, setPagination] = useState({ page: 1, total: 0 });

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: pagination.page, limit: 20, ...filters };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const { data } = await tasksAPI.getAll(params);
      setTasks(data.data);
      setPagination(p => ({ ...p, total: data.pagination.total }));
    } catch (err) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.page]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  useEffect(() => {
    usersAPI.getAll({ limit: 100 }).then(r => setUsers(r.data.data)).catch(() => {});
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await tasksAPI.delete(id);
      toast.success('Task deleted');
      fetchTasks();
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      await tasksAPI.update(taskId, { status });
      setTasks(ts => ts.map(t => t._id === taskId ? { ...t, status } : t));
      toast.success('Status updated');
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Tasks</h1>
          <p className="page-subtitle">{pagination.total} total tasks</p>
        </div>
        {user?.permissions?.canCreateTask && (
          <button className="btn btn-primary" onClick={() => setModal('create')}>+ New Task</button>
        )}
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20, padding: '16px 20px' }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <input className="input" style={{ width: 220 }} placeholder="🔍 Search tasks..." value={filters.search}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} />
          <select className="input select" style={{ width: 150 }} value={filters.status}
            onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
          <select className="input select" style={{ width: 150 }} value={filters.priority}
            onChange={e => setFilters(f => ({ ...f, priority: e.target.value }))}>
            <option value="">All Priorities</option>
            {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <button className="btn btn-ghost btn-sm" onClick={() => setFilters({ status: '', priority: '', search: '' })}>
            Clear Filters
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Task</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Assigned To</th>
                <th>Due Date</th>
                <th>Progress</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40 }}><div className="loading-spinner" style={{ margin: '0 auto' }} /></td></tr>
              ) : tasks.length === 0 ? (
                <tr><td colSpan={7}><div className="empty-state"><div className="empty-state-icon">📋</div>No tasks found</div></td></tr>
              ) : tasks.map(task => (
                <tr key={task._id}>
                  <td style={{ maxWidth: 280 }}>
                    <Link to={`/tasks/${task._id}`} style={{ color: 'var(--text-primary)', textDecoration: 'none', fontWeight: 500 }}>
                      {task.title}
                    </Link>
                    {task.tags?.length > 0 && (
                      <div style={{ marginTop: 4 }}>
                        {task.tags.slice(0, 3).map(tag => (
                          <span key={tag} style={{ fontSize: 11, padding: '2px 7px', background: 'var(--accent-dim)', color: 'var(--accent)', borderRadius: 99, marginRight: 4 }}>{tag}</span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td>
                    {user?.permissions?.canAssignTask ? (
                      <select className="input select" style={{ width: 130, padding: '4px 8px', fontSize: 13 }}
                        value={task.status} onChange={e => handleStatusChange(task._id, e.target.value)}>
                        {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                      </select>
                    ) : (
                      <span className={`badge badge-${task.status}`}>{task.status?.replace('_', ' ')}</span>
                    )}
                  </td>
                  <td><span className={`badge badge-${task.priority}`}>{task.priority}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {task.assignedTo?.slice(0, 3).map(u => (
                        <div key={u._id} className="avatar avatar-sm" title={u.name}>{u.name?.charAt(0)}</div>
                      ))}
                      {task.assignedTo?.length > 3 && <div className="avatar avatar-sm">+{task.assignedTo.length - 3}</div>}
                      {!task.assignedTo?.length && <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>—</span>}
                    </div>
                  </td>
                  <td style={{ fontSize: 13, color: task.status === 'overdue' ? 'var(--red)' : 'var(--text-secondary)' }}>
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}
                  </td>
                  <td style={{ minWidth: 120 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar" style={{ flex: 1 }}>
                        <div className="progress-fill" style={{ width: `${task.progress || 0}%` }} />
                      </div>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', minWidth: 32 }}>
                        {task.progress || 0}%
                      </span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Link to={`/tasks/${task._id}`} className="btn btn-ghost btn-sm">View</Link>
                      <button className="btn btn-ghost btn-sm" onClick={() => setModal(task)}>Edit</button>
                      {user?.role !== 'employee' && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(task._id)}>Del</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.total > 20 && (
          <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'center', gap: 8 }}>
            <button className="btn btn-ghost btn-sm" disabled={pagination.page === 1}
              onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}>← Prev</button>
            <span style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: '32px' }}>
              Page {pagination.page} of {Math.ceil(pagination.total / 20)}
            </span>
            <button className="btn btn-ghost btn-sm" disabled={pagination.page >= Math.ceil(pagination.total / 20)}
              onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}>Next →</button>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <TaskModal
          task={modal === 'create' ? null : modal}
          users={users}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); fetchTasks(); }}
        />
      )}
    </div>
  );
}
