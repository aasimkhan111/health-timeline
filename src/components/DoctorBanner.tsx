'use client';

import React from 'react';
import { Activity, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface DoctorBannerProps {
  patientName: string;
  age: number;
  gender: string;
  bloodGroup: string;
  allergies: string[];
}

export default function DoctorBanner({
  patientName,
  age,
  gender,
  bloodGroup,
  allergies
}: DoctorBannerProps) {
  return (
    <div className="doctor-hero-banner" id="clinical-hero-banner">
      <div className="doctor-banner-content">
        <div className="doctor-banner-avatar">
          <Activity size={28} />
        </div>
        <div>
          <div className="doctor-banner-title">
            Clinical Health Dossier • {patientName} ({age}y/{gender})
          </div>
          <div className="doctor-banner-sub">
            Instant access to complete treatment timeline, diagnostic scans, lab parameters &amp; active daily prescriptions. Click any report card to view high-resolution details with zoom.
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
        <span className="badge badge-emergency" style={{ fontSize: '0.82rem', padding: '6px 14px' }}>
          <ShieldAlert size={15} /> <strong>Allergy Alert:</strong> {allergies.join(', ') || 'None reported'}
        </span>
        <span className="badge badge-primary" style={{ fontSize: '0.82rem', padding: '6px 14px' }}>
          <strong>Blood Group: {bloodGroup}</strong>
        </span>
        <span className="badge badge-success" style={{ fontSize: '0.82rem', padding: '6px 14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: 'var(--emerald)',
            boxShadow: '0 0 8px var(--emerald)'
          }} />
          <span>Live Dossier</span>
        </span>
      </div>
    </div>
  );
}
