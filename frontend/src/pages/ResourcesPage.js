import React, { useEffect, useState } from 'react';
import { resourcesAPI } from '../services/api';
import toast from 'react-hot-toast';

const TYPES = ['human', 'equipment', 'software', 'budget', 'other'];

function ResourceModal({ resource, onClose, onSaved }) {
  const [form, setForm] = useState(resource || { name: '', type: 'human', description: '', capacity: 100, cost: 0, costUnit: 'per_hour', unit: '%' });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (resource?._id) await resourcesAPI.update(resource._id, form);
      else await resourcesAPI.create(form);
      toast.success(resource?._id ? 'Resource updated!' : 'Resource created!');
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save resource');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3 className="modal-title">{resource?._id ? 'Edit Resource' : 'New Resource'}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="input-group">
              <label className="input-label">Name *</label>
              <input className="input" value={form.name} onChange={e => set('name', e.target.value)} required placeholder="Resource name" />
            </div>
            <div className="grid-2">
              <div className="input-group">
                <label className="input-label">Type</label>
                <select className="input select" value={form.type} onChange={e => set('type', e.target.value)}>
                  {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Unit</label>
                <input className="input" value={form.unit} onChange={e => set('unit', e.target.value)} placeholder="%, hours, $" />
              </div>
              <div className="input-group">
                <label className="input-label">Total Capacity</label>
                <input className="input" type="number" value={form.capacity} onChange={e => set('capacity', +e.target.value)} min="0" />
              </div>
              <div className="input-group">
                <label className="input-label">Cost</label>
                <input className="input" type="number" value={form.cost} onChange={e => set('cost', +e.target.value)} min="0" step="0.01" />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Description</label>
              <textarea className="input" rows={3} value={form.description} onChange={e => set('description', e.target.value)} style={{ resize: 'vertical' }} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Resource'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ResourcesPage() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [typeFilter, setTypeFilter] = useState('');

  const fetch = async () => {
    setLoading(true);
    try {
      const params = {};
      if (typeFilter) params.type = typeFilter;
      const { data } = await resourcesAPI.getAll(params);
      setResources(data.data);
    } catch { toast.error('Failed to load resources'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [typeFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resource?')) return;
    try {
      await resourcesAPI.delete(id);
      toast.success('Resource deleted');
      fetch();
    } catch { toast.error('Failed to delete resource'); }
  };

  const utilizationColor = (pct) => {
    if (pct >= 90) return 'var(--red)';
    if (pct >= 70) return 'var(--orange)';
    return 'var(--green)';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Resources</h1>
          <p className="page-subtitle">Manage and allocate company resources</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('create')}>+ New Resource</button>
      </div>

      {/* Type filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['', ...TYPES].map(t => (
          <button key={t} className={`btn btn-sm ${typeFilter === t ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTypeFilter(t)}>{t || 'All Types'}</button>
        ))}
      </div>

      {/* Stats row */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="card stat-card">
          <div className="stat-value">{resources.length}</div>
          <div className="stat-label">Total Resources</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--accent)' }}>
            {resources.length ? Math.round(resources.reduce((s, r) => s + (r.capacity ? r.allocated / r.capacity * 100 : 0), 0) / resources.length) : 0}%
          </div>
          <div className="stat-label">Avg Utilization</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--red)' }}>
            {resources.filter(r => r.capacity && r.allocated / r.capacity >= 0.9).length}
          </div>
          <div className="stat-label">Over-utilized</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--green)' }}>
            {resources.filter(r => r.capacity && r.allocated / r.capacity < 0.5).length}
          </div>
          <div className="stat-label">Available</div>
        </div>
      </div>

      {/* Cards grid */}
      {loading ? (
        <div className="loading-center"><div className="loading-spinner" /></div>
      ) : (
        <div className="grid-3">
          {resources.map(r => {
            const utilPct = r.capacity ? Math.round((r.allocated / r.capacity) * 100) : 0;
            return (
              <div key={r._id} className="card">
                <div className="flex-between" style={{ marginBottom: 14 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{r.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.8 }}>{r.type}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setModal(r)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r._id)}>Del</button>
                  </div>
                </div>

                {r.description && <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>{r.description}</p>}

                <div style={{ marginBottom: 8 }}>
                  <div className="flex-between" style={{ marginBottom: 6 }}>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Utilization</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: utilizationColor(utilPct) }}>{utilPct}%</span>
                  </div>
                  <div className="progress-bar">
                    <div style={{ height: '100%', borderRadius: 99, background: utilizationColor(utilPct), width: `${utilPct}%`, transition: 'width 0.4s' }} />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-secondary)', marginTop: 12 }}>
                  <span>Allocated: <strong style={{ color: 'var(--text-primary)' }}>{r.allocated}{r.unit}</strong></span>
                  <span>Available: <strong style={{ color: 'var(--green)' }}>{r.available}{r.unit}</strong></span>
                </div>

                {r.cost > 0 && (
                  <div style={{ marginTop: 10, fontSize: 13, color: 'var(--text-muted)' }}>
                    Cost: <strong style={{ color: 'var(--text-primary)' }}>${r.cost} {r.costUnit?.replace('_', ' ')}</strong>
                  </div>
                )}

                {r.assignedTo && (
                  <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                    <div className="avatar avatar-sm">{r.assignedTo?.name?.charAt(0)}</div>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{r.assignedTo?.name}</span>
                  </div>
                )}
              </div>
            );
          })}
          {resources.length === 0 && (
            <div className="empty-state" style={{ gridColumn: '1/-1' }}>
              <div className="empty-state-icon">⚙️</div>
              No resources found. Add your first resource.
            </div>
          )}
        </div>
      )}

      {modal && (
        <ResourceModal
          resource={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); fetch(); }}
        />
      )}
    </div>
  );
}
