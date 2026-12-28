'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import TimelineView from '@/components/TimelineView';
import ReportsGallery from '@/components/ReportsGallery';
import MedicationsList from '@/components/MedicationsList';
import ReportModal from '@/components/ReportModal';
import AddEventModal from '@/components/AddEventModal';
import ShareModal from '@/components/ShareModal';
import Sidebar from '@/components/Sidebar';
import {
  getHealthData,
  saveHealthData,
  getProfiles,
  syncProfiles,
  getActiveProfileId,
  setActiveProfileId,
  getLocalCategoriesForProfile,
  syncCategoriesForProfile,
  DEFAULT_CATEGORIES,
  ProfileSummary,
  CategoryItem
} from '@/lib/storage';
import { HealthRecordStore, TimelineEvent, MedicalReport } from '@/types';
import { initialHealthData } from '@/data/initialData';
import { CheckCircle2 } from 'lucide-react';

export default function HomePage() {
  const [data, setData] = useState<HealthRecordStore>(initialHealthData);
  const [activeTab, setActiveTab] = useState<'timeline' | 'reports' | 'medications'>('timeline');
  const [selectedReport, setSelectedReport] = useState<MedicalReport | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null);
  const [editingEvent, setEditingEvent] = useState<TimelineEvent | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [categories, setCategories] = useState<CategoryItem[]>(DEFAULT_CATEGORIES);
  const [profiles, setProfiles] = useState<ProfileSummary[]>([]);
  const [activeProfileId, setActiveProfileIdState] = useState<string>('default');
  const [saveToast, setSaveToast] = useState('');

  const showToast = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(''), 3000);
  };

  useEffect(() => {
    const currentId = getActiveProfileId();
    setProfiles(getProfiles());
    setActiveProfileIdState(currentId);
    setCategories(getLocalCategoriesForProfile(currentId));

    async function load() {
      const [records, syncedProfiles, syncedCats] = await Promise.all([
        getHealthData(currentId),
        syncProfiles(),
        syncCategoriesForProfile(currentId)
      ]);
      setData(records);
      setProfiles(syncedProfiles);
      setCategories(syncedCats);
    }
    load();
  }, []);

  const handleSwitchProfile = async (profileId: string) => {
    setActiveProfileId(profileId);
    setActiveProfileIdState(profileId);
    setCategories(getLocalCategoriesForProfile(profileId));
    setSelectedEvent(null);
    setSelectedReport(null);

    const [records, syncedCats] = await Promise.all([
      getHealthData(profileId),
      syncCategoriesForProfile(profileId)
    ]);
    setData(records);
    setCategories(syncedCats);
  };

  const handleAddEvent = async (newEvent: TimelineEvent, newReport?: MedicalReport) => {
    const updatedReports = newReport ? [newReport, ...data.reports] : data.reports;
    const updatedTimeline = [newEvent, ...data.timeline];

    const updatedData: HealthRecordStore = {
      ...data,
      timeline: updatedTimeline,
      reports: updatedReports,
      lastUpdated: new Date().toISOString()
    };

    setData(updatedData);
    await saveHealthData(updatedData, activeProfileId);
    showToast('Record & Report successfully saved!');
  };

  const handleUpdateEvent = async (updatedEvent: TimelineEvent, newReport?: MedicalReport) => {
    const updatedTimeline = data.timeline.map((ev) =>
      ev.id === updatedEvent.id ? updatedEvent : ev
    );
    const updatedReports = newReport
      ? [newReport, ...data.reports]
      : data.reports.map((rep) =>
          updatedEvent.attachedReportIds?.includes(rep.id)
            ? {
                ...rep,
                title: `${updatedEvent.title} - Report`,
                category: (updatedEvent.categoryId || rep.category) as MedicalReport['category'],
                date: updatedEvent.date,
                doctorName: updatedEvent.doctorName,
                hospitalOrLab: updatedEvent.hospitalOrClinic || rep.hospitalOrLab,
                summary: updatedEvent.adviceNotes || rep.summary
              }
            : rep
        );

    const updatedData: HealthRecordStore = {
      ...data,
      timeline: updatedTimeline,
      reports: updatedReports,
      lastUpdated: new Date().toISOString()
    };

    setData(updatedData);
    await saveHealthData(updatedData, activeProfileId);
    setEditingEvent(null);
    showToast('Entry successfully updated!');
  };

  const handleOpenEditFromPreview = () => {
    const targetEvent =
      selectedEvent ||
      (selectedReport
        ? data.timeline.find((ev) => ev.attachedReportIds?.includes(selectedReport.id))
        : null);

    if (targetEvent) {
      setSelectedReport(null);
      setSelectedEvent(null);
      setEditingEvent(targetEvent);
      setIsAddModalOpen(true);
    }
  };

  const handleDeleteFromPreview = async () => {
    const targetEvent =
      selectedEvent ||
      (selectedReport
        ? data.timeline.find((ev) => ev.attachedReportIds?.includes(selectedReport.id))
        : null);

    const reportIdsToDelete = new Set<string>();
    if (selectedReport) reportIdsToDelete.add(selectedReport.id);
    if (targetEvent?.attachedReportIds) {
      targetEvent.attachedReportIds.forEach((id) => reportIdsToDelete.add(id));
    }

    const updatedTimeline = targetEvent
      ? data.timeline.filter((ev) => ev.id !== targetEvent.id)
      : data.timeline.filter(
          (ev) => !ev.attachedReportIds?.some((id) => reportIdsToDelete.has(id))
        );

    const updatedReports = data.reports.filter((rep) => !reportIdsToDelete.has(rep.id));

    const updatedData: HealthRecordStore = {
      ...data,
      timeline: updatedTimeline,
      reports: updatedReports,
      lastUpdated: new Date().toISOString()
    };

    setData(updatedData);
    setSelectedReport(null);
    setSelectedEvent(null);
    await saveHealthData(updatedData, activeProfileId);
    showToast('Entry deleted!');
  };

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAddModal={() => {
          setEditingEvent(null);
          setIsAddModalOpen(true);
        }}
        onOpenShareModal={() => setIsShareModalOpen(true)}
        patient={data.patient}
        reportsCount={data.reports.length}
        timelineCount={data.timeline.length}
        medicationsCount={data.medications.filter((m) => m.status === 'active').length}
        selectedCategory="all"
        onSelectCategory={() => {}}
        reportCategories={categories}
        profiles={profiles}
        activeProfileId={activeProfileId}
        onSwitchProfile={handleSwitchProfile}
      />

      <div className="main-content-layout">
        <Navbar
          onOpenShareModal={() => setIsShareModalOpen(true)}
          onOpenAddModal={() => {
            setEditingEvent(null);
            setIsAddModalOpen(true);
          }}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          patientName={data.patient.name}
        />

        <main className="app-container" style={{ flex: 1, marginTop: '24px', paddingBottom: '60px' }}>
          {saveToast && (
            <div style={{
              position: 'fixed',
              bottom: '24px',
              right: '24px',
              background: 'var(--accent-success)',
              color: '#fff',
              padding: '12px 20px',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-lg)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              zIndex: 1000,
              animation: 'fadeIn 0.2s ease-out'
            }}>
              <CheckCircle2 size={18} />
              <span style={{ fontWeight: 600 }}>{saveToast}</span>
            </div>
          )}

          {activeTab === 'timeline' && (
            <TimelineView
              events={data.timeline}
              reports={data.reports}
              onSelectEntry={(event, report) => {
                setSelectedEvent(event);
                setSelectedReport(report);
              }}
              categories={categories}
            />
          )}

          {activeTab === 'reports' && (
            <div style={{ background: 'var(--bg-card)', padding: '24px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>All Diagnostic Scans &amp; Reports ({data.reports.length})</h2>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setActiveTab('timeline')}
                >
                  ← Back to Treatment Timeline
                </button>
              </div>
              <ReportsGallery
                reports={data.reports}
                onSelectReport={(report) => {
                  const linked = data.timeline.find((ev) => ev.attachedReportIds?.includes(report.id)) || null;
                  setSelectedEvent(linked);
                  setSelectedReport(report);
                }}
              />
            </div>
          )}

          {activeTab === 'medications' && (
            <div style={{ background: 'var(--bg-card)', padding: '24px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Active Daily Prescriptions &amp; Schedule</h2>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setActiveTab('timeline')}
                >
                  ← Back to Treatment Timeline
                </button>
              </div>
              <MedicationsList
                medications={data.medications}
                profileName={data.patient.name}
                onSaveMedications={async (updatedMeds) => {
                  const updatedData = {
                    ...data,
                    medications: updatedMeds,
                    lastUpdated: new Date().toISOString()
                  };
                  setData(updatedData);
                  await saveHealthData(updatedData, activeProfileId);
                }}
              />
            </div>
          )}
        </main>

        {/* Modals */}
        <ReportModal
          report={selectedReport}
          event={selectedEvent}
          onClose={() => {
            setSelectedReport(null);
            setSelectedEvent(null);
          }}
          onEdit={handleOpenEditFromPreview}
          onDelete={handleDeleteFromPreview}
        />

        <AddEventModal
          isOpen={isAddModalOpen}
          onClose={() => {
            setIsAddModalOpen(false);
            setEditingEvent(null);
          }}
          onAddEvent={handleAddEvent}
          onUpdateEvent={handleUpdateEvent}
          onDeleteAttachedReport={async (reportId) => {
            if (!editingEvent) return;
            const updatedEvent = {
              ...editingEvent,
              attachedReportIds: (editingEvent.attachedReportIds || []).filter((id) => id !== reportId)
            };
            const updatedData = {
              ...data,
              reports: data.reports.filter((r) => r.id !== reportId),
              timeline: data.timeline.map((ev) => (ev.id === editingEvent.id ? updatedEvent : ev)),
              lastUpdated: new Date().toISOString()
            };
            setEditingEvent(updatedEvent);
            setData(updatedData);
            await saveHealthData(updatedData, activeProfileId);
          }}
          editingEvent={editingEvent}
          existingReports={
            editingEvent
              ? data.reports.filter((r) => (editingEvent.attachedReportIds || []).includes(r.id))
              : []
          }
          categories={categories}
        />

        <ShareModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          patientName={data.patient.name}
        />
      </div>
    </div>
  );
}
