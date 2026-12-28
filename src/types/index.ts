export type ReportCategory =
  | 'blood_test'
  | 'radiology'
  | 'prescription'
  | 'discharge_summary'
  | 'cardiac'
  | 'pathology'
  | 'chemo'
  | 'surgical'
  | 'plan'
  | 'other';

export type EventType =
  | 'consultation'
  | 'lab_test'
  | 'procedure'
  | 'hospitalization'
  | 'emergency'
  | 'followup';

export interface MedicalReport {
  id: string;
  title: string;
  category: ReportCategory;
  date: string;
  doctorName: string;
  hospitalOrLab: string;
  fileUrl: string;
  fileType: 'image' | 'pdf' | 'document';
  summary: string;
  keyValues?: { label: string; value: string; isAbnormal?: boolean }[];
  tags: string[];
  criticalFlags?: string[];
}

export type EventCategoryTag = 'all' | 'chemo' | 'radiology' | 'surgical' | 'others';

export type PastelTheme =
  | 'purple'
  | 'mint'
  | 'pink'
  | 'blue'
  | 'cyan'
  | 'lavender'
  | 'rose'
  | 'amber';

export interface TimelineEvent {
  id: string;
  date: string;
  dayLabel?: string;
  title: string;
  eventType: EventType;
  categoryTag?: 'chemo' | 'radiology' | 'surgical' | 'others';
  categoryId?: string;
  categoryLabel?: string;
  colorTheme?: PastelTheme;
  doctorName: string;
  specialty: string;
  hospitalOrClinic: string;
  symptoms: string;
  diagnosis: string;
  adviceNotes: string;
  prescriptionsGiven?: string[];
  attachedReportIds: string[];
  reportButtonLabel?: string;
  nextFollowupDate?: string;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  timing: {
    morning: boolean;
    afternoon: boolean;
    night: boolean;
    beforeFood: boolean;
  };
  startDate: string;
  prescribedBy: string;
  reason: string;
  status: 'active' | 'paused' | 'discontinued';
}

export interface PatientProfile {
  name: string;
  relationship: string;
  age: number;
  gender: string;
  bloodGroup: string;
  weight?: string;
  chronicConditions: string[];
  allergies: string[];
  emergencyContact: {
    name: string;
    relation: string;
    phone: string;
  };
  primaryPhysician: {
    name: string;
    phone: string;
    clinic: string;
  };
  notes: string;
}

export interface HealthRecordStore {
  patient: PatientProfile;
  timeline: TimelineEvent[];
  reports: MedicalReport[];
  medications: Medication[];
  lastUpdated: string;
}
