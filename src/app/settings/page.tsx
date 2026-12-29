'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus, FolderPlus, Settings, Menu, Users, UserPlus, Check, Pencil, Trash2 } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import {
  getHealthData,
  getLocalHealthData,
  getProfiles,
  syncProfiles,
  getActiveProfileId,
  setActiveProfileId,
  createProfile,
  updateProfile,
  deleteProfile,
  getLocalCategoriesForProfile,
  syncCategoriesForProfile,
  saveCategoriesForProfile,
  DEFAULT_CATEGORIES,
  ProfileSummary,
  CategoryItem
} from '@/lib/storage';
import { HealthRecordStore } from '@/types';
import { initialHealthData } from '@/data/initialData';

const EMOJI_OPTIONS = ['📁', '🫀', '🧠', '🦴', '👁️', '🦷', '🩺', '🧬', '💉', '🧪'];

export default function SettingsPage() {
  const router = useRouter();
  const [data, setData] = useState<HealthRecordStore>(initialHealthData);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [categories, setCategories] = useState<CategoryItem[]>(DEFAULT_CATEGORIES);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [icon, setIcon] = useState('📁');

  const [profiles, setProfiles] = useState<ProfileSummary[]>([]);
  const [activeProfileId, setActiveProfileIdState] = useState<string>('default');
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [confirmDeleteProfileId, setConfirmDeleteProfileId] = useState<string | null>(null);
  const [isProfileSaving, setIsProfileSaving] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileAge, setProfileAge] = useState('30');
  const [profileGender, setProfileGender] = useState('Female');
  const [profileBloodGroup, setProfileBloodGroup] = useState('O+');

  useEffect(() => {
    const currentId = getActiveProfileId();
    setProfiles(getProfiles());
    setActiveProfileIdState(currentId);
    setCategories(getLocalCategoriesForProfile(currentId));
    const cached = getLocalHealthData(currentId);
    if (cached) setData(cached);

    async function load() {
      const syncedProfiles = await syncProfiles();
      setProfiles(syncedProfiles);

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
      setData(records);
      setCategories(syncedCats);
    }
    load();
  }, []);

  const persistCategories = async (updated: CategoryItem[]) => {
    setCategories(updated);
    await saveCategoriesForProfile(activeProfileId, updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = label.trim();
    if (!trimmed) return;

    let updated: CategoryItem[];
    if (editingCategoryId) {
      updated = categories.map((cat) =>
        cat.id === editingCategoryId ? { ...cat, label: trimmed, icon } : cat
      );
      setEditingCategoryId(null);
    } else {
      const id = trimmed
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '') || `cat_${Date.now()}`;

      const newCategory: CategoryItem = {
        id: `${id}_${Date.now().toString().slice(-4)}`,
        label: trimmed,
        icon,
        isCustom: true
      };
      updated = [...categories, newCategory];
    }

    await persistCategories(updated);
    setLabel('');
    setIcon('📁');
    setShowAddForm(false);
  };

  const handleEditCategory = (cat: CategoryItem) => {
    setEditingCategoryId(cat.id);
    setLabel(cat.label);
    setIcon(cat.icon);
    setShowAddForm(true);
  };

  const handleDeleteCategory = async (categoryId: string) => {
    const updated = categories.filter((cat) => cat.id !== categoryId);
    await persistCategories(updated);
    if (editingCategoryId === categoryId) {
      setEditingCategoryId(null);
      setShowAddForm(false);
      setLabel('');
      setIcon('📁');
    }
  };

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

  const resetProfileForm = () => {
    setEditingProfileId(null);
    setProfileName('');
    setProfileAge('30');
    setProfileGender('Female');
    setProfileBloodGroup('O+');
    setShowProfileForm(false);
  };

  const handleOpenCreateProfile = () => {
    setEditingProfileId(null);
    setProfileName('');
    setProfileAge('30');
    setProfileGender('Female');
    setProfileBloodGroup('O+');
    setConfirmDeleteProfileId(null);
    setShowProfileForm(true);
  };

  const handleEditProfile = (p: ProfileSummary) => {
    setEditingProfileId(p.id);
    setProfileName(p.name);
    setProfileAge(String(p.age));
    setProfileGender(p.gender);
    setProfileBloodGroup(p.bloodGroup);
    setConfirmDeleteProfileId(null);
    setShowProfileForm(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) return;
    setIsProfileSaving(true);
    try {
      if (editingProfileId) {
        const updated = await updateProfile(editingProfileId, {
          name: profileName,
          age: parseInt(profileAge, 10) || 30,
          gender: profileGender,
          bloodGroup: profileBloodGroup
        });
        setProfiles(getProfiles());
        if (updated && editingProfileId === activeProfileId) {
          const fresh = await getHealthData(editingProfileId);
          setData(fresh);
        }
      } else {
        const created = await createProfile({
          name: profileName,
          age: parseInt(profileAge, 10) || 30,
          gender: profileGender,
          bloodGroup: profileBloodGroup
        });
        setProfiles(getProfiles());
        await handleSwitchProfile(created.id);
      }
      resetProfileForm();
    } finally {
      setIsProfileSaving(false);
    }
  };

  const handleDeleteProfile = async (profileId: string) => {
    setIsProfileSaving(true);
    try {
      const result = await deleteProfile(profileId);
      if (result.success) {
        setProfiles(result.remaining);
        setConfirmDeleteProfileId(null);
        if (editingProfileId === profileId) {
          resetProfileForm();
        }
        if (profileId === activeProfileId) {
          await handleSwitchProfile(result.nextActiveId);
        }
      }
    } finally {
      setIsProfileSaving(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeTab="timeline"
        onSelectTab={() => router.push('/')}
        onOpenShareModal={() => router.push('/')}
        patient={data.patient}
        reportsCount={data.reports.length}
        timelineCount={data.timeline.length}
        medicationsCount={data.medications.filter((m) => m.status === 'active').length}
        selectedCategory="all"
        onSelectCategory={() => router.push('/')}
        reportCategories={categories}
        profiles={profiles}
        activeProfileId={activeProfileId}
        onSwitchProfile={handleSwitchProfile}
      />

      <div className="main-content-layout">
        <main className="app-container settings-page-container">
          <div style={{ maxWidth: '680px', margin: '0 auto' }}>
            {/* Top Bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <button
                type="button"
                className="btn-icon-only sidebar-toggle-btn"
                onClick={() => setIsSidebarOpen((prev) => !prev)}
                aria-label="Toggle menu"
              >
                <Menu size={18} />
              </button>
              <Link
                href="/"
                className="btn btn-secondary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', textDecoration: 'none' }}
              >
                <ArrowLeft size={15} />
                <span>Back</span>
              </Link>
            </div>

            <div className="section-card-shell settings-card-shell">
              {/* Page Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '28px' }}>
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-ice)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Settings size={20} />
                </div>
                <div>
                  <h1 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                    Settings
                  </h1>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: 0 }}>
                    Manage patient profiles and report categories
                  </p>
                </div>
              </div>

              {/* Profiles Section */}
              <div style={{ marginBottom: '32px' }}>
                <div className="settings-section-header">
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.03em', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Users size={14} />
                    PATIENT PROFILES
                  </span>
                  {!showProfileForm && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleOpenCreateProfile}
                      style={{ padding: '7px 12px', fontSize: '0.78rem', borderRadius: 'var(--radius-sm)' }}
                      id="settings-add-profile-btn"
                    >
                      <UserPlus size={14} />
                      <span>Create Profile</span>
                    </button>
                  )}
                </div>

                {showProfileForm && (
                  <form
                    onSubmit={handleSaveProfile}
                    style={{
                      background: 'var(--bg-ice)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '16px',
                      marginBottom: '16px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px', fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary)' }}>
                      {editingProfileId ? <Pencil size={15} /> : <UserPlus size={16} />}
                      <span>{editingProfileId ? 'Edit Patient Profile' : 'New Patient Profile'}</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px' }}>
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={profileName}
                          onChange={(e) => setProfileName(e.target.value)}
                          placeholder="e.g. Rajesh Sharma"
                          autoFocus
                          required
                          style={{
                            width: '100%',
                            padding: '9px 12px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border-subtle)',
                            fontSize: '0.88rem',
                            background: '#fff'
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px' }}>
                          Age
                        </label>
                        <input
                          type="number"
                          value={profileAge}
                          onChange={(e) => setProfileAge(e.target.value)}
                          min={1}
                          max={120}
                          required
                          style={{
                            width: '100%',
                            padding: '9px 12px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border-subtle)',
                            fontSize: '0.88rem',
                            background: '#fff'
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px' }}>
                          Gender
                        </label>
                        <select
                          value={profileGender}
                          onChange={(e) => setProfileGender(e.target.value)}
                          style={{
                            width: '100%',
                            padding: '9px 12px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border-subtle)',
                            fontSize: '0.88rem',
                            background: '#fff'
                          }}
                        >
                          <option value="Female">Female</option>
                          <option value="Male">Male</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      <div style={{ gridColumn: '1 / -1' }}>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px' }}>
                          Blood Group
                        </label>
                        <select
                          value={profileBloodGroup}
                          onChange={(e) => setProfileBloodGroup(e.target.value)}
                          style={{
                            width: '100%',
                            padding: '9px 12px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border-subtle)',
                            fontSize: '0.88rem',
                            background: '#fff'
                          }}
                        >
                          {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                            <option key={bg} value={bg}>{bg}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={resetProfileForm}
                        disabled={isProfileSaving}
                        style={{
                          padding: '7px 14px',
                          fontSize: '0.82rem',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-subtle)',
                          background: 'var(--bg-card)',
                          color: 'var(--text-primary)',
                          cursor: 'pointer'
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isProfileSaving}
                        className="btn btn-primary"
                        style={{ padding: '7px 16px', fontSize: '0.82rem', borderRadius: 'var(--radius-sm)' }}
                      >
                        {isProfileSaving
                          ? 'Saving...'
                          : editingProfileId
                            ? 'Save Changes'
                            : 'Save & Switch'}
                      </button>
                    </div>
                  </form>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {profiles.map((p) => {
                    const isActive = p.id === activeProfileId;
                    const isConfirmingDelete = confirmDeleteProfileId === p.id;
                    const canDelete = profiles.length > 1;
                    return (
                      <div
                        key={p.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '8px',
                          padding: '12px 14px',
                          borderRadius: 'var(--radius-sm)',
                          border: isActive ? '1.5px solid var(--primary)' : '1px solid var(--border-subtle)',
                          background: isActive ? 'var(--primary-subtle)' : 'var(--bg-card)',
                          fontSize: '0.9rem'
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{p.name}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            {p.age}y • {p.gender} • {p.bloodGroup}
                          </div>
                        </div>

                        {isConfirmingDelete ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--rose)' }}>
                              Delete?
                            </span>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteProfileId(null)}
                              disabled={isProfileSaving}
                              style={{
                                padding: '4px 10px',
                                fontSize: '0.74rem',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--border-subtle)',
                                background: 'var(--bg-card)',
                                color: 'var(--text-primary)',
                                cursor: 'pointer'
                              }}
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProfile(p.id)}
                              disabled={isProfileSaving}
                              style={{
                                padding: '4px 10px',
                                fontSize: '0.74rem',
                                fontWeight: 700,
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--rose)',
                                background: 'var(--rose)',
                                color: '#fff',
                                cursor: 'pointer'
                              }}
                            >
                              Yes
                            </button>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            {isActive ? (
                              <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                padding: '4px 9px',
                                borderRadius: '999px',
                                background: 'var(--primary)',
                                color: '#fff'
                              }}>
                                <Check size={12} />
                                Active
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSwitchProfile(p.id)}
                                style={{
                                  padding: '5px 10px',
                                  fontSize: '0.76rem',
                                  fontWeight: 600,
                                  borderRadius: 'var(--radius-sm)',
                                  border: '1px solid var(--border-subtle)',
                                  background: 'var(--bg-card)',
                                  cursor: 'pointer',
                                  color: 'var(--text-primary)'
                                }}
                              >
                                Switch
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleEditProfile(p)}
                              aria-label={`Edit ${p.name}`}
                              title="Edit profile"
                              style={{
                                padding: '5px',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--border-subtle)',
                                background: 'var(--bg-card)',
                                cursor: 'pointer',
                                color: 'var(--text-secondary)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteProfileId(p.id)}
                              disabled={!canDelete}
                              aria-label={`Delete ${p.name}`}
                              title={canDelete ? 'Delete profile' : 'At least one profile is required'}
                              style={{
                                padding: '5px',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--rose-border)',
                                background: 'var(--rose-bg)',
                                cursor: canDelete ? 'pointer' : 'not-allowed',
                                opacity: canDelete ? 1 : 0.4,
                                color: 'var(--rose)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Categories Section */}
              <div>
                <div className="settings-section-header">
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.03em' }}>
                    REPORT CATEGORIES
                  </span>
                  {!showAddForm && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setShowAddForm(true)}
                      style={{ padding: '7px 12px', fontSize: '0.78rem', borderRadius: 'var(--radius-sm)' }}
                      id="settings-add-category-btn"
                    >
                      <Plus size={14} />
                      <span>Add Category</span>
                    </button>
                  )}
                </div>

                {showAddForm && (
                  <form
                    onSubmit={handleSubmit}
                    style={{
                      background: 'var(--bg-ice)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '16px',
                      marginBottom: '18px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px', fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary)' }}>
                      <FolderPlus size={16} />
                      <span>{editingCategoryId ? 'Edit Category' : 'New Category'}</span>
                    </div>

                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px' }}>
                        Category Name
                      </label>
                      <input
                        type="text"
                        value={label}
                        onChange={(e) => setLabel(e.target.value)}
                        placeholder="e.g. Cardiology, Dental, Eye Care"
                        autoFocus
                        required
                        style={{
                          width: '100%',
                          padding: '9px 12px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-subtle)',
                          fontSize: '0.88rem',
                          background: '#fff'
                        }}
                      />
                    </div>

                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
                        Icon
                      </label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {EMOJI_OPTIONS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => setIcon(emoji)}
                            style={{
                              width: '34px',
                              height: '34px',
                              borderRadius: 'var(--radius-sm)',
                              border: icon === emoji ? '2px solid var(--primary)' : '1px solid var(--border-subtle)',
                              background: icon === emoji ? '#eff6ff' : '#fff',
                              cursor: 'pointer',
                              fontSize: '1.05rem',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddForm(false);
                          setEditingCategoryId(null);
                          setLabel('');
                          setIcon('📁');
                        }}
                        style={{
                          padding: '7px 14px',
                          fontSize: '0.82rem',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-subtle)',
                          background: '#fff',
                          cursor: 'pointer'
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ padding: '7px 16px', fontSize: '0.82rem', borderRadius: 'var(--radius-sm)' }}
                      >
                        Save Category
                      </button>
                    </div>
                  </form>
                )}

                {/* Category List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 14px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-subtle)',
                        background: '#fff',
                        fontSize: '0.9rem'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span>{cat.icon}</span>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{cat.label}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {cat.isCustom && (
                          <span style={{
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '999px',
                            background: '#eff6ff',
                            color: 'var(--primary)'
                          }}>
                            Custom
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleEditCategory(cat)}
                          aria-label={`Edit ${cat.label}`}
                          style={{
                            padding: '5px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border-subtle)',
                            background: '#fff',
                            cursor: 'pointer',
                            color: 'var(--text-secondary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id)}
                          aria-label={`Delete ${cat.label}`}
                          style={{
                            padding: '5px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--rose-border)',
                            background: 'var(--rose-bg)',
                            cursor: 'pointer',
                            color: 'var(--rose)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
