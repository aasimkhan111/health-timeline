import { HealthRecordStore, PatientProfile } from '@/types';
import { initialHealthData } from '@/data/initialData';
import { supabase } from '@/lib/supabase';

const LOCAL_STORAGE_KEY = 'care_health_timeline_data_v2';
const PROFILES_LIST_KEY = 'care_profiles_list_v1';
const ACTIVE_PROFILE_KEY = 'care_active_profile_id_v1';
const PROFILE_DATA_PREFIX = 'care_profile_data_';
const CATEGORIES_STORAGE_PREFIX = 'health_timeline_categories_v1_';

export interface ProfileSummary {
  id: string;
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
}

export interface CategoryItem {
  id: string;
  label: string;
  icon: string;
  isCustom?: boolean;
}

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  { id: 'all', label: 'All Documents', icon: '✨' },
  { id: 'blood_test', label: 'Blood & Lab Tests', icon: '🩸' },
  { id: 'radiology', label: 'Ultrasound / X-Ray', icon: '🩻' },
  { id: 'prescription', label: 'Prescriptions (Rx)', icon: '💊' },
  { id: 'discharge_summary', label: 'Discharge Summaries', icon: '🏥' }
];

function buildEmptyStore(profile: ProfileSummary): HealthRecordStore {
  const emptyPatient: PatientProfile = {
    name: profile.name,
    age: profile.age,
    gender: profile.gender,
    bloodGroup: profile.bloodGroup,
    relationship: 'Self',
    notes: '',
    allergies: [],
    chronicConditions: [],
    primaryPhysician: {
      name: 'Not assigned',
      phone: '',
      clinic: ''
    },
    emergencyContact: {
      name: '',
      relation: '',
      phone: ''
    }
  };

  return {
    patient: emptyPatient,
    timeline: [],
    reports: [],
    medications: [],
    lastUpdated: new Date().toISOString()
  };
}

export function getActiveProfileId(): string {
  if (typeof window === 'undefined') return 'default';
  return localStorage.getItem(ACTIVE_PROFILE_KEY) || 'default';
}

export function setActiveProfileId(profileId: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ACTIVE_PROFILE_KEY, profileId);
}

