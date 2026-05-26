import React, { useEffect, useState } from 'react';
import { webhooksAPI } from '../services/api';
import toast from 'react-hot-toast';

const PLATFORMS = ['slack', 'trello', 'google_calendar', 'custom'];
const EVENTS = ['task.created', 'task.completed', 'task.assigned', 'task.overdue', 'resource.allocated'];

function WebhookModal({ webhook, onClose, onSaved }) {
  const [form, setForm] = useState(webhook || { name: '', url: '', platform: 'custom', events: [], isActive: true, secret: '' });
  const [loading, setLoading] = useState(false);

  const toggleEvent = (ev) => setForm(f => ({
    ...f, events: f.events.includes(ev) ? f.events.filter(e => e !== ev) : [...f.events, ev]
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (webhook?._id) await webhooksAPI.update(webhook._id, form);
      else await webhooksAPI.create(form);
      toast.success(webhook?._id ? 'Webhook updated!' : 'Webhook created!');
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save webhook');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3 className="modal-title">{webhook?._id ? 'Edit Webhook' : 'New Webhook'}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="input-group">
              <label className="input-label">Webhook Name *</label>
              <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="e.g. Slack Notifications" />
            </div>
            <div className="input-group">
              <label className="input-label">Endpoint URL *</label>
              <input className="input" type="url" value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} required placeholder="https://hooks.slack.com/..." />
            </div>
            <div className="input-group">
              <label className="input-label">Platform</label>
              <select className="input select" value={form.platform} onChange={e => setForm(f => ({ ...f, platform: e.target.value }))}>
                {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Secret (optional)</label>
              <input className="input" value={form.secret} onChange={e => setForm(f => ({ ...f, secret: e.target.value }))} placeholder="Shared secret for verification" />
            </div>
            <div className="input-group">
              <label className="input-label">Trigger Events</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                {EVENTS.map(ev => (
                  <label key={ev} style={{
                    display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px',
                    background: form.events.includes(ev) ? 'var(--accent-dim)' : 'var(--bg-elevated)',
                    border: `1px solid ${form.events.includes(ev) ? 'var(--accent)' : 'var(--border)'}`,
                    borderRadius: 99, cursor: 'pointer', fontSize: 13, fontFamily: 'var(--font-mono)', transition: 'all 0.15s'
                  }}>
                    <input type="checkbox" checked={form.events.includes(ev)} onChange={() => toggleEvent(ev)} style={{ display: 'none' }} />
                    {ev}
                  </label>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <input type="checkbox" id="wh-active" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} />
              <label htmlFor="wh-active" style={{ fontSize: 14, cursor: 'pointer' }}>Active</label>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Webhook'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function WebhooksPage() {
  const [webhooks, setWebhooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  const fetch = async () => {
    setLoading(true);
    try {
      const { data } = await webhooksAPI.getAll();
      setWebhooks(data.data);
    } catch { toast.error('Failed to load webhooks'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this webhook?')) return;
    try { await webhooksAPI.delete(id); toast.success('Webhook deleted'); fetch(); }
    catch { toast.error('Failed to delete'); }
  };

  const platformIcon = { slack: '💬', trello: '📋', google_calendar: '📅', custom: '🔗' };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Webhooks</h1>
          <p className="page-subtitle">Integrate with Slack, Trello, Google Calendar and more</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('create')}>+ New Webhook</button>
      </div>

      {loading ? (
        <div className="loading-center"><div className="loading-spinner" /></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {webhooks.map(wh => (
            <div key={wh._id} className="card">
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <span style={{ fontSize: 20 }}>{platformIcon[wh.platform] || '🔗'}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{wh.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>{wh.platform}</div>
                    </div>
                    <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 99, background: wh.isActive ? 'var(--green-dim)' : 'var(--red-dim)', color: wh.isActive ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
                      {wh.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <div style={{ fontSize: 13, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: 10, wordBreak: 'break-all' }}>
                    {wh.url.length > 60 ? wh.url.slice(0, 60) + '...' : wh.url}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                    {wh.events?.map(ev => (
                      <span key={ev} style={{ fontSize: 11, fontFamily: 'var(--font-mono)', padding: '3px 9px', background: 'var(--purple-dim)', color: '#a78bfa', borderRadius: 99 }}>{ev}</span>
                    ))}
                    {!wh.events?.length && <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>No events configured</span>}
                  </div>

                  <div style={{ display: 'flex', gap: 20, fontSize: 13, color: 'var(--text-muted)' }}>
                    <span>✓ {wh.successCount || 0} success</span>
                    <span>✗ {wh.failureCount || 0} failed</span>
                    {wh.lastTriggered && <span>Last: {new Date(wh.lastTriggered).toLocaleDateString()}</span>}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => setModal(wh)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(wh._id)}>Delete</button>
                </div>
              </div>
            </div>
          ))}

          {webhooks.length === 0 && (
            <div className="empty-state" style={{ minHeight: 260 }}>
              <div className="empty-state-icon">🔗</div>
              No webhooks yet. Connect to Slack, Trello or any HTTP endpoint.
            </div>
          )}
        </div>
      )}

      {modal && (
        <WebhookModal
          webhook={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); fetch(); }}
        />
      )}
    </div>
  );
}
