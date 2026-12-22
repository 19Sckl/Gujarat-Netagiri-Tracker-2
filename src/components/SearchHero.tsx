/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowRight, ChevronDown, ChevronUp, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { TranslationDictionary } from '../lib/i18n';
import type { ConstituencyRecord, Language } from '../types';
import { RajyaSabhaSection } from './RajyaSabhaSection';

const HERO_IMAGE_SRC = '/assets/aistudio/image_27a9ea24.png';
const DEFAULT_OPEN_DISTRICTS = new Set(['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot']);

interface SearchHeroProps {
  t: TranslationDictionary;
  lang: Language;
  constituencies: ConstituencyRecord[];
  rtiCountBySeat: Record<string, number>;
  onSelectConstituency: (id: string) => void;
  onNavigateImport: () => void;
}

export function SearchHero({
  t,
  lang,
  constituencies,
  rtiCountBySeat,
  onSelectConstituency,
  onNavigateImport,
}: SearchHeroProps) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [districtFilter, setDistrictFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'General' | 'SC' | 'ST'>('ALL');
  const [partyFilter, setPartyFilter] = useState<string>('ALL');
  const [scopeMode, setScopeMode] = useState<'all' | 'detailed'>('all');
  const [expandedDistricts, setExpandedDistricts] = useState<Set<string>>(
    () => new Set(DEFAULT_OPEN_DISTRICTS),
  );
  const [imageError, setImageError] = useState(false);

  const detailedCount = useMemo(
    () => constituencies.filter((c) => c.dataOrigin === 'verified_detailed').length,
    [constituencies],
  );

  const districts = useMemo(() => {
    const seen = new Map<string, string>();
    constituencies.forEach((c) => {
      if (!seen.has(c.district)) {
        seen.set(c.district, lang === 'gu' ? c.districtGu : c.district);
      }
    });
    return Array.from(seen.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [constituencies, lang]);

  const parties = useMemo(() => {
    const counts = new Map<string, number>();
    constituencies.forEach((c) => {
      counts.set(c.mla.party, (counts.get(c.mla.party) ?? 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([party]) => party);
  }, [constituencies]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return constituencies.filter((c) => {
      const haystack = [
        String(c.acNumber),
        `ac ${c.acNumber}`,
        c.nameEn,
        c.nameGu,
        c.city,
        c.cityGu,
        c.district,
        c.districtGu,
        c.lokSabhaNameEn,
        c.lokSabhaNameGu,
        c.mla.nameEn,
        c.mla.nameGu,
        c.mla.party,
        c.mp.nameEn,
        c.mp.nameGu,
        ...c.pinCodes,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [constituencies, query]);

  const hasActiveFilters =
    districtFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    partyFilter !== 'ALL' ||
    scopeMode === 'detailed';

  const filteredDirectory = useMemo(() => {
    return constituencies.filter((c) => {
      if (scopeMode === 'detailed' && c.dataOrigin !== 'verified_detailed') return false;
      if (districtFilter !== 'ALL' && c.district !== districtFilter) return false;
      if (categoryFilter !== 'ALL' && c.reservedCategory !== categoryFilter) return false;
      if (partyFilter !== 'ALL' && c.mla.party !== partyFilter) return false;
      return true;
    });
  }, [categoryFilter, constituencies, districtFilter, partyFilter, scopeMode]);

  const groupedByDistrict = useMemo(() => {
    const groups = new Map<
      string,
      { key: string; label: string; seats: ConstituencyRecord[]; lokSabhas: Set<string> }
    >();
    filteredDirectory.forEach((seat) => {
      const existing = groups.get(seat.district);
      const lsLabel = lang === 'gu' ? seat.lokSabhaNameGu : seat.lokSabhaNameEn;
      if (existing) {
        existing.seats.push(seat);
        existing.lokSabhas.add(lsLabel);
      } else {
        groups.set(seat.district, {
          key: seat.district,
          label: lang === 'gu' ? seat.districtGu : seat.district,
          seats: [seat],
          lokSabhas: new Set([lsLabel]),
        });
      }
    });
    return Array.from(groups.values()).sort((a, b) => a.key.localeCompare(b.key));
  }, [filteredDirectory, lang]);

  const toggleDistrict = (key: string) => {
    setExpandedDistricts((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleExpandAll = () => {
    setExpandedDistricts(new Set(groupedByDistrict.map((g) => g.key)));
  };

  const handleCollapseAll = () => {
    setExpandedDistricts(new Set());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (matches.length > 0) {
      const target = matches[Math.min(activeIndex, matches.length - 1)];
      onSelectConstituency(target.id);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (matches.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % matches.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + matches.length) % matches.length);
    }
  };

  const showDropdown = isFocused && query.trim().length > 0;

  return (
    <div>
      {/* Editorial 2-Column Hero Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#C26D1F] tracking-wide mb-4">
              {t.heroKicker}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.9rem] font-semibold leading-[1.15] tracking-tight text-[#0F172A] mb-5">
              {t.heroTitle}
            </h1>
            <p className="text-base text-[#334155] leading-relaxed max-w-2xl mb-8">
              {t.heroDescription}
            </p>

            {/* Search Hero Bar with Auto-Suggest */}
            <div className="relative max-w-2xl">
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setActiveIndex(0);
                    }}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => window.setTimeout(() => setIsFocused(false), 180)}
                    onKeyDown={handleKeyDown}
                    placeholder={t.searchPlaceholder}
                    aria-label={t.searchPlaceholder}
                    aria-autocomplete="list"
                    aria-expanded={showDropdown}
                    className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-[#C9C1B2] rounded-md text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F172A] focus:ring-2 focus:ring-[#0F172A]/10 transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-3 text-sm font-medium text-white bg-[#0F172A] rounded-md hover:bg-[#1E293B] transition-colors duration-150 whitespace-nowrap shrink-0 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C26D1F]"
                >
                  <span>{t.searchButton}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>

              {/* Quick sample PIN shortcuts */}
              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B]">
                <span>{lang === 'gu' ? 'ઉદાહરણ પિન:' : 'Try PIN:'}</span>
                {['380061', '380009', '395007', '390001', '360001'].map((pin, idx) => (
                  <span key={pin} className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const hit = constituencies.find((c) => c.pinCodes.includes(pin));
                        if (hit) onSelectConstituency(hit.id);
                      }}
                      className="font-mono tabular-nums text-[#0F172A] underline decoration-[#C9C1B2] underline-offset-4 hover:decoration-[#C26D1F] transition-colors"
                    >
                      {pin}
                    </button>
                    {idx < 4 && <span aria-hidden="true">·</span>}
                  </span>
                ))}
              </div>

              {/* Auto-suggest Dropdown */}
              {showDropdown && (
                <div
                  role="listbox"
                  className="absolute left-0 right-0 mt-2 bg-white border border-[#D4CEC2] rounded-md shadow-lg overflow-hidden z-30 max-h-80 overflow-y-auto"
                >
                  {matches.length > 0 ? (
                    <>
                      {matches.slice(0, 24).map((seat, idx) => (
                        <button
                          key={seat.id}
                          type="button"
                          role="option"
                          aria-selected={idx === activeIndex}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            onSelectConstituency(seat.id);
                          }}
                          className={`w-full text-left px-4 py-3 flex items-center justify-between gap-4 border-b border-[#F2EEE6] last:border-b-0 transition-colors ${
                            idx === activeIndex ? 'bg-[#FBF1E6]' : 'hover:bg-[#FBF9F5]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#0F172A] truncate">
                              {lang === 'gu' ? seat.nameGu : seat.nameEn}
                            </div>
                            <div className="text-xs text-[#64748B] truncate mt-0.5">
                              <span>AC {seat.acNumber}</span>
                              <span aria-hidden="true" className="mx-1.5">·</span>
                              <span>{lang === 'gu' ? seat.districtGu : seat.district}</span>
                              <span aria-hidden="true" className="mx-1.5">·</span>
                              <span>
                                {lang === 'gu' ? seat.mla.nameGu : seat.mla.nameEn} ({seat.mla.party})
                              </span>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-mono text-xs tabular-nums text-[#0F766E]">
                              {seat.pinCodes[0]}
                            </div>
                            <div className="text-[11px] text-[#64748B]">
                              {lang === 'gu' ? seat.lokSabhaNameGu : seat.lokSabhaNameEn} LS
                            </div>
                          </div>
                        </button>
                      ))}
                      {matches.length > 24 && (
                        <div className="px-4 py-2 text-[11px] text-[#64748B] bg-[#FBF9F5] border-t border-[#EAE5DA]">
                          Showing 24 of {matches.length} matching seats — refine search to narrow down.
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="px-4 py-5 text-sm">
                      <p className="font-medium text-[#0F172A] mb-1">{t.searchNoResults}</p>
                      <p className="text-xs text-[#64748B] leading-relaxed mb-3">
                        {t.searchNoResultsHint}
                      </p>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          onNavigateImport();
                        }}
                        className="text-xs font-medium text-[#C26D1F] underline underline-offset-4 hover:text-[#9A5314]"
                      >
                        {t.navImport}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Editorial Architectural Visual */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative w-full h-64 sm:h-80 lg:h-full min-h-[260px] rounded-md overflow-hidden border border-[#E2DDD3] bg-[#EDE8DF]">
              {!imageError ? (
                <img
                  src={HERO_IMAGE_SRC}
                  alt="Vitthalbhai Patel Bhavan, Gujarat Vidhan Sabha building in Gandhinagar"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#F2EEE6] via-[#E8E0D2] to-[#DDD3C2] flex flex-col items-center justify-center p-8 text-center">
                  <p className="font-serif text-xl text-[#0F172A] mb-2">{t.brandTitle}</p>
                  <p className="text-xs text-[#475569]">{t.heroKicker}</p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/40 to-transparent p-4 sm:p-5">
                <p className="text-xs text-white/95 font-medium">
                  {lang === 'gu'
                    ? 'વિઠ્ઠલભાઈ પટેલ ભવન · ગુજરાત વિધાનસભા, ગાંધીનગર'
                    : 'Vitthalbhai Patel Bhavan · Gujarat Vidhan Sabha, Gandhinagar'}
                </p>
                <p className="text-[11px] text-white/80 mt-0.5">
                  {lang === 'gu'
                    ? 'સ્ત્રોત: PRS India · MyNeta / ADR · ECI · eCourts · MoSPI'
                    : 'Sources: PRS India · MyNeta / ADR · ECI · eCourts · MoSPI'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statewide Reference Benchmarks Strip (full-width 4-column editorial row) */}
      <section className="border-y border-[#E2DDD3] bg-[#F2EEE6]/55">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-xs font-medium text-[#475569] mb-5">
            {t.statewideReferenceTitle}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            <div>
              <p className="text-xs text-[#64748B]">{t.mlaAnnualFundLabel}</p>
              <p className="font-mono tabular-nums text-2xl font-semibold text-[#C26D1F] mt-1">
                {t.mlaAnnualFundValue}
              </p>
              <p className="text-xs text-[#475569] leading-relaxed mt-1.5">
                {t.mlaAnnualFundNote}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">{t.mpAnnualFundLabel}</p>
              <p className="font-mono tabular-nums text-2xl font-semibold text-[#0F766E] mt-1">
                {t.mpAnnualFundValue}
              </p>
              <p className="text-xs text-[#475569] leading-relaxed mt-1.5">
                {t.mpAnnualFundNote}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">{t.assemblySittingsLabel}</p>
              <p className="font-mono tabular-nums text-2xl font-semibold text-[#0F172A] mt-1">
                {t.assemblySittingsValue}
              </p>
              <p className="text-xs text-[#475569] leading-relaxed mt-1.5">
                {t.assemblySittingsNote}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">{t.adrUnspentLabel}</p>
              <p className="font-mono tabular-nums text-2xl font-semibold text-[#0F172A] mt-1">
                {t.adrUnspentValue}
              </p>
              <p className="text-xs text-[#475569] leading-relaxed mt-1.5">
                {t.adrUnspentNote}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* District-Grouped Directory for All 182 Constituencies */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0F172A]">
              {t.quickPicksHeading}
            </h2>
            <p className="text-sm text-[#475569] mt-1">{t.quickPicksNote}</p>
          </div>

          {/* Scope Toggle: All 182 vs Detailed Records */}
          <div className="flex items-center gap-1 p-1 bg-[#F2EEE6] rounded-md self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setScopeMode('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                scopeMode === 'all'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {t.filterAll182}
            </button>
            <button
              type="button"
              onClick={() => setScopeMode('detailed')}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                scopeMode === 'detailed'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {t.filterDetailedOnly.replace('{count}', String(detailedCount))}
            </button>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-white border border-[#E2DDD3] rounded-md p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              aria-label="Filter by district"
              className="px-3 py-1.5 text-xs sm:text-sm bg-[#FBF9F5] border border-[#D4CEC2] rounded-sm text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
            >
              <option value="ALL">{t.allDistricts}</option>
              {districts.map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'ALL' | 'General' | 'SC' | 'ST')
              }
              aria-label="Filter by reservation category"
              className="px-3 py-1.5 text-xs sm:text-sm bg-[#FBF9F5] border border-[#D4CEC2] rounded-sm text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
            >
              <option value="ALL">{t.allCategories}</option>
              <option value="General">General</option>
              <option value="SC">SC</option>
              <option value="ST">ST</option>
            </select>

            <select
              value={partyFilter}
              onChange={(e) => setPartyFilter(e.target.value)}
              aria-label="Filter by MLA party"
              className="px-3 py-1.5 text-xs sm:text-sm bg-[#FBF9F5] border border-[#D4CEC2] rounded-sm text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
            >
              <option value="ALL">{t.allParties}</option>
              {parties.map((party) => (
                <option key={party} value={party}>
                  {party}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-4 text-xs text-[#475569] shrink-0">
            <span className="font-mono tabular-nums">
              {filteredDirectory.length} {t.seatsSuffix} · {groupedByDistrict.length} districts
            </span>
            <span aria-hidden="true" className="text-[#D4CEC2]">|</span>
            <button
              type="button"
              onClick={handleExpandAll}
              className="hover:text-[#0F172A] underline decoration-[#D4CEC2] underline-offset-4 whitespace-nowrap"
            >
              {t.expandAll}
            </button>
            <button
              type="button"
              onClick={handleCollapseAll}
              className="hover:text-[#0F172A] underline decoration-[#D4CEC2] underline-offset-4 whitespace-nowrap"
            >
              {t.collapseAll}
            </button>
          </div>
        </div>

        {/* Collapsible District Accordions */}
        {groupedByDistrict.length === 0 ? (
          <div className="bg-white border border-[#E2DDD3] rounded-md p-8 text-center text-sm text-[#475569]">
            {t.searchNoResults}
          </div>
        ) : (
          <div className="space-y-3">
            {groupedByDistrict.map((group) => {
              const isOpen = hasActiveFilters || expandedDistricts.has(group.key);
              const lsSummary = Array.from(group.lokSabhas).join(', ');
              return (
                <div
                  key={group.key}
                  className="bg-white border border-[#E2DDD3] rounded-md overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleDistrict(group.key)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#FBF9F5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C26D1F]"
                  >
                    <div className="min-w-0 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#0F172A]">
                        {group.label}
                      </h3>
                      <span className="font-mono tabular-nums text-xs text-[#64748B]">
                        {group.seats.length} {t.seatsSuffix}
                      </span>
                      <span aria-hidden="true" className="text-[#D4CEC2] hidden sm:inline">·</span>
                      <span className="text-xs text-[#475569] truncate">
                        {t.lokSabhaLabel}: {lsSummary}
                      </span>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#475569] shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#475569] shrink-0" aria-hidden="true" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="border-t border-[#EAE5DA] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 bg-[#FBF9F5]/45">
                      {group.seats.map((seat) => {
                        const rtiCount = rtiCountBySeat[seat.id] ?? 0;
                        return (
                          <button
                            key={seat.id}
                            type="button"
                            onClick={() => onSelectConstituency(seat.id)}
                            className="group text-left bg-white border border-[#E2DDD3] rounded-md p-4 hover:border-[#0F172A] transition-colors duration-150 flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C26D1F]"
                          >
                            <div>
                              <div className="text-[11px] text-[#64748B] flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mb-1.5">
                                <span className="font-mono tabular-nums">AC {seat.acNumber}</span>
                                {seat.reservedCategory !== 'General' && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>{seat.reservedCategory}</span>
                                  </>
                                )}
                                {seat.dataOrigin === 'verified_detailed' && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-[#C26D1F] font-medium">
                                      {lang === 'gu' ? 'વિગતવાર' : 'Detailed'}
                                    </span>
                                  </>
                                )}
                                {seat.dataOrigin === 'imported' && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-[#0F766E] font-medium">
                                      {lang === 'gu' ? 'આયાત કરેલ' : 'Imported'}
                                    </span>
                                  </>
                                )}
                              </div>

                              <h4 className="font-serif text-lg font-semibold text-[#0F172A] group-hover:text-[#C26D1F] transition-colors">
                                {lang === 'gu' ? seat.nameGu : seat.nameEn}
                              </h4>

                              <dl className="mt-3 pt-2.5 border-t border-[#F2EEE6] space-y-1.5 text-xs">
                                <div className="flex items-baseline justify-between gap-2">
                                  <dt className="text-[#64748B] shrink-0">MLA</dt>
                                  <dd className="text-[#0F172A] font-medium text-right truncate">
                                    {lang === 'gu' ? seat.mla.nameGu : seat.mla.nameEn}
                                    <span className="text-[#64748B] font-normal"> · {seat.mla.party}</span>
                                  </dd>
                                </div>
                                <div className="flex items-baseline justify-between gap-2">
                                  <dt className="text-[#64748B] shrink-0">
                                    MP ({lang === 'gu' ? seat.lokSabhaNameGu : seat.lokSabhaNameEn})
                                  </dt>
                                  <dd className="text-[#0F172A] font-medium text-right truncate">
                                    {lang === 'gu' ? seat.mp.nameGu : seat.mp.nameEn}
                                  </dd>
                                </div>
                              </dl>
                            </div>

                            <div className="mt-3 pt-2.5 border-t border-[#F2EEE6] flex items-center justify-between gap-2 text-[11px]">
                              <span className="font-mono tabular-nums text-[#64748B]">
                                {seat.pinCodes[0]}
                                {rtiCount > 0 && (
                                  <span className="font-sans text-[#0F766E]">
                                    {' '}· {rtiCount} RTI
                                  </span>
                                )}
                              </span>
                              <span className="text-[#0F172A] font-medium inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                                {t.searchButton}
                                <ArrowRight className="w-3 h-3" aria-hidden="true" />
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Rajya Sabha Broadsheet Section (11 Current + 18 Recent Former MPs) */}
      <RajyaSabhaSection lang={lang} />
    </div>
  );
}