export function getProfiles(): ProfileSummary[] {
  const defaultProfile: ProfileSummary = {
    id: 'default',
    name: initialHealthData.patient.name,
    age: initialHealthData.patient.age,
    gender: initialHealthData.patient.gender,
    bloodGroup: initialHealthData.patient.bloodGroup
  };

  if (typeof window === 'undefined') return [defaultProfile];

  try {
    const raw = localStorage.getItem(PROFILES_LIST_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProfileSummary[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }

  localStorage.setItem(PROFILES_LIST_KEY, JSON.stringify([defaultProfile]));
  return [defaultProfile];
}

export function getLocalHealthData(profileIdOverride?: string): HealthRecordStore | null {
  if (typeof window === 'undefined') return null;
  const activeId = profileIdOverride || getActiveProfileId();
  const key = activeId === 'default' ? LOCAL_STORAGE_KEY : `${PROFILE_DATA_PREFIX}${activeId}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw) as HealthRecordStore;
    }
  } catch {
    // ignore corrupt cache
  }
  return null;
}

export async function syncProfiles(): Promise<ProfileSummary[]> {
  const local = getProfiles();
  if (typeof window === 'undefined' || !supabase) return local;

  try {
    const { data: rows, error } = await supabase
      .from('profiles')
      .select('id, name, age, gender, blood_group')
      .order('updated_at', { ascending: true });

    if (!error && rows && rows.length > 0) {
      const synced: ProfileSummary[] = rows.map((r) => ({
        id: r.id,
        name: r.name,
        age: r.age,
        gender: r.gender,
        bloodGroup: r.blood_group
      }));
      localStorage.setItem(PROFILES_LIST_KEY, JSON.stringify(synced));
      return synced;
    }
  } catch (e) {
    console.error('Supabase syncProfiles error:', e);
  }

  return local;
}

export async function createProfile(input: {
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
}): Promise<ProfileSummary> {
  const profiles = getProfiles();
  const id = `profile_${Date.now()}`;
  const newProfile: ProfileSummary = {
    id,
    name: input.name.trim(),
    age: input.age || 30,
    gender: input.gender || 'Female',
    bloodGroup: input.bloodGroup || 'O+'
  };

  const updatedProfiles = [...profiles, newProfile];
  localStorage.setItem(PROFILES_LIST_KEY, JSON.stringify(updatedProfiles));

  const emptyStore = buildEmptyStore(newProfile);
  localStorage.setItem(`${PROFILE_DATA_PREFIX}${id}`, JSON.stringify(emptyStore));
  localStorage.setItem(`${CATEGORIES_STORAGE_PREFIX}${id}`, JSON.stringify(DEFAULT_CATEGORIES));

  if (supabase) {
    try {
      const { error } = await supabase.from('profiles').upsert({
        id: newProfile.id,
        name: newProfile.name,
        age: newProfile.age,
        gender: newProfile.gender,
        blood_group: newProfile.bloodGroup,
        data: emptyStore,
        categories: DEFAULT_CATEGORIES,
        updated_at: new Date().toISOString()
      });
      if (error) console.error('Supabase createProfile error:', error);
    } catch (e) {
      console.error('Supabase createProfile error:', e);
    }
  }

  return newProfile;
}

export async function updateProfile(
  profileId: string,
  input: {
    name: string;
    age: number;
    gender: string;
    bloodGroup: string;
  }
): Promise<ProfileSummary | null> {
  if (typeof window === 'undefined') return null;

  const trimmedName = input.name.trim();
  if (!trimmedName) return null;

  const safeAge = Number(input.age) > 0 ? Number(input.age) : 30;
  const safeGender = input.gender || 'Female';
  const safeBloodGroup = input.bloodGroup || 'O+';

  const profiles = getProfiles();
  const exists = profiles.some((p) => p.id === profileId);
  if (!exists) return null;

  const updatedProfile: ProfileSummary = {
    id: profileId,
    name: trimmedName,
    age: safeAge,
    gender: safeGender,
    bloodGroup: safeBloodGroup
  };

  const updatedProfiles = profiles.map((p) =>
    p.id === profileId ? updatedProfile : p
  );
  localStorage.setItem(PROFILES_LIST_KEY, JSON.stringify(updatedProfiles));

  // Keep embedded patient info inside that profile's store in sync without touching records
  const currentStore = getLocalHealthData(profileId) || (await getHealthData(profileId));
  const updatedStore: HealthRecordStore = {
    ...currentStore,
    patient: {
      ...currentStore.patient,
      name: trimmedName,
      age: safeAge,
      gender: safeGender,
      bloodGroup: safeBloodGroup
    },
    lastUpdated: new Date().toISOString()
  };

  const dataKey =
    profileId === 'default' ? LOCAL_STORAGE_KEY : `${PROFILE_DATA_PREFIX}${profileId}`;
  localStorage.setItem(dataKey, JSON.stringify(updatedStore));

  if (supabase) {
    try {
      const categories = getLocalCategoriesForProfile(profileId);
      const { error } = await supabase.from('profiles').upsert({
        id: profileId,
        name: updatedProfile.name,
        age: updatedProfile.age,
        gender: updatedProfile.gender,
        blood_group: updatedProfile.bloodGroup,
        data: updatedStore,
        categories,
        updated_at: new Date().toISOString()
      });
      if (error) console.error('Supabase updateProfile error:', error);
    } catch (e) {
      console.error('Supabase updateProfile error:', e);
    }
  } else if (profileId === 'default') {
    try {
      await fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedStore)
      });
    } catch {
      // ignore offline error
    }
  }

  return updatedProfile;
}

export async function deleteProfile(
  profileId: string
): Promise<{ success: boolean; remaining: ProfileSummary[]; nextActiveId: string }> {
  if (typeof window === 'undefined') {
    return { success: false, remaining: [], nextActiveId: 'default' };
  }

  const profiles = getProfiles();
  if (profiles.length <= 1) {
    return { success: false, remaining: profiles, nextActiveId: profiles[0]?.id || 'default' };
  }

  const remaining = profiles.filter((p) => p.id !== profileId);
  if (remaining.length === profiles.length) {
    return { success: false, remaining: profiles, nextActiveId: getActiveProfileId() };
  }

  localStorage.setItem(PROFILES_LIST_KEY, JSON.stringify(remaining));
  if (profileId === 'default') {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  } else {
    localStorage.removeItem(`${PROFILE_DATA_PREFIX}${profileId}`);
  }
  localStorage.removeItem(`${CATEGORIES_STORAGE_PREFIX}${profileId}`);

  const currentActiveId = getActiveProfileId();
  const nextActiveId =
    currentActiveId === profileId ? remaining[0].id : currentActiveId;
  if (currentActiveId === profileId) {
    setActiveProfileId(nextActiveId);
  }

  if (supabase) {
    try {
      const { error } = await supabase.from('profiles').delete().eq('id', profileId);
      if (error) console.error('Supabase deleteProfile error:', error);
    } catch (e) {
      console.error('Supabase deleteProfile error:', e);
    }
  }

  return { success: true, remaining, nextActiveId };
}

export function getLocalCategoriesForProfile(profileId: string): CategoryItem[] {
  if (typeof window === 'undefined') return DEFAULT_CATEGORIES;
  try {
    const saved = localStorage.getItem(`${CATEGORIES_STORAGE_PREFIX}${profileId}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    if (profileId === 'default') {
      const legacy = localStorage.getItem('health_timeline_categories_v1');
      if (legacy) {
        const parsed = JSON.parse(legacy);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_CATEGORIES;
}

export async function syncCategoriesForProfile(profileId: string): Promise<CategoryItem[]> {
  const localCats = getLocalCategoriesForProfile(profileId);
  if (typeof window === 'undefined' || !supabase) return localCats;

  try {
    const { data: row, error } = await supabase
      .from('profiles')
      .select('categories')
      .eq('id', profileId)
      .maybeSingle();

    if (!error && Array.isArray(row?.categories) && row.categories.length > 0) {
      localStorage.setItem(`${CATEGORIES_STORAGE_PREFIX}${profileId}`, JSON.stringify(row.categories));
      return row.categories as CategoryItem[];
    }
  } catch (e) {
    console.error('Supabase syncCategoriesForProfile error:', e);
  }

  return localCats;
}

export async function saveCategoriesForProfile(profileId: string, categories: CategoryItem[]): Promise<void> {
  if (typeof window === 'undefined') return;
  localStorage.setItem(`${CATEGORIES_STORAGE_PREFIX}${profileId}`, JSON.stringify(categories));

  if (supabase) {
    try {
      const { data: existing } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', profileId)
        .maybeSingle();

      if (existing) {
        const { error } = await supabase
          .from('profiles')
          .update({ categories, updated_at: new Date().toISOString() })
          .eq('id', profileId);
        if (error) console.error('Supabase saveCategories error:', error);
      } else {
        const store = await getHealthData(profileId);
        const { error } = await supabase.from('profiles').upsert({
          id: profileId,
          name: store.patient.name,
          age: store.patient.age,
          gender: store.patient.gender,
          blood_group: store.patient.bloodGroup,
          data: store,
          categories,
          updated_at: new Date().toISOString()
        });
        if (error) console.error('Supabase saveCategories upsert error:', error);
      }
    } catch (e) {
      console.error('Supabase saveCategories error:', e);
    }
  }
}

export async function getHealthData(profileIdOverride?: string): Promise<HealthRecordStore> {
  if (typeof window !== 'undefined') {
    const activeId = profileIdOverride || getActiveProfileId();

    if (supabase) {
      try {
        const { data: row, error } = await supabase
          .from('profiles')
          .select('data')
          .eq('id', activeId)
          .maybeSingle();

        if (!error && row?.data) {
          const store = row.data as HealthRecordStore;
          if (activeId === 'default') {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(store));
          } else {
            localStorage.setItem(`${PROFILE_DATA_PREFIX}${activeId}`, JSON.stringify(store));
          }
          return store;
        }
      } catch (e) {
        console.error('Supabase getHealthData error:', e);
      }
    }

    if (activeId !== 'default') {
      const profileRaw = localStorage.getItem(`${PROFILE_DATA_PREFIX}${activeId}`);
      if (profileRaw) {
        try {
          return JSON.parse(profileRaw);
        } catch {
          // fallback to clean empty store for this profile
        }
      }
      const profileMeta = getProfiles().find((p) => p.id === activeId);
      if (profileMeta) {
        return buildEmptyStore(profileMeta);
      }
      return buildEmptyStore({
        id: activeId,
        name: 'Patient',
        age: 30,
        gender: 'Female',
        bloodGroup: 'O+'
      });
    }

    try {
      const response = await fetch('/api/data', { cache: 'no-store' });
      if (response.ok) {
        const data = await response.json();
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
        return data;
      }
    } catch {
      // fallback below
    }

    const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {}
    }
  }

  return initialHealthData;
}

export async function saveHealthData(data: HealthRecordStore, profileIdOverride?: string): Promise<boolean> {
  if (typeof window !== 'undefined') {
    const activeId = profileIdOverride || getActiveProfileId();

    if (activeId !== 'default') {
      localStorage.setItem(`${PROFILE_DATA_PREFIX}${activeId}`, JSON.stringify(data));
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
    }

    if (supabase) {
      try {
        const categories = getLocalCategoriesForProfile(activeId);
        const { error } = await supabase
          .from('profiles')
          .upsert({
            id: activeId,
            name: data.patient.name,
            age: data.patient.age,
            gender: data.patient.gender,
            blood_group: data.patient.bloodGroup,
            data,
            categories,
            updated_at: new Date().toISOString()
          });
        if (!error) return true;
        console.error('Supabase saveHealthData error:', error);
      } catch (e) {
        console.error('Supabase saveHealthData error:', e);
      }
    }

    if (activeId !== 'default') {
      return true;
    }

    try {
      const response = await fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      return response.ok;
    } catch (e) {
      console.error('Error saving to server:', e);
      return false;
    }
  }
  return false;
}

export async function uploadReportFile(
  file: File,
  category?: string
): Promise<{ url: string; fileType: 'image' | 'pdf' } | null> {
  const isPdf = file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf');
  const contentType = file.type || (isPdf ? 'application/pdf' : 'image/jpeg');

  // Primary: Server upload API (saves to Google Drive when configured, else local disk)
  try {
    const activeId = getActiveProfileId();
    const activeProfile = getProfiles().find((p) => p.id === activeId);
    const formData = new FormData();
    formData.append('file', file);
    if (activeProfile?.name) {
      formData.append('profileName', activeProfile.name);
    }
    if (category) {
      formData.append('category', category);
    }
    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData
    });
    if (res.ok) {
      const data = await res.json();
      return { url: data.url, fileType: data.fileType };
    }
  } catch (error) {
    console.error('Failed to upload file to server:', error);
  }

  // Fallback: Supabase Storage
  if (supabase) {
    try {
      const activeId = getActiveProfileId();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const filePath = `${activeId}/${Date.now()}_${safeName}`;
      const { error } = await supabase.storage
        .from('medical-reports')
        .upload(filePath, file, { contentType, upsert: false });

      if (!error) {
        const { data: urlData } = supabase.storage
          .from('medical-reports')
          .getPublicUrl(filePath);
        return {
          url: urlData.publicUrl,
          fileType: isPdf ? 'pdf' : 'image'
        };
      }
      console.error('Supabase storage upload error:', error);
    } catch (e) {
      console.error('Supabase storage upload error:', e);
    }
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        url: reader.result as string,
        fileType: isPdf ? 'pdf' : 'image'
      });
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

export async function deleteReportFile(fileUrl?: string | null): Promise<boolean> {
  if (!fileUrl || typeof window === 'undefined') return false;

  // Match Google Drive proxy URL: /api/files/<fileId>
  const driveMatch = /\/api\/files\/([a-zA-Z0-9_-]+)/.exec(fileUrl);
  if (driveMatch) {
    const fileId = driveMatch[1];
    try {
      const res = await fetch(`/api/files/${fileId}`, { method: 'DELETE' });
      return res.ok;
    } catch (error) {
      console.error('Failed to delete Google Drive file:', error);
      return false;
    }
  }

  return false;
}
