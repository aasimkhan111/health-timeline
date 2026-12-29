'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ShieldAlert, X, Loader2, Trash2 } from 'lucide-react';

const REQUIRED_DELETE_PIN = '2011';

interface DeletePinModalProps {
  isOpen: boolean;
  title?: string;
  itemName?: string;
  description?: string;
  onCancel: () => void;
  onConfirm: () => Promise<void> | void;
}

export default function DeletePinModal({
  isOpen,
  title = 'Confirm Permanent Delete',
  itemName,
  description,
  onCancel,
  onConfirm
}: DeletePinModalProps) {
  const [digits, setDigits] = useState<string[]>(['', '', '', '']);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setDigits(['', '', '', '']);
    setError('');
    setShake(false);
    setIsDeleting(false);
    const timer = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 60);
    return () => clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, isDeleting, onCancel]);

  if (!isOpen) return null;

  const verifyAndExecute = async (pinValue: string) => {
    if (isDeleting) return;
    if (pinValue.length < 4) {
      setError('Please enter all 4 digits.');
      return;
    }

    if (pinValue !== REQUIRED_DELETE_PIN) {
      setError('Incorrect PIN. Please try again.');
      setShake(true);
      setTimeout(() => setShake(false), 420);
      setDigits(['', '', '', '']);
      setTimeout(() => inputRefs.current[0]?.focus(), 30);
      return;
    }

    setError('');
    setIsDeleting(true);
    try {
      await onConfirm();
    } catch {
      setError('Delete failed. Please try again.');
      setIsDeleting(false);
    }
  };

  const handleDigitChange = (index: number, raw: string) => {
    if (isDeleting) return;
    const numeric = raw.replace(/\D/g, '');
    if (!numeric) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      setError('');
      return;
    }

    // Handle multi-digit paste or fast mobile autocomplete
    if (numeric.length > 1) {
      const chars = numeric.slice(0, 4).split('');
      const next = ['', '', '', ''];
      chars.forEach((ch, i) => {
        next[i] = ch;
      });
      setDigits(next);
      setError('');
      const focusIdx = Math.min(chars.length, 3);
      inputRefs.current[focusIdx]?.focus();
      if (chars.length === 4) {
        verifyAndExecute(next.join(''));
      }
      return;
    }

    const next = [...digits];
    next[index] = numeric;
    setDigits(next);
    setError('');

    if (index < 3) {
      inputRefs.current[index + 1]?.focus();
    } else {
      verifyAndExecute(next.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      verifyAndExecute(digits.join(''));
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (!pasted) return;
    const next = ['', '', '', ''];
    pasted.split('').forEach((ch, i) => {
      next[i] = ch;
    });
    setDigits(next);
    setError('');
    if (pasted.length === 4) {
      verifyAndExecute(pasted);
    } else {
      inputRefs.current[Math.min(pasted.length, 3)]?.focus();
    }
  };

  const filledCount = digits.filter(Boolean).length;

  return (
    <div
      className="pin-modal-overlay"
      onClick={(e) => {
        e.stopPropagation();
        if (!isDeleting) onCancel();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
      id="delete-pin-modal"
    >
      <div
        className={`pin-modal-card ${shake ? 'pin-shake' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="pin-close-btn"
          onClick={onCancel}
          disabled={isDeleting}
          aria-label="Cancel delete"
        >
          <X size={18} />
        </button>

        <div className="pin-icon-wrap">
          <ShieldAlert size={24} />
        </div>

        <h3 id="pin-modal-title" className="pin-title">
          {title}
        </h3>

        <p className="pin-desc">
          {description
            ? description
            : itemName
              ? `Enter the 4-digit PIN to permanently delete "${itemName}". This cannot be undone.`
              : 'Enter the 4-digit security PIN to permanently delete this item.'}
        </p>

        <div className="pin-boxes" aria-label="4-digit PIN">
          {digits.map((digit, i) => (
            <input
              key={i}
              ref={(el) => {
                inputRefs.current[i] = el;
              }}
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={4}
              autoComplete="one-time-code"
              className={`pin-box ${digit ? 'is-filled' : ''} ${error ? 'is-error' : ''}`}
              value={digit}
              disabled={isDeleting}
              onChange={(e) => handleDigitChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={handlePaste}
              aria-label={`PIN digit ${i + 1}`}
            />
          ))}
        </div>

        {error ? (
          <div className="pin-error-text" role="alert">
            {error}
          </div>
        ) : (
          <div className="pin-hint-text">4-digit security PIN required</div>
        )}

        <div className="pin-actions">
          <button
            type="button"
            className="btn btn-secondary pin-btn"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn pin-btn pin-btn-danger"
            onClick={() => verifyAndExecute(digits.join(''))}
            disabled={isDeleting || filledCount < 4}
            id="pin-confirm-delete-btn"
          >
            {isDeleting ? (
              <>
                <Loader2 size={15} className="file-loader-spinner" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 size={14} />
                <span>Delete</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
