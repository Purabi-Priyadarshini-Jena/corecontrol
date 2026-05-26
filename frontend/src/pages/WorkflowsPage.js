import React, { useEffect, useState } from 'react';
import { workflowsAPI } from '../services/api';
import toast from 'react-hot-toast';

function WorkflowModal({ workflow, onClose, onSaved }) {
  const [form, setForm] = useState(workflow || { name: '', description: '', isTemplate: false, steps: [] });
  const [loading, setLoading] = useState(false);

  const addStep = () => setForm(f => ({
    ...f, steps: [...f.steps, { order: f.steps.length + 1, name: '', description: '', estimatedHours: 0, assigneeRole: 'employee' }]
  }));

  const updateStep = (i, key, val) => setForm(f => ({
    ...f, steps: f.steps.map((s, idx) => idx === i ? { ...s, [key]: val } : s)
  }));

  const removeStep = (i) => setForm(f => ({ ...f, steps: f.steps.filter((_, idx) => idx !== i) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (workflow?._id) await workflowsAPI.update(workflow._id, form);
      else await workflowsAPI.create(form);
      toast.success(workflow?._id ? 'Workflow updated!' : 'Workflow created!');
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save workflow');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 680 }}>
        <div className="modal-header">
          <h3 className="modal-title">{workflow?._id ? 'Edit Workflow' : 'New Workflow'}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="input-group">
              <label className="input-label">Workflow Name *</label>
              <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="e.g. Feature Development" />
            </div>
            <div className="input-group">
              <label className="input-label">Description</label>
              <textarea className="input" rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} style={{ resize: 'vertical' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <input type="checkbox" id="wf-template" checked={form.isTemplate}
                onChange={e => setForm(f => ({ ...f, isTemplate: e.target.checked }))} />
              <label htmlFor="wf-template" style={{ fontSize: 14, color: 'var(--text-secondary)', cursor: 'pointer' }}>Save as Template</label>
            </div>

            {/* Steps */}
            <div style={{ marginBottom: 12 }}>
              <div className="flex-between" style={{ marginBottom: 10 }}>
                <label className="input-label" style={{ margin: 0 }}>Steps</label>
                <button type="button" className="btn btn-secondary btn-sm" onClick={addStep}>+ Add Step</button>
              </div>
              {form.steps.map((step, i) => (
                <div key={i} style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: 14, marginBottom: 10 }}>
                  <div className="flex-between" style={{ marginBottom: 10 }}>
                    <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>STEP {i + 1}</span>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => removeStep(i)}>Remove</button>
                  </div>
                  <div className="grid-2">
                    <div className="input-group">
                      <label className="input-label">Step Name</label>
                      <input className="input" value={step.name} onChange={e => updateStep(i, 'name', e.target.value)} placeholder="Step name" />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Assignee Role</label>
                      <select className="input select" value={step.assigneeRole} onChange={e => updateStep(i, 'assigneeRole', e.target.value)}>
                        <option value="employee">Employee</option>
                        <option value="manager">Manager</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                    <div className="input-group">
                      <label className="input-label">Est. Hours</label>
                      <input className="input" type="number" min="0" step="0.5" value={step.estimatedHours}
                        onChange={e => updateStep(i, 'estimatedHours', +e.target.value)} />
                    </div>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Description</label>
                    <input className="input" value={step.description} onChange={e => updateStep(i, 'description', e.target.value)} placeholder="Step details..." />
                  </div>
                </div>
              ))}
              {form.steps.length === 0 && (
                <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)', fontSize: 14 }}>
                  No steps yet. Click "Add Step" to begin.
                </div>
              )}
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Workflow'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [expanded, setExpanded] = useState(null);

  const fetch = async () => {
    setLoading(true);
    try {
      const { data } = await workflowsAPI.getAll();
      setWorkflows(data.data);
    } catch { toast.error('Failed to load workflows'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  if (loading) return <div className="loading-center"><div className="loading-spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Workflows</h1>
          <p className="page-subtitle">Define and automate your business processes</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('create')}>+ New Workflow</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {workflows.map(wf => (
          <div key={wf._id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
              onClick={() => setExpanded(expanded === wf._id ? null : wf._id)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ fontSize: 20 }}>⟳</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{wf.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{wf.description || 'No description'}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {wf.isTemplate && <span className="badge badge-in_progress">Template</span>}
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{wf.steps?.length || 0} steps</span>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Used {wf.stats?.timesUsed || 0}x</span>
                <button className="btn btn-ghost btn-sm" onClick={e => { e.stopPropagation(); setModal(wf); }}>Edit</button>
                <span style={{ color: 'var(--text-muted)', fontSize: 18 }}>{expanded === wf._id ? '▲' : '▼'}</span>
              </div>
            </div>

            {expanded === wf._id && wf.steps?.length > 0 && (
              <div style={{ padding: '0 20px 20px', borderTop: '1px solid var(--border)' }}>
                <div style={{ paddingTop: 16, display: 'flex', gap: 0, overflowX: 'auto', paddingBottom: 4 }}>
                  {wf.steps.map((step, i) => (
                    <React.Fragment key={i}>
                      <div style={{ minWidth: 160, background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px', flexShrink: 0 }}>
                        <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--accent)', marginBottom: 6 }}>STEP {i + 1}</div>
                        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{step.name || 'Unnamed'}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{step.assigneeRole}</div>
                        {step.estimatedHours > 0 && <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>~{step.estimatedHours}h</div>}
                      </div>
                      {i < wf.steps.length - 1 && (
                        <div style={{ display: 'flex', alignItems: 'center', padding: '0 8px', color: 'var(--accent)', fontSize: 18 }}>→</div>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}

        {workflows.length === 0 && (
          <div className="empty-state" style={{ minHeight: 250 }}>
            <div className="empty-state-icon">⟳</div>
            No workflows yet. Create your first workflow.
          </div>
        )}
      </div>

      {modal && (
        <WorkflowModal
          workflow={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); fetch(); }}
        />
      )}
    </div>
  );
}
