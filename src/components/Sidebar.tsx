'use client';

import React from 'react';
import Link from 'next/link';
import {
  Activity,
  Calendar,
  CalendarDays,
  FileText,
  Pill,
  Share2,
  Plus,
  Settings
} from 'lucide-react';
import { PatientProfile } from '@/types';
import { ProfileSummary } from '@/lib/storage';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: 'timeline' | 'reports' | 'medications';
  onSelectTab: (tab: 'timeline' | 'reports' | 'medications') => void;
  onOpenAddModal?: () => void;
  onOpenShareModal: () => void;
  patient: PatientProfile;
  reportsCount: number;
  timelineCount: number;
  medicationsCount: number;
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
  onOpenSettings?: () => void;
  reportCategories?: { id: string; label: string; icon: string }[];
  profiles?: ProfileSummary[];
  activeProfileId?: string;
  onSwitchProfile?: (profileId: string) => void;
}

export default function Sidebar({
  isOpen,
  onClose,
  activeTab,
  onSelectTab,
  onOpenAddModal,
  onOpenShareModal,
  patient,
  reportsCount,
  timelineCount,
  medicationsCount,
  selectedCategory,
  onSelectCategory,
  onOpenSettings,
  reportCategories: customReportCategories,
  profiles,
  activeProfileId,
  onSwitchProfile
}: SidebarProps) {
  const reportCategories = customReportCategories ?? [
    { id: 'all', label: 'All Documents', icon: '✨' },
    { id: 'blood_test', label: 'Blood & Lab Tests', icon: '🩸' },
    { id: 'radiology', label: 'Ultrasound / X-Ray', icon: '🩻' },
    { id: 'prescription', label: 'Prescriptions (Rx)', icon: '💊' },
    { id: 'discharge_summary', label: 'Discharge Summaries', icon: '🏥' }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`app-sidebar ${isOpen ? 'sidebar-open' : ''}`} id="main-app-sidebar">
        {/* Top Header */}
        <div className="sidebar-header">
          <Link href="/" className="sidebar-brand">
            <div className="brand-icon">
              <Activity size={22} />
            </div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)', lineHeight: 1.2 }}>
              {patient.name}
            </div>
          </Link>
        </div>

        {/* Action Button: Add Record */}
        {onOpenAddModal && (
          <div style={{ padding: '0 18px 14px 18px' }}>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAddModal();
              }}
              className="btn btn-primary"
              style={{ width: '100%', padding: '11px 16px', fontSize: '0.9rem', borderRadius: 'var(--radius-md)' }}
              id="sidebar-add-record-btn"
            >
              <Plus size={18} />
              <span>Add Medical Event</span>
            </button>
          </div>
        )}

        {/* Main Navigation Sections */}
        <div className="sidebar-nav-scroll">
          <div className="sidebar-nav-section-title">CLINICAL RECORDS</div>

          <button
            type="button"
            className={`sidebar-nav-item ${activeTab === 'timeline' ? 'active' : ''}`}
            onClick={() => {
              onSelectTab('timeline');
              onClose();
            }}
            id="sidebar-link-timeline"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Calendar size={18} color="var(--primary)" />
              <span>Treatment Timeline</span>
            </div>
            <span className="sidebar-count-badge">{timelineCount}</span>
          </button>

          <button
            type="button"
            className={`sidebar-nav-item ${activeTab === 'medications' ? 'active' : ''}`}
            onClick={() => {
              onSelectTab('medications');
              onClose();
            }}
            id="sidebar-link-medications"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Pill size={18} color="var(--emerald)" />
              <span>Daily Medications</span>
            </div>
            <span className="sidebar-count-badge" style={{ background: 'var(--emerald-bg)', color: 'var(--emerald)' }}>
              {medicationsCount}
            </span>
          </button>

          <Link
            href="/calendar"
            className="sidebar-nav-item"
            onClick={onClose}
            id="sidebar-link-calendar"
            style={{ textDecoration: 'none' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <CalendarDays size={18} color="var(--indigo)" />
              <span>Calendar</span>
            </div>
          </Link>

          <div className="sidebar-nav-section-title" style={{ marginTop: '22px' }}>
            QUICK SHARE
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenShareModal();
            }}
            className="sidebar-nav-item"
            id="sidebar-btn-share-link"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--emerald)' }}>
              <Share2 size={18} />
              <span style={{ fontWeight: 700 }}>Share Medical Link</span>
            </div>
            <span className="badge badge-success" style={{ fontSize: '0.68rem', padding: '2px 7px' }}>WhatsApp</span>
          </button>
        </div>

        {/* Bottom Pinned Widget */}
        <div className="sidebar-footer">
          <Link
            href="/settings"
            className="sidebar-nav-item"
            onClick={onClose}
            id="sidebar-btn-settings"
            style={{ textDecoration: 'none' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Settings size={18} color="var(--text-muted)" />
              <span>Settings</span>
            </div>
          </Link>
        </div>
      </aside>
    </>
  );
}
