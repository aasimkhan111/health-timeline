'use client';

import React from 'react';
import { PatientProfile, Medication } from '@/types';
import { Pill, PhoneCall, Stethoscope, HeartPulse, ShieldAlert, Sparkles, UserCheck } from 'lucide-react';

interface PatientSummaryCardProps {
  patient: PatientProfile;
  medications: Medication[];
}

export default function PatientSummaryCard({ patient, medications }: PatientSummaryCardProps) {
  const activeMeds = medications.filter(m => m.status === 'active');

  return (
    <div className="patient-card" id="patient-summary-card">
      <div className="patient-header">
        <div className="patient-meta-primary">
          <div className="patient-avatar">
            {patient.name.charAt(patient.name.indexOf(' ') + 1) || 'S'}
          </div>
          <div className="patient-name-group">
            <h2>{patient.name}</h2>
            <div className="patient-quick-stats">
              <span className="stat-pill">{patient.relationship || 'Mother'}</span>
              <span className="stat-pill">{patient.age} Yrs • {patient.gender}</span>
              <span className="stat-pill blood">Blood Group: {patient.bloodGroup}</span>
              {patient.weight && <span className="stat-pill">Weight: {patient.weight}</span>}
              <span className="stat-pill active-alert">Clinical Profile Verified</span>
            </div>
          </div>
        </div>

        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          background: 'var(--bg-ice)',
          padding: '14px 20px',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-subtle)'
        }}>
          <div style={{ fontSize: '0.76rem', textTransform: 'uppercase', fontWeight: 800, color: 'var(--primary)', letterSpacing: '0.06em' }}>
            Attending Physician
          </div>
          <div style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {patient.primaryPhysician.name}
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            {patient.primaryPhysician.clinic}
          </div>
        </div>
      </div>

      <div className="patient-details-grid">
        {/* Drug Allergies */}
        <div className="patient-detail-box" style={{ background: 'var(--rose-bg)', borderColor: 'var(--rose-border)' }}>
          <h4 style={{ color: 'var(--rose)' }}>
            <ShieldAlert size={16} /> Known Drug Allergies
          </h4>
          <div className="chip-group">
            {patient.allergies.length > 0 ? (
              patient.allergies.map((allergy, idx) => (
                <span key={idx} className="chip allergy">
                  ⚠️ {allergy}
                </span>
              ))
            ) : (
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>No known allergies</span>
            )}
          </div>
        </div>

        {/* Chronic Conditions */}
        <div className="patient-detail-box">
          <h4 style={{ color: 'var(--primary)' }}>
            <HeartPulse size={16} /> Chronic Conditions
          </h4>
          <div className="chip-group">
            {patient.chronicConditions.map((condition, idx) => (
              <span key={idx} className="chip">
                {condition}
              </span>
            ))}
          </div>
        </div>

        {/* Active Meds Glance */}
        <div className="patient-detail-box">
          <h4 style={{ color: 'var(--emerald)' }}>
            <Pill size={16} /> Active Daily Medicines ({activeMeds.length})
          </h4>
          <div className="chip-group">
            {activeMeds.map((med) => (
              <span key={med.id} className="chip med" title={`${med.dosage} • ${med.frequency}`}>
                💊 {med.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Emergency contact & care notes */}
      <div style={{
        marginTop: '20px',
        paddingTop: '18px',
        borderTop: '1px solid var(--border-subtle)',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '14px',
        fontSize: '0.86rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--primary-subtle)',
            color: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <PhoneCall size={15} />
          </div>
          <span>
            <strong style={{ color: 'var(--text-primary)' }}>Caregiver &amp; Emergency:</strong> {patient.emergencyContact.name} ({patient.emergencyContact.relation}) —{' '}
            <a href={`tel:${patient.emergencyContact.phone}`} style={{ color: 'var(--primary)', fontWeight: 800 }}>
              {patient.emergencyContact.phone}
            </a>
          </span>
        </div>

        <div style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
          {patient.notes}
        </div>
      </div>
    </div>
  );
}
