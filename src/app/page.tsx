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
  getLocalHealthData,
  saveHealthData,
  deleteReportFile,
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
import { HealthRecordStore, TimelineEvent, MedicalReport, PatientProfile } from '@/types';
import { CheckCircle2, Loader2 } from 'lucide-react';

const EMPTY_PATIENT: PatientProfile = {
  name: 'Loading...',
  relationship: 'Self',
  age: 0,
  gender: '',
  bloodGroup: '',
  chronicConditions: [],
  allergies: [],
  emergencyContact: { name: '', relation: '', phone: '' },
  primaryPhysician: { name: '', phone: '', clinic: '' },
  notes: ''
};

export default function HomePage() {
  const [data, setData] = useState<HealthRecordStore | null>(null);
  const [isLoading, setIsLoading] = useState(true);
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
    let cancelled = false;
    const currentId = getActiveProfileId();
    const localProfiles = getProfiles();
    setProfiles(localProfiles);
    setActiveProfileIdState(currentId);
    setCategories(getLocalCategoriesForProfile(currentId));

    // Paint cached real data for this profile immediately (never flash mock initialHealthData)
    const cachedStore = getLocalHealthData(currentId);
    if (cachedStore) {
      setData(cachedStore);
      setIsLoading(false);
    }

    async function load() {
      const syncedProfiles = await syncProfiles();
      if (cancelled) return;
      setProfiles(syncedProfiles);

      // If active profile was deleted elsewhere, switch cleanly to the first available profile
      let targetId = currentId;
      if (syncedProfiles.length > 0 && !syncedProfiles.some((p) => p.id === currentId)) {
        targetId = syncedProfiles[0].id;
        setActiveProfileId(targetId);
        setActiveProfileIdState(targetId);
      }

      const [records, syncedCats] = await Promise.all([
        getHealthData(targetId),
        syncCategoriesForProfile(targetId)
      ]);
      if (cancelled) return;
      setData(records);
      setCategories(syncedCats);
      setIsLoading(false);
    }
    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSwitchProfile = async (profileId: string) => {
    setActiveProfileId(profileId);
    setActiveProfileIdState(profileId);
    setCategories(getLocalCategoriesForProfile(profileId));
    setSelectedEvent(null);
    setSelectedReport(null);

    const cached = getLocalHealthData(profileId);
    if (cached) {
      setData(cached);
    } else {
      setIsLoading(true);
    }

    const [records, syncedCats] = await Promise.all([
      getHealthData(profileId),
      syncCategoriesForProfile(profileId)
    ]);
    setData(records);
    setCategories(syncedCats);
    setIsLoading(false);
  };

  const handleAddEvent = async (newEvent: TimelineEvent, newReport?: MedicalReport) => {
    if (!data) return;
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
    if (!data) return;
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
    if (!data) return;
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
    if (!data) return;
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

    const reportsToDelete = data.reports.filter((rep) => reportIdsToDelete.has(rep.id));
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
    await Promise.all([
      saveHealthData(updatedData, activeProfileId),
      ...reportsToDelete.map((rep) => deleteReportFile(rep.fileUrl))
    ]);
    showToast('Entry & Drive file deleted!');
  };

  const safePatient = data?.patient || EMPTY_PATIENT;
  const safeReports = data?.reports || [];
  const safeTimeline = data?.timeline || [];
  const safeMedications = data?.medications || [];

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
        patient={safePatient}
        reportsCount={safeReports.length}
        timelineCount={safeTimeline.length}
        medicationsCount={safeMedications.filter((m) => m.status === 'active').length}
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
          patientName={safePatient.name}
        />

        <main className="app-container main-page-container">
          {saveToast && (
            <div className="save-toast">
              <CheckCircle2 size={16} />
              <span style={{ fontWeight: 600 }}>{saveToast}</span>
            </div>
          )}

          {isLoading || !data ? (
            <div className="section-card-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', minHeight: '220px', color: 'var(--text-muted)' }}>
              <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Loading health timeline...</span>
            </div>
          ) : (
            <>
              {activeTab === 'timeline' && (
                <TimelineView
                  events={safeTimeline}
                  reports={safeReports}
                  onSelectEntry={(event, report) => {
                    setSelectedEvent(event);
                    setSelectedReport(report);
                  }}
                  categories={categories}
                />
              )}

              {activeTab === 'reports' && (
                <div className="section-card-shell">
                  <div className="section-card-header">
                    <h2 className="section-card-title">All Diagnostic Scans &amp; Reports ({safeReports.length})</h2>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setActiveTab('timeline')}
                    >
                      ← Back
                    </button>
                  </div>
                  <ReportsGallery
                    reports={safeReports}
                    onSelectReport={(report) => {
                      const linked = safeTimeline.find((ev) => ev.attachedReportIds?.includes(report.id)) || null;
                      setSelectedEvent(linked);
                      setSelectedReport(report);
                    }}
                  />
                </div>
              )}

              {activeTab === 'medications' && (
                <div className="section-card-shell">
                  <div className="section-card-header">
                    <h2 className="section-card-title">Daily Medications</h2>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setActiveTab('timeline')}
                    >
                      ← Back to Timeline
                    </button>
                  </div>
                  <MedicationsList
                    medications={safeMedications}
                    profileName={safePatient.name}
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
            </>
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
            if (!editingEvent || !data) return;
            const targetReport = data.reports.find((r) => r.id === reportId);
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
            await Promise.all([
              saveHealthData(updatedData, activeProfileId),
              deleteReportFile(targetReport?.fileUrl)
            ]);
          }}
          editingEvent={editingEvent}
          existingReports={
            editingEvent && data
              ? data.reports.filter((r) => (editingEvent.attachedReportIds || []).includes(r.id))
              : []
          }
          categories={categories}
        />

        <ShareModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          patientName={safePatient.name}
        />
      </div>
    </div>
  );
}
