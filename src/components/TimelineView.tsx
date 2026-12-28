'use client';

import React, { useState, useMemo } from 'react';
import { TimelineEvent, MedicalReport } from '@/types';
import {
  CalendarDays,
  FileText,
  ChevronRight,
  Clock,
  Sparkles,
  Filter,
  X,
  Check
} from 'lucide-react';

function formatTimelineDate(dateStr: string): string {
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const d = new Date(year, month, day);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  const parsed = Date.parse(dateStr);
  if (!Number.isNaN(parsed)) {
    return new Date(parsed).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  return dateStr;
}

function formatTimelineTime(event: TimelineEvent): string | null {
  if (event.date && event.date.includes('T')) {
    const parsed = Date.parse(event.date);
    if (!Number.isNaN(parsed)) {
      return new Date(parsed).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    }
  }
  const idMatch = /^time-(\d{13})/.exec(event.id || '');
  if (idMatch) {
    return new Date(Number(idMatch[1])).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  }
  return null;
}

interface TimelineViewProps {
  events: TimelineEvent[];
  reports: MedicalReport[];
  onSelectReport?: (report: MedicalReport) => void;
  onSelectEntry?: (event: TimelineEvent, report: MedicalReport | null) => void;
  categories?: { id: string; label: string; icon: string }[];
}

export default function TimelineView({
  events,
  reports,
  onSelectReport,
  onSelectEntry,
  categories = []
}: TimelineViewProps) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterCategories = useMemo(
    () => categories.filter((c) => c.id !== 'all'),
    [categories]
  );

  const reportMap = useMemo(() => {
    const map = new Map<string, MedicalReport>();
    reports.forEach((r) => map.set(r.id, r));
    return map;
  }, [reports]);

  const toggleCategory = (catId: string) => {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  // Filter events by selected categories (multi-select) and sort chronologically (newest first)
  const filteredEvents = useMemo(() => {
    const filtered = selectedCategories.length === 0
      ? [...events]
      : events.filter((ev) => {
          const attachedCats = (ev.attachedReportIds || [])
            .map((id) => reportMap.get(id)?.category)
            .filter(Boolean) as string[];

          return selectedCategories.some((catId) => {
            if (ev.categoryId === catId) return true;
            if (ev.categoryTag === catId) return true;
            if (attachedCats.includes(catId)) return true;

            const catObj = filterCategories.find((c) => c.id === catId);
            if (catObj) {
              const labelLower = catObj.label.toLowerCase();
              if (ev.categoryLabel?.toLowerCase() === labelLower) return true;
              if (ev.title.toLowerCase().includes(labelLower)) return true;
            }
            return false;
          });
        });

    return filtered.sort((a, b) => {
      const timeA = Date.parse(a.date) || 0;
      const timeB = Date.parse(b.date) || 0;
      return timeB - timeA;
    });
  }, [events, selectedCategories, reportMap, filterCategories]);

  const handleOpenEntry = (event: TimelineEvent) => {
    const linkedReport =
      event.attachedReportIds && event.attachedReportIds.length > 0
        ? reportMap.get(event.attachedReportIds[0]) || null
        : null;

    if (onSelectEntry) {
      onSelectEntry(event, linkedReport);
      return;
    }

    if (linkedReport && onSelectReport) {
      onSelectReport(linkedReport);
    }
  };

  // Dedicated SVG Icons matching Image 1
  const renderCardIcon = (event: TimelineEvent) => {
    const title = event.title.toLowerCase();
    const theme = event.colorTheme;

    if (title.includes('biopsy') || theme === 'purple') {
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 2v4" />
          <path d="M12 18v4" />
          <path d="M4.93 4.93l2.83 2.83" />
          <path d="M16.24 16.24l2.83 2.83" />
          <path d="M2 12h4" />
          <path d="M18 12h4" />
        </svg>
      );
    }
    if (title.includes('wbrt') || theme === 'mint') {
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2a8 8 0 0 0-8 8c0 4.42 4 8 8 12 4-4 8-7.58 8-12a8 8 0 0 0-8-8z" />
          <circle cx="12" cy="10" r="3" />
          <path d="M7 10h.01" />
          <path d="M17 10h.01" />
        </svg>
      );
    }
    if (title.includes('chemo') || theme === 'pink') {
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="6" y="5" width="12" height="14" rx="4" />
          <path d="M10 2h4" />
          <path d="M12 2v3" />
          <line x1="9" y1="12" x2="15" y2="12" />
        </svg>
      );
    }
    if (title.includes('pet') || theme === 'blue') {
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="M21 15l-5-5L5 21" />
        </svg>
      );
    }
    if (title.includes('ct scan') || theme === 'cyan') {
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4" />
          <line x1="12" y1="3" x2="12" y2="7" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      );
    }
    if (title.includes('surgical') || theme === 'lavender') {
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 19l7-7 3 3-7 7-3-3z" />
          <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
          <path d="M2 2l7.586 7.586" />
          <circle cx="11" cy="11" r="2" />
        </svg>
      );
    }
    if (title.includes('mri') || theme === 'rose') {
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v8" />
          <path d="M8 12h8" />
          <path d="M5 5l14 14" />
        </svg>
      );
    }
    // Plan / Notes / Amber
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
        <path d="M9 12h6" />
        <path d="M9 16h6" />
      </svg>
    );
  };

  return (
    <div className="treatment-timeline-container" id="treatment-timeline-root">
      {/* Top Header Card matching Image 1 */}
      <div className="timeline-header-row">
        <div className="timeline-title-group">
          <div className="timeline-calendar-icon-box">
            <CalendarDays size={26} color="#2563eb" />
          </div>
          <div>
            <h2 className="timeline-main-heading">Treatment Timeline</h2>
            <p className="timeline-sub-heading">Complete journey of your mom&apos;s treatment at a glance</p>
          </div>
        </div>

        {/* Single Filters Button */}
        <button
          type="button"
          className={`btn ${selectedCategories.length > 0 ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setIsFilterOpen(true)}
          id="timeline-filters-btn"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
        >
          <Filter size={16} />
          <span>
            Filters{selectedCategories.length > 0 ? ` (${selectedCategories.length})` : ''}
          </span>
        </button>
      </div>

      {/* Filters Popup Modal */}
      {isFilterOpen && (
        <div className="modal-overlay" onClick={() => setIsFilterOpen(false)} id="timeline-filters-modal">
          <div
            className="modal-content"
            style={{ maxWidth: '420px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Filter size={18} color="var(--primary)" />
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800 }}>Filter by Categories</h3>
              </div>
              <button
                type="button"
                className="btn-icon-only"
                onClick={() => setIsFilterOpen(false)}
                aria-label="Close filters"
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {filterCategories.length === 0 ? (
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', margin: 0 }}>
                  No categories found. Add categories in Settings.
                </p>
              ) : (
                filterCategories.map((cat) => {
                  const isChecked = selectedCategories.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-md)',
                        border: isChecked ? '1.5px solid var(--primary)' : '1px solid var(--border-subtle)',
                        background: isChecked ? '#eff6ff' : '#fff',
                        cursor: 'pointer',
                        width: '100%',
                        textAlign: 'left',
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        color: 'var(--text-primary)'
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span>{cat.icon}</span>
                        <span>{cat.label}</span>
                      </span>
                      <span style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '6px',
                        border: isChecked ? 'none' : '1.5px solid var(--border-medium)',
                        background: isChecked ? 'var(--primary)' : '#fff',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {isChecked && <Check size={13} />}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelectedCategories([])}
                disabled={selectedCategories.length === 0}
              >
                Clear All
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setIsFilterOpen(false)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Timeline items list */}
      {filteredEvents.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
          <Clock size={36} style={{ margin: '0 auto 12px auto', opacity: 0.6 }} />
          <h4 style={{ fontWeight: 600, color: 'var(--text-primary)' }}>No treatments in this category</h4>
          <p style={{ fontSize: '0.9rem', marginTop: '4px' }}>Clear filters to view complete journey.</p>
        </div>
      ) : (
        <div className="timeline-body-wrapper">
          {/* Continuous vertical blue spine */}
          <div className="timeline-vertical-spine" />

          <div className="timeline-rows-container">
            {filteredEvents.map((event) => {
              const isFollowup = event.eventType === 'followup' || Boolean(event.nextFollowupDate);
              const theme = isFollowup ? 'amber' : (event.colorTheme || 'blue');
              const hasReport = Boolean(event.attachedReportIds && event.attachedReportIds.length > 0 && reportMap.get(event.attachedReportIds[0]));
              const buttonText = event.reportButtonLabel || (hasReport ? `Reports (${event.attachedReportIds.length})` : 'View Details');
              const subtitleParts = [
                event.categoryLabel || (event.specialty && event.specialty !== 'General' ? event.specialty : ''),
                event.doctorName ? `Dr. ${event.doctorName.replace(/^dr\.?\s*/i, '')}` : ''
              ].filter(Boolean);
              const timeLabel = formatTimelineTime(event);

              return (
                <div key={event.id} className="timeline-entry-row" id={`timeline-entry-${event.id}`}>
                  {/* Left Column: Spine Node Marker + Date */}
                  <div className="timeline-spine-column">
                    <div className={`timeline-node-circle ${isFollowup ? 'followup-node' : ''}`} />
                    <div className="timeline-date-block">
                      <span className="timeline-date-text">{formatTimelineDate(event.date)}</span>
                      {timeLabel && (
                        <span className="timeline-day-label">{timeLabel}</span>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Soft Pastel Colored Card */}
                  <div
                    className={`timeline-pastel-card theme-${theme} ${isFollowup ? 'followup-glow' : ''}`}
                    onClick={() => handleOpenEntry(event)}
                    title="Click to preview entry"
                    id={`timeline-card-${event.id}`}
                  >
                    <div className="timeline-card-left-group">
                      {/* Category Icon Badge */}
                      <div className={`timeline-icon-badge badge-${theme}`}>
                        {renderCardIcon(event)}
                      </div>

                      {/* Main Treatment Details */}
                      <div className="timeline-content-info">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <h3 className="timeline-card-title">{event.title}</h3>
                          {isFollowup && (
                            <span className="followup-badge-pill">
                              <Sparkles size={11} />
                              Follow-up
                            </span>
                          )}
                        </div>
                        {subtitleParts.length > 0 && (
                          <div className="timeline-card-specialty">{subtitleParts.join(' • ')}</div>
                        )}
                      </div>
                    </div>

                    {/* Right-aligned Reports Action Pill Button */}
                    <div className="timeline-card-right-group">
                      <button
                        type="button"
                        className="timeline-action-pill-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenEntry(event);
                        }}
                        id={`btn-open-report-${event.id}`}
                      >
                        <span className="action-pill-label">{buttonText}</span>
                        <FileText size={15} className="action-pill-doc-icon" />
                        <ChevronRight size={16} className="action-pill-chevron" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
