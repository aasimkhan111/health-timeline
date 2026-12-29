'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RotateCcw, Menu, CalendarDays, Equal, Plus } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import {
  getHealthData,
  getLocalHealthData,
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
import { HealthRecordStore, PatientProfile } from '@/types';

type CalcField = 'start' | 'days' | 'end';

const EMPTY_PATIENT: PatientProfile = {
  name: 'Health Timeline',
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

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoToUtcMs(dateStr: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const ms = Date.UTC(year, month, day);
  const check = new Date(ms);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return ms;
}

function utcMsToIso(ms: number): string {
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDayMonYr(dateStr: string): string {
  const ms = parseIsoToUtcMs(dateStr);
  if (ms === null) return '';
  const d = new Date(ms);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const mon = SHORT_MONTHS[d.getUTCMonth()];
  const yr = d.getUTCFullYear();
  return `${day}/${mon}/${yr}`;
}

function formatReadableDate(dateStr: string): string {
  const ms = parseIsoToUtcMs(dateStr);
  if (ms === null) return '';
  const weekday = new Date(ms).toLocaleDateString('en-GB', {
    weekday: 'short',
    timeZone: 'UTC'
  });
  return `${weekday}, ${formatDayMonYr(dateStr)}`;
}

function formatDurationBreakdown(daysValue: number): string {
  const abs = Math.abs(daysValue);
  if (abs === 0) return 'Same day';
  const weeks = Math.floor(abs / 7);
  const remDays = abs % 7;
  const parts: string[] = [];
  if (weeks > 0) parts.push(`${weeks} ${weeks === 1 ? 'week' : 'weeks'}`);
  if (remDays > 0) parts.push(`${remDays} ${remDays === 1 ? 'day' : 'days'}`);
  return parts.join(', ');
}

const MS_PER_DAY = 86400000;
const PRESET_DAYS = [7, 14, 30, 60, 90];

export default function CalendarPage() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [data, setData] = useState<HealthRecordStore | null>(null);
  const [categories, setCategories] = useState<CategoryItem[]>(DEFAULT_CATEGORIES);
  const [profiles, setProfiles] = useState<ProfileSummary[]>([]);
  const [activeProfileId, setActiveProfileIdState] = useState<string>('default');

  const [startDate, setStartDate] = useState<string>('');
  const [daysInput, setDaysInput] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [recentOrder, setRecentOrder] = useState<CalcField[]>(['start']);
  const [computedField, setComputedField] = useState<CalcField | null>(null);

  useEffect(() => {
    setStartDate(getTodayIso());

    const currentId = getActiveProfileId();
    setProfiles(getProfiles());
    setActiveProfileIdState(currentId);
    setCategories(getLocalCategoriesForProfile(currentId));
    const cached = getLocalHealthData(currentId);
    if (cached) setData(cached);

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
    const [records, syncedCats] = await Promise.all([
      getHealthData(profileId),
      syncCategoriesForProfile(profileId)
    ]);
    setData(records);
    setCategories(syncedCats);
  };

  const recompute = (
    changed: CalcField,
    nextStart: string,
    nextDays: string,
    nextEnd: string,
    prevOrder: CalcField[]
  ) => {
    const startMs = parseIsoToUtcMs(nextStart);
    const parsedDays =
      nextDays.trim() !== '' && /^-?\d+$/.test(nextDays.trim())
        ? parseInt(nextDays.trim(), 10)
        : null;
    const endMs = parseIsoToUtcMs(nextEnd);

    const hasValid: Record<CalcField, boolean> = {
      start: startMs !== null,
      days: parsedDays !== null,
      end: endMs !== null
    };

    const updatedOrder = [
      ...prevOrder.filter((f) => f !== changed && hasValid[f]),
      ...(hasValid[changed] ? [changed] : [])
    ];

    setRecentOrder(updatedOrder);

    if (updatedOrder.length < 2) {
      setComputedField(null);
      setStartDate(nextStart);
      setDaysInput(nextDays);
      setEndDate(nextEnd);
      return;
    }

    const [f1, f2] = updatedOrder.slice(-2);
    const pair = new Set<CalcField>([f1, f2]);

    let finalStart = nextStart;
    let finalDays = nextDays;
    let finalEnd = nextEnd;
    let target: CalcField | null = null;

    if (pair.has('start') && pair.has('days') && startMs !== null && parsedDays !== null) {
      finalEnd = utcMsToIso(startMs + parsedDays * MS_PER_DAY);
      target = 'end';
    } else if (pair.has('start') && pair.has('end') && startMs !== null && endMs !== null) {
      finalDays = String(Math.round((endMs - startMs) / MS_PER_DAY));
      target = 'days';
    } else if (pair.has('days') && pair.has('end') && parsedDays !== null && endMs !== null) {
      finalStart = utcMsToIso(endMs - parsedDays * MS_PER_DAY);
      target = 'start';
    }

    setStartDate(finalStart);
    setDaysInput(finalDays);
    setEndDate(finalEnd);
    setComputedField(target);
  };

  const handleDaysChange = (value: string) => {
    if (value !== '' && !/^-?\d*$/.test(value)) return;
    recompute('days', startDate, value, endDate, recentOrder);
  };

  const handlePresetDays = (preset: number) => {
    const baseStart = parseIsoToUtcMs(startDate) !== null ? startDate : getTodayIso();
    recompute('days', baseStart, String(preset), endDate, ['start']);
  };

  const handleReset = () => {
    setStartDate(getTodayIso());
    setDaysInput('');
    setEndDate('');
    setRecentOrder(['start']);
    setComputedField(null);
  };

  const numericDays = useMemo(() => {
    if (daysInput.trim() === '' || !/^-?\d+$/.test(daysInput.trim())) return null;
    return parseInt(daysInput.trim(), 10);
  }, [daysInput]);

  const hasResult =
    parseIsoToUtcMs(startDate) !== null &&
    numericDays !== null &&
    parseIsoToUtcMs(endDate) !== null;

  const safePatient = data?.patient || EMPTY_PATIENT;

  const resultHeadline = useMemo(() => {
    if (!hasResult || numericDays === null) return '';
    if (computedField === 'days') {
      return `${numericDays} ${Math.abs(numericDays) === 1 ? 'day' : 'days'}`;
    }
    if (computedField === 'start') {
      return formatReadableDate(startDate);
    }
    return formatReadableDate(endDate);
  }, [hasResult, numericDays, computedField, startDate, endDate]);

  const resultSubtitle = useMemo(() => {
    if (!hasResult || numericDays === null) return '';
    const direction = numericDays === 0 ? '' : numericDays > 0 ? 'later' : 'earlier';
    if (computedField === 'days') {
      return formatDurationBreakdown(numericDays);
    }
    if (computedField === 'start') {
      return numericDays === 0
        ? 'Same day'
        : `${Math.abs(numericDays)} ${Math.abs(numericDays) === 1 ? 'day' : 'days'} before ${formatReadableDate(endDate)}`;
    }
    return numericDays === 0
      ? 'Same day'
      : `${Math.abs(numericDays)} ${Math.abs(numericDays) === 1 ? 'day' : 'days'} ${direction} • ${formatDurationBreakdown(numericDays)}`;
  }, [hasResult, numericDays, computedField, endDate]);

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeTab="timeline"
        onSelectTab={() => router.push('/')}
        onOpenShareModal={() => router.push('/')}
        patient={safePatient}
        reportsCount={data?.reports.length || 0}
        timelineCount={data?.timeline.length || 0}
        medicationsCount={data?.medications.filter((m) => m.status === 'active').length || 0}
        selectedCategory="all"
        onSelectCategory={() => router.push('/')}
        reportCategories={categories}
        profiles={profiles}
        activeProfileId={activeProfileId}
        onSwitchProfile={handleSwitchProfile}
      />

      <div className="main-content-layout">
        <main className="app-container cal-page">
          <div className="cal-shell">
            {/* Minimal Top Bar */}
            <div className="cal-topbar">
              <div className="cal-topbar-left">
                <button
                  type="button"
                  className="btn-icon-only sidebar-toggle-btn"
                  onClick={() => setIsSidebarOpen((prev) => !prev)}
                  aria-label="Toggle menu"
                >
                  <Menu size={18} />
                </button>
                <Link href="/" className="btn btn-secondary cal-nav-btn">
                  <ArrowLeft size={15} />
                  <span>Back</span>
                </Link>
              </div>
              <button
                type="button"
                className="btn btn-secondary cal-nav-btn"
                onClick={handleReset}
                id="calendar-reset-btn"
              >
                <RotateCcw size={14} />
                <span>Reset</span>
              </button>
            </div>

            {/* Clean Calculator Card */}
            <section className="cal-card" aria-label="Date Calculator">
              <header className="cal-card-header">
                <div className="cal-icon-badge">
                  <CalendarDays size={18} />
                </div>
                <div>
                  <h1 className="cal-title">Date Calculator</h1>
                  <p className="cal-subtitle">Fill any two fields to get the third</p>
                </div>
              </header>

              {/* Stacked Equation Form */}
              <div className="cal-stack">
                {/* Field 1: Start Date */}
                <div className={`cal-field ${computedField === 'start' ? 'is-auto' : ''}`}>
                  <div className="cal-field-top">
                    <label htmlFor="calc-start-date" className="cal-label">
                      Start date
                    </label>
                    <span className="cal-meta">
                      {computedField === 'start' ? (
                        <span className="cal-auto-pill">Auto</span>
                      ) : (
                        startDate && parseIsoToUtcMs(startDate) !== null && formatReadableDate(startDate)
                      )}
                    </span>
                  </div>
                  <div className="cal-date-wrap">
                    <span className={`cal-date-display ${!startDate ? 'is-placeholder' : ''}`}>
                      {startDate ? formatDayMonYr(startDate) : 'DD/Mon/YYYY'}
                    </span>
                    <CalendarDays size={16} className="cal-date-icon" aria-hidden="true" />
                    <input
                      id="calc-start-date"
                      type="date"
                      className="cal-date-native"
                      value={startDate}
                      onClick={(e) => (e.currentTarget as HTMLInputElement & { showPicker?: () => void }).showPicker?.()}
                      onChange={(e) => recompute('start', e.target.value, daysInput, endDate, recentOrder)}
                    />
                  </div>
                </div>

                {/* Operator Connector */}
                <div className="cal-connector" aria-hidden="true">
                  <span className="cal-connector-line" />
                  <span className="cal-connector-dot">
                    <Plus size={12} />
                  </span>
                  <span className="cal-connector-line" />
                </div>

                {/* Field 2: Days */}
                <div className={`cal-field ${computedField === 'days' ? 'is-auto' : ''}`}>
                  <div className="cal-field-top">
                    <label htmlFor="calc-num-days" className="cal-label">
                      Number of days
                    </label>
                    {computedField === 'days' && <span className="cal-auto-pill">Auto</span>}
                  </div>
                  <input
                    id="calc-num-days"
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    className="cal-input cal-input-number"
                    value={daysInput}
                    onChange={(e) => handleDaysChange(e.target.value)}
                  />
                  <div className="cal-presets">
                    {PRESET_DAYS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handlePresetDays(preset)}
                        className={`cal-preset-btn ${numericDays === preset ? 'is-active' : ''}`}
                      >
                        +{preset}d
                      </button>
                    ))}
                  </div>
                </div>

                {/* Equals Connector */}
                <div className="cal-connector" aria-hidden="true">
                  <span className="cal-connector-line" />
                  <span className="cal-connector-dot">
                    <Equal size={12} />
                  </span>
                  <span className="cal-connector-line" />
                </div>

                {/* Field 3: Next Date */}
                <div className={`cal-field ${computedField === 'end' ? 'is-auto' : ''}`}>
                  <div className="cal-field-top">
                    <label htmlFor="calc-end-date" className="cal-label">
                      Next date
                    </label>
                    <span className="cal-meta">
                      {computedField === 'end' ? (
                        <span className="cal-auto-pill">Auto</span>
                      ) : (
                        endDate && parseIsoToUtcMs(endDate) !== null && formatReadableDate(endDate)
                      )}
                    </span>
                  </div>
                  <div className="cal-date-wrap">
                    <span className={`cal-date-display ${!endDate ? 'is-placeholder' : ''}`}>
                      {endDate ? formatDayMonYr(endDate) : 'DD/Mon/YYYY'}
                    </span>
                    <CalendarDays size={16} className="cal-date-icon" aria-hidden="true" />
                    <input
                      id="calc-end-date"
                      type="date"
                      className="cal-date-native"
                      value={endDate}
                      onClick={(e) => (e.currentTarget as HTMLInputElement & { showPicker?: () => void }).showPicker?.()}
                      onChange={(e) => recompute('end', startDate, daysInput, e.target.value, recentOrder)}
                    />
                  </div>
                </div>
              </div>

              {/* Clean Result Footer */}
              {hasResult && (
                <div className="cal-result" role="status" aria-live="polite">
                  <div className="cal-result-label">
                    {computedField === 'days'
                      ? 'Difference'
                      : computedField === 'start'
                        ? 'Calculated start date'
                        : 'Calculated next date'}
                  </div>
                  <div className="cal-result-value">{resultHeadline}</div>
                  {resultSubtitle && (
                    <div className="cal-result-sub">{resultSubtitle}</div>
                  )}
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
