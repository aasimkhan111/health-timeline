'use client';

import React from 'react';
import { MedicalReport } from '@/types';
import { FileText, Calendar, Building, Eye, Download, AlertCircle, ArrowUpRight } from 'lucide-react';

interface ReportsGalleryProps {
  reports: MedicalReport[];
  onSelectReport: (report: MedicalReport) => void;
}

export default function ReportsGallery({ reports, onSelectReport }: ReportsGalleryProps) {
  if (reports.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '80px 24px',
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: 'var(--radius-full)',
          background: 'var(--bg-card-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px auto',
          color: 'var(--text-light)'
        }}>
          <FileText size={32} />
        </div>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>No medical reports found</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginTop: '6px', maxWidth: '420px', margin: '6px auto 0 auto' }}>
          No diagnostic tests or prescriptions match your search query. Try clearing the filters.
        </p>
      </div>
    );
  }

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'blood_test':
        return <span className="badge badge-info">🩸 Blood Test</span>;
      case 'radiology':
        return <span className="badge badge-warning">🩻 Imaging / USG</span>;
      case 'prescription':
        return <span className="badge badge-primary">💊 Prescription</span>;
      case 'cardiac':
        return <span className="badge badge-emergency">🫀 Cardiac / ECG</span>;
      case 'discharge_summary':
        return <span className="badge badge-emergency">🏥 Discharge</span>;
      default:
        return <span className="badge badge-primary">📄 Report</span>;
    }
  };

  return (
    <div className="reports-grid" id="medical-reports-grid">
      {reports.map((report) => {
        const isPdf = report.fileType === 'pdf' || report.fileUrl.endsWith('.pdf');
        const formattedDate = new Date(report.date).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        });

        return (
          <div
            key={report.id}
            className="report-card"
            onClick={() => onSelectReport(report)}
            id={`report-card-${report.id}`}
          >
            {/* Visual Thumbnail */}
            <div className="report-preview-thumb">
              <div className="report-card-badge">{getCategoryBadge(report.category)}</div>
              <div className="report-card-date">{formattedDate}</div>
              
              {isPdf ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', color: 'var(--text-muted)' }}>
                  <FileText size={52} color="var(--primary)" />
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)' }}>PDF Medical Document</span>
                </div>
              ) : (
                <img src={report.fileUrl} alt={report.title} loading="lazy" />
              )}
            </div>

            {/* Card Content */}
            <div className="report-card-body">
              <h4 className="report-card-title">{report.title}</h4>

              <div className="report-doctor-lab">
                <span><strong>Facility:</strong> {report.hospitalOrLab}</span>
                <span><strong>Doctor:</strong> {report.doctorName}</span>
              </div>

              {report.summary && (
                <div className="report-summary-text" title={report.summary}>
                  {report.summary}
                </div>
              )}

              {/* Key Values & Abnormal Flags */}
              {report.keyValues && report.keyValues.length > 0 && (
                <div className="report-key-values">
                  {report.keyValues.slice(0, 3).map((kv, i) => (
                    <span
                      key={i}
                      className={`key-value-tag ${kv.isAbnormal ? 'abnormal' : ''}`}
                    >
                      {kv.label}: <strong>{kv.value}</strong>
                    </span>
                  ))}
                  {report.keyValues.length > 3 && (
                    <span className="key-value-tag">
                      +{report.keyValues.length - 3} more
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Card Footer */}
            <div className="report-card-footer">
              <span style={{ fontSize: '0.86rem', color: 'var(--primary)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Eye size={16} /> 1-Click Fast Preview
              </span>
              <span style={{
                width: '32px',
                height: '32px',
                borderRadius: 'var(--radius-full)',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-muted)'
              }}>
                <ArrowUpRight size={16} />
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
