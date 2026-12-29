'use client';

import React, { useState, useRef, useEffect } from 'react';
import { X, Plus, Loader2, FileText, Camera, AlertCircle, Eye, Trash2 } from 'lucide-react';
import { TimelineEvent, MedicalReport, ReportCategory } from '@/types';
import { uploadReportFile } from '@/lib/storage';
import DeletePinModal from '@/components/DeletePinModal';

interface AddEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddEvent: (event: TimelineEvent, report?: MedicalReport) => Promise<void> | void;
  onUpdateEvent?: (event: TimelineEvent, report?: MedicalReport) => Promise<void> | void;
  onDeleteAttachedReport?: (reportId: string) => Promise<void> | void;
  editingEvent?: TimelineEvent | null;
  existingReports?: MedicalReport[];
  categories?: { id: string; label: string; icon: string }[];
}

export default function AddEventModal({
  isOpen,
  onClose,
  onAddEvent,
  onUpdateEvent,
  onDeleteAttachedReport,
  editingEvent = null,
  existingReports = [],
  categories = []
}: AddEventModalProps) {
  const selectableCategories = categories.filter((c) => c.id !== 'all');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(selectableCategories[0]?.id || '');
  const [doctorName, setDoctorName] = useState('');
  const [hospitalOrClinic, setHospitalOrClinic] = useState('');
  const [notes, setNotes] = useState('');
  const [hasFollowup, setHasFollowup] = useState(false);
  const [nextFollowupDate, setNextFollowupDate] = useState('');

  const [file, setFile] = useState<File | null>(null);
  const [pendingDeleteReport, setPendingDeleteReport] = useState<MedicalReport | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const pdfInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const wasOpenRef = useRef(false);
  const lastEditIdRef = useRef<string | null>(null);

  const clearFileInputs = () => {
    setFile(null);
    if (pdfInputRef.current) pdfInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    const editTargetChanged = isOpen && (editingEvent?.id ?? null) !== lastEditIdRef.current;
    wasOpenRef.current = isOpen;

    if (!isOpen) {
      lastEditIdRef.current = null;
      return;
    }

    if (!justOpened && !editTargetChanged) {
      return;
    }

    lastEditIdRef.current = editingEvent?.id ?? null;
    setErrorMsg('');
    setUploadStatus('');
    setIsSubmitting(false);

    const valid = categories.filter((c) => c.id !== 'all');

    if (editingEvent) {
      setTitle(editingEvent.title || '');
      const isFollowup = editingEvent.eventType === 'followup' || Boolean(editingEvent.nextFollowupDate);
      setHasFollowup(isFollowup);
      if (isFollowup) {
        setNextFollowupDate(editingEvent.nextFollowupDate || editingEvent.date || '');
        setDate(editingEvent.date || new Date().toISOString().split('T')[0]);
      } else {
        setDate(editingEvent.date || new Date().toISOString().split('T')[0]);
        setNextFollowupDate('');
      }
      setDoctorName(editingEvent.doctorName || '');
      setHospitalOrClinic(editingEvent.hospitalOrClinic || '');
      setNotes(editingEvent.adviceNotes || editingEvent.diagnosis || '');
      if (editingEvent.categoryId && valid.some((c) => c.id === editingEvent.categoryId)) {
        setSelectedCategory(editingEvent.categoryId);
      } else if (valid.length > 0) {
        setSelectedCategory(valid[0].id);
      }
      clearFileInputs();
    } else {
      setTitle('');
      setDate(new Date().toISOString().split('T')[0]);
      setDoctorName('');
      setHospitalOrClinic('');
      setNotes('');
      setHasFollowup(false);
      setNextFollowupDate('');
      if (valid.length > 0) {
        setSelectedCategory(valid[0].id);
      }
      clearFileInputs();
    }
  }, [isOpen, editingEvent, categories]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMsg('');

    const chosenCat = selectableCategories.find((c) => c.id === selectedCategory) || selectableCategories[0];
    if (!chosenCat) {
      setErrorMsg('Please add at least one category in Settings before creating an entry.');
      return;
    }

    const effectiveDate = hasFollowup ? nextFollowupDate : date;
    if (!effectiveDate) {
      setErrorMsg(hasFollowup ? 'Please choose a follow-up date.' : 'Please choose a visit date.');
      return;
    }

    setIsSubmitting(true);

    try {
      const attachedReportIds: string[] = editingEvent ? [...(editingEvent.attachedReportIds || [])] : [];
      let newReport: MedicalReport | undefined;

      const effectiveTitle = title.trim() || chosenCat.label || 'Medical Event';

      if (file) {
        setUploadStatus('Uploading document...');
        const uploadRes = await uploadReportFile(file, chosenCat.label);
        if (!uploadRes) {
          setErrorMsg('Failed to upload the selected file. Please try again.');
          setIsSubmitting(false);
          setUploadStatus('');
          return;
        }
        const reportId = `rep-${Date.now()}`;
        newReport = {
          id: reportId,
          title: `${effectiveTitle} - Report`,
          category: chosenCat.id as ReportCategory,
          date: effectiveDate,
          doctorName: doctorName.trim(),
          hospitalOrLab: hospitalOrClinic.trim() || 'Clinic / Diagnostics',
          fileUrl: uploadRes.url,
          fileType: uploadRes.fileType,
          summary: notes.trim() || `Uploaded medical report for ${effectiveTitle}`,
          tags: [chosenCat.label]
        };
        attachedReportIds.unshift(reportId);
      }

      setUploadStatus('Saving entry...');

      const newEvent: TimelineEvent = {
        ...(editingEvent || {}),
        id: editingEvent ? editingEvent.id : `time-${Date.now()}`,
        date: effectiveDate,
        title: effectiveTitle,
        eventType: hasFollowup ? 'followup' : 'consultation',
        categoryId: chosenCat.id,
        categoryLabel: chosenCat.label,
        doctorName: doctorName.trim(),
        specialty: chosenCat.label,
        hospitalOrClinic: hospitalOrClinic.trim() || '',
        symptoms: '',
        diagnosis: '',
        adviceNotes: notes.trim(),
        prescriptionsGiven: [],
        attachedReportIds,
        nextFollowupDate: hasFollowup && nextFollowupDate ? nextFollowupDate : undefined
      };

      if (editingEvent && onUpdateEvent) {
        await onUpdateEvent(newEvent, newReport);
      } else {
        await onAddEvent(newEvent, newReport);
      }

      clearFileInputs();
      onClose();
    } catch (err) {
      console.error('Error saving medical event:', err);
      setErrorMsg('Could not save entry. Please try again.');
    } finally {
      setIsSubmitting(false);
      setUploadStatus('');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} id="add-event-modal-backdrop">
      <div
        className="modal-content"
        style={{ maxWidth: '680px', maxHeight: '92vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--primary-light)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Plus size={22} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                {editingEvent ? 'Edit Medical Event & Reports' : 'Add New Medical Event & Reports'}
              </h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Record doctor consultation, lab tests, prescriptions or follow-ups
              </p>
            </div>
          </div>

          <button type="button" className="btn-icon-only" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="add-event-form">
          <div className="modal-body add-event-body">
            {errorMsg && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--rose-bg)',
                border: '1px solid var(--rose-border)',
                color: 'var(--rose)',
                fontSize: '0.84rem',
                fontWeight: 600
              }}>
                <AlertCircle size={16} />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Small Follow-up Toggle at Top */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                Follow-up
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={hasFollowup}
                onClick={() => {
                  const next = !hasFollowup;
                  setHasFollowup(next);
                  if (!next) setNextFollowupDate('');
                }}
                id="toggle-followup"
                style={{
                  width: '38px',
                  height: '22px',
                  borderRadius: '999px',
                  border: 'none',
                  background: hasFollowup ? 'var(--primary)' : 'var(--border-medium)',
                  position: 'relative',
                  cursor: 'pointer',
                  transition: 'background 0.2s ease',
                  padding: 0,
                  flexShrink: 0
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    top: '3px',
                    left: hasFollowup ? '19px' : '3px',
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    background: '#fff',
                    transition: 'left 0.2s ease',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                  }}
                />
              </button>
            </div>

            {/* Event Title & Date */}
            <div className="add-event-row-2">
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
                  EVENT / VISIT TITLE
                </label>
                <input
                  type="text"
                  placeholder="Optional — defaults to selected category"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  style={{ width: '100%', marginTop: '6px' }}
                  id="input-event-title"
                />
              </div>

              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
                  {hasFollowup ? 'FOLLOW-UP DATE *' : 'VISIT DATE *'}
                </label>
                {hasFollowup ? (
                  <input
                    type="date"
                    required
                    value={nextFollowupDate}
                    onChange={(e) => setNextFollowupDate(e.target.value)}
                    style={{ width: '100%', marginTop: '6px' }}
                    id="input-next-followup"
                  />
                ) : (
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    style={{ width: '100%', marginTop: '6px' }}
                    id="input-event-date"
                  />
                )}
              </div>
            </div>

            {/* Category & Doctor */}
            <div className="add-event-row-3">
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
                  CATEGORY *
                </label>
                <select
                  required
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  style={{ width: '100%', marginTop: '6px' }}
                  id="select-event-type"
                >
                  {selectableCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
                  DOCTOR NAME
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dr. Rajesh Sharma"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  style={{ width: '100%', marginTop: '6px' }}
                  id="input-doctor-name"
                />
              </div>

              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
                  HOSPITAL / CLINIC
                </label>
                <input
                  type="text"
                  placeholder="e.g. Max Super Speciality"
                  value={hospitalOrClinic}
                  onChange={(e) => setHospitalOrClinic(e.target.value)}
                  style={{ width: '100%', marginTop: '6px' }}
                  id="input-hospital"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
                NOTES
              </label>
              <textarea
                rows={3}
                placeholder="Add any diagnosis, symptoms, doctor's advice, or medicines..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                style={{ width: '100%', marginTop: '6px', resize: 'vertical' }}
                id="input-notes"
              />
            </div>

            {/* Two Simple Upload Buttons: PDF/File & Camera */}
            <div className="add-event-upload-box">
              <div className="add-event-upload-actions">
                <input
                  ref={pdfInputRef}
                  type="file"
                  accept=".pdf,image/*"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  style={{ display: 'none' }}
                  id="input-file-upload"
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  style={{ display: 'none' }}
                  id="input-camera-upload"
                />

                <button
                  type="button"
                  className="btn btn-secondary add-event-upload-btn"
                  onClick={() => pdfInputRef.current?.click()}
                  id="btn-upload-pdf"
                >
                  <FileText size={15} />
                  <span>{editingEvent ? 'Replace / Add File' : 'Upload PDF / File'}</span>
                </button>

                <button
                  type="button"
                  className="btn btn-secondary add-event-upload-btn"
                  onClick={() => cameraInputRef.current?.click()}
                  id="btn-take-photo"
                >
                  <Camera size={15} />
                  <span>Take Photo</span>
                </button>
              </div>

              {editingEvent && existingReports.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '10px' }}>
                  {existingReports.map((rep) => (
                    <div
                      key={rep.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-subtle)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                        <FileText size={16} color="var(--primary)" style={{ flexShrink: 0 }} />
                        <span
                          style={{
                            fontSize: '0.84rem',
                            fontWeight: 600,
                            color: 'var(--text-primary)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {rep.title}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                        <a
                          href={rep.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary"
                          style={{
                            padding: '5px 12px',
                            fontSize: '0.78rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            color: 'var(--primary)',
                            borderColor: 'var(--border-focus)'
                          }}
                        >
                          <Eye size={14} /> View
                        </a>
                        {onDeleteAttachedReport && (
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => setPendingDeleteReport(rep)}
                            style={{
                              padding: '5px 10px',
                              fontSize: '0.78rem',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              color: 'var(--rose)',
                              borderColor: 'var(--rose-border)',
                              background: 'var(--rose-bg)'
                            }}
                            aria-label={`Delete ${rep.title}`}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {file && (
                <div style={{
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: 'var(--emerald)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <span>Selected: {file.name}</span>
                  <button
                    type="button"
                    onClick={clearFileInputs}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--rose)',
                      cursor: 'pointer',
                      fontSize: '0.78rem',
                      fontWeight: 700
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
              id="btn-submit-event"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>{uploadStatus || 'Saving...'}</span>
                </>
              ) : (
                <>
                  <Plus size={16} />
                  <span>{editingEvent ? 'Save Changes' : 'Save Record & Reports'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* 4-Digit PIN Gate for Attached File Deletion */}
      <DeletePinModal
        isOpen={Boolean(pendingDeleteReport)}
        title="Delete Attached File"
        itemName={pendingDeleteReport?.title}
        onCancel={() => setPendingDeleteReport(null)}
        onConfirm={async () => {
          if (pendingDeleteReport && onDeleteAttachedReport) {
            await onDeleteAttachedReport(pendingDeleteReport.id);
          }
          setPendingDeleteReport(null);
        }}
      />
    </div>
  );
}
