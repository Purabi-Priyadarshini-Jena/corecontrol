import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { tasksAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editProgress, setEditProgress] = useState(null);

  const fetchTask = async () => {
    try {
      const { data } = await tasksAPI.get(id);
      setTask(data.data);
    } catch {
      toast.error('Task not found');
      navigate('/tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTask(); }, [id]);

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      await tasksAPI.addComment(id, comment);
      setComment('');
      fetchTask();
      toast.success('Comment added');
    } catch { toast.error('Failed to add comment'); }
    finally { setSubmitting(false); }
  };

  const handleProgressUpdate = async () => {
    try {
      await tasksAPI.update(id, { progress: editProgress });
      setTask(t => ({ ...t, progress: editProgress }));
      setEditProgress(null);
      toast.success('Progress updated');
    } catch { toast.error('Failed to update progress'); }
  };

  const handleStatusChange = async (status) => {
    try {
      await tasksAPI.update(id, { status });
      setTask(t => ({ ...t, status }));
      toast.success('Status updated');
    } catch { toast.error('Failed to update status'); }
  };

  if (loading) return <div className="loading-center"><div className="loading-spinner" /></div>;
  if (!task) return null;

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed';

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <Link to="/tasks" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: 14 }}>← Tasks</Link>
          </div>
          <h1 className="page-title" style={{ fontSize: 22 }}>{task.title}</h1>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <span className={`badge badge-${task.priority}`} style={{ fontSize: 13, padding: '6px 14px' }}>{task.priority}</span>
          <span className={`badge badge-${task.status}`} style={{ fontSize: 13, padding: '6px 14px' }}>{task.status?.replace('_', ' ')}</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20, alignItems: 'start' }}>
        {/* Main */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Description */}
          <div className="card">
            <h3 style={{ marginBottom: 12, fontSize: 15, fontWeight: 600 }}>Description</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: 15 }}>
              {task.description || <em style={{ color: 'var(--text-muted)' }}>No description provided.</em>}
            </p>
            {task.tags?.length > 0 && (
              <div style={{ marginTop: 16, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {task.tags.map(tag => (
                  <span key={tag} style={{ fontSize: 12, padding: '3px 10px', background: 'var(--accent-dim)', color: 'var(--accent)', borderRadius: 99 }}>{tag}</span>
                ))}
              </div>
            )}
          </div>

          {/* Progress */}
          <div className="card">
            <div className="flex-between" style={{ marginBottom: 12 }}>
              <h3 style={{ fontSize: 15, fontWeight: 600 }}>Progress</h3>
              {editProgress === null ? (
                <button className="btn btn-ghost btn-sm" onClick={() => setEditProgress(task.progress || 0)}>Edit</button>
              ) : (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditProgress(null)}>Cancel</button>
                  <button className="btn btn-primary btn-sm" onClick={handleProgressUpdate}>Save</button>
                </div>
              )}
            </div>
            {editProgress !== null ? (
              <div>
                <input type="range" min="0" max="100" value={editProgress}
                  onChange={e => setEditProgress(+e.target.value)}
                  style={{ width: '100%', accentColor: 'var(--accent)', marginBottom: 8 }} />
                <div style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 24, fontWeight: 700, color: 'var(--accent)' }}>
                  {editProgress}%
                </div>
              </div>
            ) : (
              <div>
                <div className="flex-between" style={{ marginBottom: 8 }}>
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Completion</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 700, color: 'var(--accent)' }}>{task.progress || 0}%</span>
                </div>
                <div className="progress-bar" style={{ height: 10 }}>
                  <div className="progress-fill" style={{ width: `${task.progress || 0}%` }} />
                </div>
              </div>
            )}
          </div>

          {/* Change Status */}
          {user?.permissions?.canAssignTask && (
            <div className="card">
              <h3 style={{ marginBottom: 12, fontSize: 15, fontWeight: 600 }}>Change Status</h3>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['todo','in_progress','review','completed','cancelled'].map(s => (
                  <button key={s} onClick={() => handleStatusChange(s)}
                    className={`btn btn-sm ${task.status === s ? 'btn-primary' : 'btn-secondary'}`}>
                    {s.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Comments */}
          <div className="card">
            <h3 style={{ marginBottom: 16, fontSize: 15, fontWeight: 600 }}>Comments ({task.comments?.length || 0})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 20 }}>
              {task.comments?.length === 0 && (
                <div style={{ color: 'var(--text-muted)', fontSize: 14, textAlign: 'center', padding: '16px 0' }}>No comments yet. Be the first!</div>
              )}
              {task.comments?.map((c, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div className="avatar avatar-sm">{c.author?.name?.charAt(0) || '?'}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: 10, marginBottom: 4, alignItems: 'center' }}>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{c.author?.name || 'Unknown'}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, background: 'var(--bg-elevated)', padding: '10px 14px', borderRadius: 8 }}>{c.text}</div>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleComment} style={{ display: 'flex', gap: 10 }}>
              <input className="input" style={{ flex: 1 }} placeholder="Add a comment..." value={comment}
                onChange={e => setComment(e.target.value)} />
              <button className="btn btn-primary" type="submit" disabled={submitting || !comment.trim()}>Post</button>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Details */}
          <div className="card">
            <h3 style={{ marginBottom: 14, fontSize: 15, fontWeight: 600 }}>Details</h3>
            {[
              { label: 'Created By', value: task.createdBy?.name },
              { label: 'Team', value: task.team?.name || '—' },
              { label: 'Due Date', value: task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—', color: isOverdue ? 'var(--red)' : undefined },
              { label: 'Start Date', value: task.startDate ? new Date(task.startDate).toLocaleDateString() : '—' },
              { label: 'Est. Hours', value: task.estimatedHours ? `${task.estimatedHours}h` : '—' },
              { label: 'Actual Hours', value: task.actualHours ? `${task.actualHours}h` : '—' },
              { label: 'Completed', value: task.completedAt ? new Date(task.completedAt).toLocaleDateString() : '—' },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 14 }}>
                <span style={{ color: 'var(--text-muted)' }}>{label}</span>
                <span style={{ fontWeight: 500, color: color || 'var(--text-primary)' }}>{value}</span>
              </div>
            ))}
          </div>

          {/* Assigned */}
          <div className="card">
            <h3 style={{ marginBottom: 14, fontSize: 15, fontWeight: 600 }}>Assigned To</h3>
            {task.assignedTo?.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No one assigned</p>}
            {task.assignedTo?.map(u => (
              <div key={u._id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div className="avatar avatar-sm">{u.name?.charAt(0)}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{u.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Resources */}
          {task.resources?.length > 0 && (
            <div className="card">
              <h3 style={{ marginBottom: 14, fontSize: 15, fontWeight: 600 }}>Resources</h3>
              {task.resources.map(r => (
                <div key={r._id} style={{ marginBottom: 8, fontSize: 14 }}>
                  <span style={{ fontWeight: 500 }}>{r.name}</span>
                  <span style={{ color: 'var(--text-muted)', marginLeft: 8 }}>({r.type})</span>
                </div>
              ))}
            </div>
          )}

          {/* Subtasks */}
          {task.subtasks?.length > 0 && (
            <div className="card">
              <h3 style={{ marginBottom: 14, fontSize: 15, fontWeight: 600 }}>Subtasks</h3>
              {task.subtasks.map(s => (
                <Link key={s._id} to={`/tasks/${s._id}`} style={{ display: 'block', fontSize: 14, color: 'var(--accent)', textDecoration: 'none', marginBottom: 6 }}>
                  → {s.title}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
