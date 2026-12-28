'use client';

import React, { useState, useEffect } from 'react';
import { X, Copy, Check, MessageSquare, ExternalLink, Smartphone, Monitor } from 'lucide-react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientName?: string;
}

export default function ShareModal({ isOpen, onClose, patientName = "Mrs. Shanti Devi" }: ShareModalProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const origin = window.location.origin;
      setShareUrl(origin);
    }
  }, []);

  if (!isOpen) return null;

  const whatsappMessage = `Namaste 🙏\n\nHere is the complete medical treatment timeline and reports archive for ${patientName} (58/F):\n\n🔗 ${shareUrl}\n\nAll diagnostic test reports (HbA1c, CBC, Ultrasound, Knee X-Ray) and active prescriptions can be inspected directly in 1-click without any login.`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(whatsappMessage);
    setCopiedMsg(true);
    setTimeout(() => setCopiedMsg(false), 2200);
  };

  const handleOpenWhatsApp = () => {
    const encoded = encodeURIComponent(whatsappMessage);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareUrl)}`;

  return (
    <div className="modal-overlay" onClick={onClose} id="share-modal-overlay">
      <div
        className="modal-content"
        style={{ maxWidth: '620px' }}
        onClick={(e) => e.stopPropagation()}
        id="share-modal-dialog"
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <h3>Share Medical Dossier Link</h3>
            <p>Anyone opening this link can view reports and treatment timeline instantly on phone or computer</p>
          </div>
          <button
            type="button"
            className="btn-icon-only"
            onClick={onClose}
            aria-label="Close dialog"
            id="close-share-modal-btn"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Quick URL Box */}
          <div>
            <label style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Direct 1-Click Link:
            </label>
            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <input
                type="text"
                readOnly
                value={shareUrl}
                style={{
                  flex: 1,
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.9rem',
                  background: 'var(--bg-ice)',
                  borderRadius: 'var(--radius-md)'
                }}
                id="share-url-input"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="btn btn-primary"
                id="copy-share-url-btn"
              >
                {copiedLink ? <Check size={16} /> : <Copy size={16} />}
                <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>

          {/* WhatsApp 1-Click Action */}
          <div style={{
            background: 'var(--emerald-bg)',
            border: '1px solid var(--emerald-border)',
            padding: '18px',
            borderRadius: 'var(--radius-xl)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontWeight: 800, fontSize: '0.96rem', color: 'var(--emerald)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MessageSquare size={18} /> WhatsApp Ready-to-Send Note
              </span>
              <button
                type="button"
                onClick={handleCopyMessage}
                style={{ fontSize: '0.82rem', color: 'var(--emerald)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px' }}
                id="copy-whatsapp-text-btn"
              >
                {copiedMsg ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedMsg ? 'Message Copied!' : 'Copy Message'}</span>
              </button>
            </div>

            <p style={{
              fontSize: '0.85rem',
              color: 'var(--text-primary)',
              background: 'var(--bg-card)',
              padding: '14px',
              borderRadius: 'var(--radius-md)',
              whiteSpace: 'pre-line',
              border: '1px solid var(--border-subtle)',
              lineHeight: 1.5
            }}>
              {whatsappMessage}
            </p>

            <button
              type="button"
              onClick={handleOpenWhatsApp}
              className="btn btn-share"
              style={{ width: '100%', marginTop: '14px', padding: '12px' }}
              id="send-whatsapp-btn"
            >
              <MessageSquare size={18} />
              <span>Send Directly via WhatsApp</span>
            </button>
          </div>

          {/* QR Code and Multi-device */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-ice)',
            padding: '18px 22px',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border-subtle)'
          }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '4px' }}>
                Scan with Phone Camera
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', maxWidth: '300px', lineHeight: 1.45 }}>
                Doctor or family members can scan this QR code directly with their smartphone camera to open reports immediately.
              </p>
              <div style={{ display: 'flex', gap: '14px', marginTop: '12px', fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 700 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Smartphone size={15} /> Mobile View
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Monitor size={15} /> Windows / Mac
                </span>
              </div>
            </div>

            <div style={{
              background: '#ffffff',
              padding: '10px',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrCodeUrl}
                alt="Medical Dossier QR Code"
                width={125}
                height={125}
                style={{ borderRadius: '6px' }}
              />
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" onClick={handleCopyLink} className="btn btn-secondary">
            {copiedLink ? <Check size={16} color="var(--emerald)" /> : <Copy size={16} />}
            <span>Copy Link</span>
          </button>
          <button type="button" onClick={onClose} className="btn btn-primary" id="done-share-btn">
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
