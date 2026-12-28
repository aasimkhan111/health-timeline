'use client';

import React from 'react';
import { Search, X, Sparkles, Filter } from 'lucide-react';

interface SearchAndFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  matchCount: number;
}

export default function SearchAndFilters({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  matchCount
}: SearchAndFiltersProps) {
  const categories: { id: string; label: string; icon: string }[] = [
    { id: 'all', label: 'All Records', icon: '✨' },
    { id: 'blood_test', label: 'Blood & Lab Tests', icon: '🩸' },
    { id: 'radiology', label: 'Ultrasound / X-Ray / Scans', icon: '🩻' },
    { id: 'prescription', label: 'Prescriptions (Rx)', icon: '💊' },
    { id: 'cardiac', label: 'Cardiac & ECG', icon: '🫀' },
    { id: 'discharge_summary', label: 'Hospital & Surgery', icon: '🏥' }
  ];

  return (
    <div className="search-filter-section" id="search-filter-container">
      <div className="search-input-box">
        <Search size={22} className="search-icon" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Instant search reports, test parameters, doctors, or hospitals (e.g. 'HbA1c', 'Ultrasound', 'CBC', 'Sharma')..."
          id="main-search-input"
          autoComplete="off"
        />
        {searchQuery && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            id="clear-search-btn"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div className="filter-categories" id="filter-category-chips">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`filter-chip ${selectedCategory === cat.id ? 'active' : ''}`}
              onClick={() => onCategoryChange(cat.id)}
              id={`filter-chip-${cat.id}`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        <div style={{
          fontSize: '0.82rem',
          color: 'var(--primary)',
          fontWeight: 700,
          background: 'var(--bg-ice)',
          padding: '6px 14px',
          borderRadius: 'var(--radius-full)',
          border: '1px solid var(--border-subtle)'
        }}>
          {matchCount} {matchCount === 1 ? 'record found' : 'records found'}
        </div>
      </div>
    </div>
  );
}
