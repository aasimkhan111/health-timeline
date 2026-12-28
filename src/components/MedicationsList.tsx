'use client';

import React, { useState } from 'react';
import { Medication } from '@/types';
import { Plus, Pencil, Trash2, X, CheckCircle2, PauseCircle, Ban, Pill } from 'lucide-react';

interface MedicationsListProps {
  medications: Medication[];
  profileName?: string;
  onSaveMedications?: (updated: Medication[]) => Promise<void>;
}

const EMPTY_FORM: Omit<Medication, 'id'> = {
  name: '',
  dosage: '',
  frequency: 'Once daily',
  timing: {
    morning: true,
    afternoon: false,
    night: false,
    beforeFood: false
  },
  startDate: new Date().toISOString().split('T')[0],
  prescribedBy: '',
  reason: '',
  status: 'active'
};

export default function MedicationsList({
  medications,
  profileName,
  onSaveMedications
}: MedicationsListProps) {
  const [filter, setFilter] = useState<'all' | 'active' | 'paused' | 'discontinued'>('active');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Medication, 'id'>>(EMPTY_FORM);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const canEdit = typeof onSaveMedications === 'function';

  const activeCount = medications.filter((m) => m.status === 'active').length;
  const pausedCount = medications.filter((m) => m.status === 'paused').length;
  const discontinuedCount = medications.filter((m) => m.status === 'discontinued').length;

  const visibleMeds =
    filter === 'all' ? medications : medications.filter((m) => m.status === filter);

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      startDate: new Date().toISOString().split('T')[0],
      timing: { morning: true, afternoon: false, night: false, beforeFood: false }
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const openEditModal = (med: Medication) => {
    setEditingId(med.id);
    setForm({
      name: med.name,
      dosage: med.dosage,
      frequency: med.frequency,
      timing: { ...med.timing },
      startDate: med.startDate || new Date().toISOString().split('T')[0],
      prescribedBy: med.prescribedBy,
      reason: med.reason,
      status: med.status
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSaveMedications) return;

    if (!form.name.trim()) {
      setErrorMsg('Please enter the medication name.');
      return;
    }
    if (!form.dosage.trim()) {
      setErrorMsg('Please enter the dosage (e.g. 500 mg, 1 tablet).');
      return;
    }

    setIsSaving(true);
    setErrorMsg('');
    try {
      const cleaned: Omit<Medication, 'id'> = {
        ...form,
        name: form.name.trim(),
        dosage: form.dosage.trim(),
        frequency: form.frequency.trim() || 'Once daily',
        prescribedBy: form.prescribedBy.trim() || 'Not specified',
        reason: form.reason.trim() || 'Daily prescription'
      };

      let updated: Medication[];
      if (editingId) {
        updated = medications.map((m) => (m.id === editingId ? { ...cleaned, id: editingId } : m));
      } else {
        const newMed: Medication = {
          ...cleaned,
          id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
        };
        updated = [newMed, ...medications];
      }

      await onSaveMedications(updated);
      setIsModalOpen(false);
      setEditingId(null);
    } catch {
      setErrorMsg('Failed to save medication. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (med: Medication) => {
    if (!onSaveMedications) return;
    const nextStatus: Medication['status'] = med.status === 'active' ? 'paused' : 'active';
    const updated = medications.map((m) =>
      m.id === med.id ? { ...m, status: nextStatus } : m
    );
    await onSaveMedications(updated);
  };

  const handleDelete = async (id: string) => {
    if (!onSaveMedications) return;
    setIsSaving(true);
    try {
      const updated = medications.filter((m) => m.id !== id);
      await onSaveMedications(updated);
      setConfirmDeleteId(null);
    } finally {
      setIsSaving(false);
    }
  };

  const renderStatusBadge = (status: Medication['status']) => {
    if (status === 'active') {
      return (
        <span className="badge badge-success">
          <CheckCircle2 size={12} /> Active
        </span>
      );
    }
    if (status === 'paused') {
      return (
        <span
          className="badge"
          style={{
            background: 'var(--amber-bg)',
            color: 'var(--amber)',
            border: '1px solid var(--amber-border)'
          }}
        >
          <PauseCircle size={12} /> Paused
        </span>
      );
    }
    return (
      <span
        className="badge"
        style={{
          background: 'var(--rose-bg)',
          color: 'var(--rose)',
          border: '1px solid var(--rose-border)'
        }}
      >
        <Ban size={12} /> Discontinued
      </span>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header Bar */}
      <div
        style={{
          background: 'var(--bg-card-subtle)',
          padding: '18px 20px',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px'
        }}
      >
        <div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Daily Medications {profileName ? `• ${profileName}` : ''} ({activeCount} active)
          </h3>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Permanently synced per profile with mealtime dosage schedule &amp; clinical indications.
          </p>
        </div>

        {canEdit && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={openAddModal}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Plus size={16} /> Add Medication
          </button>
        )}
      </div>

      {/* Status Filter Pills */}
      <div className="timeline-filter-pills" style={{ gap: '8px' }}>
        <button
          type="button"
          className={`timeline-pill-btn ${filter === 'active' ? 'active' : ''}`}
          onClick={() => setFilter('active')}
        >
          Active ({activeCount})
        </button>
        <button
          type="button"
          className={`timeline-pill-btn ${filter === 'paused' ? 'active' : ''}`}
          onClick={() => setFilter('paused')}
        >
          Paused ({pausedCount})
        </button>
        <button
          type="button"
          className={`timeline-pill-btn ${filter === 'discontinued' ? 'active' : ''}`}
          onClick={() => setFilter('discontinued')}
        >
          Discontinued ({discontinuedCount})
        </button>
        <button
          type="button"
          className={`timeline-pill-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({medications.length})
        </button>
      </div>

      {/* Medications Grid */}
      {visibleMeds.length === 0 ? (
        <div
          style={{
            padding: '40px 20px',
            textAlign: 'center',
            background: 'var(--bg-card-subtle)',
            borderRadius: 'var(--radius-lg)',
            border: '1px dashed var(--border-medium)',
            color: 'var(--text-muted)'
          }}
        >
          <Pill size={32} style={{ opacity: 0.45, marginBottom: '8px' }} />
          <p style={{ fontSize: '0.95rem', fontWeight: 600 }}>
            No {filter === 'all' ? '' : `${filter} `}medications recorded for this profile.
          </p>
          {canEdit && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={openAddModal}
              style={{ marginTop: '14px' }}
            >
              <Plus size={16} /> Add First Medication
            </button>
          )}
        </div>
      ) : (
        <div className="medication-grid" id="medications-grid">
          {visibleMeds.map((med) => (
            <div key={med.id} className="medication-card" id={`med-card-${med.id}`}>
              <div className="med-header">
                <div style={{ minWidth: 0 }}>
                  <h4 className="med-name">{med.name}</h4>
                  <div className="med-dose">
                    {med.dosage} • {med.frequency}
                  </div>
                </div>
                {renderStatusBadge(med.status)}
              </div>

              {/* Timing Pills Bar */}
              <div className="med-timing-bar" style={{ flexWrap: 'wrap', gap: '6px' }}>
                <span className={`timing-pill ${med.timing.morning ? 'active' : 'inactive'}`}>
                  ☀️ Morning
                </span>
                <span className={`timing-pill ${med.timing.afternoon ? 'active' : 'inactive'}`}>
                  🌤️ Afternoon
                </span>
                <span className={`timing-pill ${med.timing.night ? 'active' : 'inactive'}`}>
                  🌙 Night
                </span>
                <span
                  style={{
                    fontSize: '0.78rem',
                    color: 'var(--text-muted)',
                    marginLeft: 'auto',
                    fontWeight: 600
                  }}
                >
                  {med.timing.beforeFood ? 'Before Meal' : 'After Meal'}
                </span>
              </div>

              {/* Clinical reason & prescribed doctor */}
              <div
                style={{
                  fontSize: '0.86rem',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px'
                }}
              >
                <div>
                  <strong>Indication:</strong> {med.reason}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Prescribed by <strong>{med.prescribedBy}</strong>
                  {med.startDate && (
                    <>
                      {' '}• Since{' '}
                      {new Date(med.startDate).toLocaleDateString('en-IN', {
                        month: 'short',
                        year: 'numeric'
                      })}
                    </>
                  )}
                </div>
              </div>

              {/* CRUD Action Bar */}
              {canEdit && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    paddingTop: '12px',
                    marginTop: '4px',
                    borderTop: '1px solid var(--border-subtle)',
                    flexWrap: 'wrap'
                  }}
                >
                  {confirmDeleteId === med.id ? (
                    <>
                      <span
                        style={{
                          fontSize: '0.8rem',
                          color: 'var(--rose)',
                          fontWeight: 600,
                          marginRight: 'auto'
                        }}
                      >
                        Delete permanently?
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '5px 12px', fontSize: '0.8rem' }}
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={isSaving}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="btn"
                        style={{
                          padding: '5px 12px',
                          fontSize: '0.8rem',
                          background: 'var(--rose)',
                          color: '#fff',
                          borderRadius: 'var(--radius-sm)'
                        }}
                        onClick={() => handleDelete(med.id)}
                        disabled={isSaving}
                      >
                        Delete
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{
                          padding: '5px 12px',
                          fontSize: '0.8rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px'
                        }}
                        onClick={() => openEditModal(med)}
                      >
                        <Pencil size={13} /> Edit
                      </button>
                      {med.status !== 'discontinued' && (
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '5px 12px', fontSize: '0.8rem' }}
                          onClick={() => handleToggleStatus(med)}
                        >
                          {med.status === 'active' ? 'Pause' : 'Resume'}
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{
                          padding: '5px 10px',
                          fontSize: '0.8rem',
                          color: 'var(--rose)',
                          marginLeft: 'auto',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                        onClick={() => setConfirmDeleteId(med.id)}
                        aria-label={`Delete ${med.name}`}
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Medication Modal */}
      {isModalOpen && (
        <div
          className="modal-overlay"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(6px)',
            zIndex: 1200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }}
          onClick={() => !isSaving && setIsModalOpen(false)}
        >
          <div
            className="modal-card"
            style={{
              width: '100%',
              maxWidth: '520px',
              background: 'var(--bg-card)',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-xl)',
              display: 'flex',
              flexDirection: 'column',
              maxHeight: '92vh',
              overflow: 'hidden'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: '18px 22px',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                {editingId ? 'Edit Medication' : 'Add Daily Medication'}
              </h3>
              <button
                type="button"
                onClick={() => !isSaving && setIsModalOpen(false)}
                aria-label="Close"
                style={{ color: 'var(--text-muted)', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="modal-body"
              style={{
                padding: '18px 22px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                overflowY: 'auto'
              }}
            >
              {errorMsg && (
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--rose-bg)',
                    border: '1px solid var(--rose-border)',
                    color: 'var(--rose)',
                    fontSize: '0.86rem',
                    fontWeight: 600
                  }}
                >
                  {errorMsg}
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>Medication Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Metformin, Vitamin D3"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div
                className="form-grid"
                style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>Dosage *</label>
                  <input
                    type="text"
                    placeholder="e.g. 500 mg / 1 Tab"
                    value={form.dosage}
                    onChange={(e) => setForm({ ...form, dosage: e.target.value })}
                    required
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>Frequency</label>
                  <input
                    type="text"
                    placeholder="e.g. Twice daily"
                    value={form.frequency}
                    onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>Schedule Timings</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {(['morning', 'afternoon', 'night'] as const).map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className={`timing-pill ${form.timing[slot] ? 'active' : 'inactive'}`}
                      onClick={() =>
                        setForm({
                          ...form,
                          timing: { ...form.timing, [slot]: !form.timing[slot] }
                        })
                      }
                      style={{ cursor: 'pointer', padding: '7px 14px', fontSize: '0.84rem' }}
                    >
                      {slot === 'morning'
                        ? '☀️ Morning'
                        : slot === 'afternoon'
                          ? '🌤️ Afternoon'
                          : '🌙 Night'}
                    </button>
                  ))}
                </div>
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '0.85rem',
                    marginTop: '4px',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={form.timing.beforeFood}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        timing: { ...form.timing, beforeFood: e.target.checked }
                      })
                    }
                  />
                  Take before meal (empty stomach)
                </label>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  Indication / Reason
                </label>
                <input
                  type="text"
                  placeholder="e.g. Blood sugar control, Pain relief"
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                />
              </div>

              <div
                className="form-grid"
                style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>Prescribed By</label>
                  <input
                    type="text"
                    placeholder="Dr. Name"
                    value={form.prescribedBy}
                    onChange={(e) => setForm({ ...form, prescribedBy: e.target.value })}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>Start Date</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>Status</label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as Medication['status'] })
                  }
                >
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="discontinued">Discontinued</option>
                </select>
              </div>

              <div
                className="modal-footer"
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '10px',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--border-subtle)',
                  marginTop: '4px'
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSaving}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSaving}>
                  {isSaving
                    ? 'Saving...'
                    : editingId
                      ? 'Save Changes'
                      : 'Add Medication'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
