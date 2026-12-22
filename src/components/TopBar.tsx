/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { TranslationDictionary } from '../lib/i18n';
import type { ViewMode } from '../types';

interface TopBarProps {
  t: TranslationDictionary;
  activeView: ViewMode;
  onNavigate: (view: ViewMode) => void;
  onToggleLanguage: () => void;
}

export function TopBar({ t, activeView, onNavigate, onToggleLanguage }: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: ViewMode; label: string }[] = [
    { id: 'lookup', label: t.navLookup },
    { id: 'compare', label: t.navCompare },
    { id: 'roles', label: t.navRoles },
    { id: 'rti', label: t.navRti },
    { id: 'import', label: t.navImport },
  ];

  const handleSelect = (id: ViewMode) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#E2DDD3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand wordmark + creator credit */}
        <div className="flex flex-col lg:flex-row lg:items-baseline lg:gap-2.5 shrink-0 min-w-0">
          <button
            type="button"
            onClick={() => handleSelect('lookup')}
            className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#0F172A] leading-tight whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C26D1F] rounded-sm"
          >
            {t.brandTitle}
          </button>
          <span className="text-[11px] font-medium text-[#64748B] leading-tight whitespace-nowrap shrink-0">
            Built by Aarya Sheth
          </span>
        </div>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569]" aria-label="Primary">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C26D1F] rounded-sm ${
                  isActive
                    ? 'text-[#0F172A] font-semibold'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="block absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#0F172A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (English / Gujarati toggle) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-[#0F172A] bg-white border border-[#D4CEC2] rounded-md hover:bg-[#F2EEE6] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C26D1F]"
            aria-label="Toggle language between English and Gujarati"
          >
            {t.langToggleLabel}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 text-[#0F172A] rounded-md hover:bg-[#F2EEE6] transition-colors"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          className="md:hidden bg-[#FBF9F5] border-t border-[#E2DDD3] px-4 py-3 flex flex-col gap-1"
          aria-label="Mobile navigation"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full text-left px-3 py-2.5 text-sm rounded-md transition-colors ${
                  isActive
                    ? 'bg-[#F2EEE6] text-[#0F172A] font-semibold'
                    : 'text-[#334155] hover:bg-[#F2EEE6]/60'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
