'use client';

import React, { useState, useEffect } from 'react';
import { Share2, Sun, Moon, Plus, Menu } from 'lucide-react';

interface NavbarProps {
  onOpenShareModal: () => void;
  onOpenAddModal?: () => void;
  onToggleSidebar?: () => void;
  patientName?: string;
}

export default function Navbar({
  onOpenShareModal,
  onOpenAddModal,
  onToggleSidebar,
  patientName = "Mrs. Shanti Devi"
}: NavbarProps) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const savedTheme = localStorage.getItem('care_theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('care_theme', nextTheme);
  };

  return (
    <header className="navbar-wrapper">
      <div className="navbar">
        <div className="navbar-brand">
          {onToggleSidebar && (
            <button
              type="button"
              className="btn-icon-only sidebar-toggle-btn"
              onClick={onToggleSidebar}
              aria-label="Toggle Navigation Sidebar"
              id="sidebar-toggle-btn"
            >
              <Menu size={18} />
            </button>
          )}
          <span className="navbar-mobile-title">{patientName}</span>
        </div>

        <div className="nav-actions">
          {onOpenAddModal && (
            <button
              type="button"
              onClick={onOpenAddModal}
              className="btn btn-primary nav-btn-compact"
              id="nav-btn-add-record"
            >
              <Plus size={15} />
              <span className="hide-on-small">Add Record</span>
              <span className="show-on-small">Add</span>
            </button>
          )}

          {/* 1-Click WhatsApp Share */}
          <button
            type="button"
            onClick={onOpenShareModal}
            className="btn btn-share nav-btn-compact"
            id="nav-btn-share"
            title="Share 1-click link via WhatsApp or QR Code"
          >
            <Share2 size={15} />
            <span className="hide-on-small">Share Link</span>
            <span className="show-on-small">Share</span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="btn-icon-only"
            aria-label="Toggle dark/light theme"
            id="nav-btn-theme"
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
      </div>
    </header>
  );
}
