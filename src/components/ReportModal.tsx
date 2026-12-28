'use client';

import React, { useState, useEffect } from 'react';
import { MedicalReport, TimelineEvent } from '@/types';
import {
  X,
  Download,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ExternalLink,
  Check,
  FileText,
  Pencil,
  Trash2
} from 'lucide-react';

function formatDisplayDate(dateStr: string): string {
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (isoMatch) {
    const d = new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  const parsed = Date.parse(dateStr);
  if (!Number.isNaN(parsed)) {
    return new Date(parsed).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  return dateStr;
}

interface ReportModalProps {
  report: MedicalReport | null;
  event?: TimelineEvent | null;
  onClose: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function ReportModal({ report, event = null, onClose, onEdit, onDelete }: ReportModalProps) {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [copied, setCopied] = useState<boolean>(false);
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [showNotesPopup, setShowNotesPopup] = useState<boolean>(false);

  const isOpen = Boolean(report || event);

  useEffect(() => {
    setZoomLevel(1);
    setConfirmDelete(false);
    setShowNotesPopup(false);
  }, [report, event]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showNotesPopup) {
          setShowNotesPopup(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, showNotesPopup]);

  if (!isOpen) return null;

  const displayTitle = event?.title || report?.title || 'Medical Entry';
  const displayHospital = event?.hospitalOrClinic || report?.hospitalOrLab || '';
  const displayDoctor = event?.doctorName || report?.doctorName || '';
  const displayDate = event?.date || report?.date || '';
  const displayNotes = event?.adviceNotes || event?.diagnosis || report?.summary || '';
  const displayCategory = event?.categoryLabel || '';

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.25, 2.5));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.25, 0.5));
  const handleResetZoom = () => setZoomLevel(1);

  const handleCopyLink = () => {
    if (!report) return;
    const fullUrl =
      report.fileUrl.startsWith('http') || report.fileUrl.startsWith('data:')
        ? report.fileUrl
        : window.location.origin + report.fileUrl;
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isPdf = report ? (report.fileType === 'pdf' || report.fileUrl.toLowerCase().includes('.pdf')) : false;

  const metaParts: string[] = [];
  if (displayCategory) metaParts.push(displayCategory);
  if (displayHospital) metaParts.push(displayHospital);
  if (displayDoctor) metaParts.push(`By ${displayDoctor}`);
  if (displayDate) metaParts.push(formatDisplayDate(displayDate));

  return (
    <div className="modal-overlay" onClick={onClose} id="report-modal-overlay">
      <div
        className="modal-content"
        style={{
          maxWidth: '1120px',
          width: '96vw',
          height: '92vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
        id="report-modal-dialog"
      >
        {/* Slim Header */}
        <div className="modal-header" style={{ padding: '12px 18px', flexShrink: 0 }}>
          <div className="modal-title-group" style={{ minWidth: 0 }}>
            <h3 style={{ fontSize: '1.05rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {displayTitle}
            </h3>
            {metaParts.length > 0 && (
              <p style={{ fontSize: '0.78rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {metaParts.join(' • ')}
              </p>
            )}
          </div>
          <button
            type="button"
            className="btn-icon-only"
            onClick={onClose}
            aria-label="Close entry preview"
            id="modal-close-btn"
          >
            <X size={20} />
          </button>
        </div>

        {/* Full-Height File Viewer Body */}
        <div
          className="modal-body"
          style={{
            padding: '10px',
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          {/* Viewer Frame */}
          {report ? (
            <div
              className="report-viewer-frame"
              id="report-interactive-frame"
              style={{
                flex: 1,
                minHeight: 0,
                height: '100%',
                borderRadius: 'var(--radius-md)',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              {!isPdf && (
                <div style={{
                  position: 'absolute',
                  top: '14px',
                  right: '14px',
                  zIndex: 10,
                  display: 'flex',
                  gap: '6px',
                  background: 'rgba(15, 23, 42, 0.85)',
                  backdropFilter: 'blur(12px)',
                  padding: '6px 10px',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-md)'
                }}>
                  <button
                    type="button"
                    onClick={handleZoomIn}
                    style={{ color: '#fff', padding: '4px' }}
                    title="Zoom In"
                    id="zoom-in-btn"
                  >
                    <ZoomIn size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={handleZoomOut}
                    style={{ color: '#fff', padding: '4px' }}
                    title="Zoom Out"
                    id="zoom-out-btn"
                  >
                    <ZoomOut size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={handleResetZoom}
                    style={{ color: '#fff', padding: '4px' }}
                    title="Reset Zoom"
                    id="zoom-reset-btn"
                  >
                    <RotateCcw size={18} />
                  </button>
                  <span style={{ color: '#cbd5e1', fontSize: '0.78rem', alignSelf: 'center', marginLeft: '6px', fontWeight: 600 }}>
                    {Math.round(zoomLevel * 100)}%
                  </span>
                </div>
              )}

              {isPdf ? (
                <iframe
                  src={`${report.fileUrl}#view=FitH`}
                  title={displayTitle}
                  width="100%"
                  height="100%"
                  style={{ border: 'none', width: '100%', height: '100%' }}
                />
              ) : (
                <div style={{ overflow: 'auto', width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: '12px' }}>
                  <img
                    src={report.fileUrl}
                    alt={displayTitle}
                    style={{
                      transform: `scale(${zoomLevel})`,
                      transformOrigin: 'top center',
                      transition: 'transform 0.15s ease-out',
                      maxWidth: '100%',
                      borderRadius: 'var(--radius-md)',
                      boxShadow: '0 8px 30px rgba(0, 0, 0, 0.4)'
                    }}
                  />
                </div>
              )}
            </div>
          ) : (
            <div style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '36px 20px',
              textAlign: 'center',
              background: 'var(--bg-ice)',
              border: '1px dashed var(--border-medium)',
              borderRadius: 'var(--radius-lg)',
              color: 'var(--text-muted)'
            }}>
              <FileText size={36} style={{ margin: '0 auto 10px auto', opacity: 0.6 }} />
              <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                No report file attached to this entry
              </div>
              <div style={{ fontSize: '0.82rem', marginTop: '4px' }}>
                Click &quot;Edit&quot; below if you want to upload a PDF or photo for this entry.
              </div>
            </div>
          )}
        </div>

        {/* Compact Modal Footer */}
        <div className="modal-footer" style={{ padding: '10px 18px', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginRight: 'auto', flexWrap: 'wrap' }}>
            {(displayNotes || (report?.keyValues && report.keyValues.length > 0)) && (
              <button
                type="button"
                onClick={() => setShowNotesPopup(true)}
                className="btn btn-secondary"
                id="notes-summary-btn"
                style={{
                  color: 'var(--primary)',
                  borderColor: 'var(--border-focus)',
                  background: 'var(--primary-subtle)'
                }}
              >
                <FileText size={16} />
                <span>Notes &amp; Summary</span>
              </button>
            )}
            {onEdit && (
              <button
                type="button"
                onClick={onEdit}
                className="btn btn-secondary"
                id="edit-report-entry-btn"
              >
                <Pencil size={16} />
                <span>Edit</span>
              </button>
            )}
            {onDelete && !confirmDelete && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="btn btn-secondary"
                id="delete-report-entry-btn"
                style={{
                  color: 'var(--rose)',
                  borderColor: 'var(--rose-border)',
                  background: 'var(--rose-bg)'
                }}
              >
                <Trash2 size={16} />
                <span>Delete</span>
              </button>
            )}
            {onDelete && confirmDelete && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--rose)' }}>
                  Delete this entry?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDelete(false);
                    onDelete();
                  }}
                  className="btn btn-secondary"
                  id="confirm-delete-entry-btn"
                  style={{
                    color: '#fff',
                    borderColor: 'var(--rose)',
                    background: 'var(--rose)',
                    padding: '6px 12px',
                    fontSize: '0.8rem'
                  }}
                >
                  Yes, Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="btn btn-secondary"
                  id="cancel-delete-entry-btn"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {report && (
            <>
              <button
                type="button"
                onClick={handleCopyLink}
                className="btn btn-secondary"
                id="copy-report-link-btn"
              >
                {copied ? <Check size={16} color="var(--emerald)" /> : <ExternalLink size={16} />}
                <span>{copied ? 'Link Copied!' : 'Copy Direct Link'}</span>
              </button>

              <a
                href={report.fileUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                id="download-report-btn"
              >
                <Download size={16} />
                <span>Download Report</span>
              </a>
            </>
          )}
        </div>
      </div>

      {/* Notes & Summary Popup */}
      {showNotesPopup && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(6px)',
            zIndex: 1300,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }}
          onClick={(e) => {
            e.stopPropagation();
            setShowNotesPopup(false);
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '520px',
              background: 'var(--bg-card)',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-xl)',
              overflow: 'hidden'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={18} color="var(--primary)" />
                <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Notes &amp; Summary
                </h4>
              </div>
              <button
                type="button"
                className="btn-icon-only"
                onClick={() => setShowNotesPopup(false)}
                aria-label="Close notes popup"
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '18px 20px', maxHeight: '65vh', overflowY: 'auto' }}>
              {metaParts.length > 0 && (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                  {metaParts.join(' • ')}
                </div>
              )}
              <div
                style={{
                  fontSize: '0.95rem',
                  color: 'var(--text-primary)',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-wrap'
                }}
              >
                {displayNotes || 'No additional notes recorded.'}
              </div>

              {report?.keyValues && report.keyValues.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '14px' }}>
                  {report.keyValues.map((kv, i) => (
                    <div
                      key={i}
                      style={{
                        padding: '5px 12px',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        background: kv.isAbnormal ? 'var(--amber-bg)' : 'var(--bg-card-subtle)',
                        color: kv.isAbnormal ? 'var(--amber)' : 'var(--text-primary)',
                        border: kv.isAbnormal ? '1px solid var(--amber-border)' : '1px solid var(--border-subtle)'
                      }}
                    >
                      {kv.label}: <strong>{kv.value}</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div
              style={{
                padding: '12px 20px',
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                justifyContent: 'flex-end'
              }}
            >
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowNotesPopup(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
