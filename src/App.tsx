/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import { ArrowLeft, ExternalLink, Scale } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CompareView } from './components/CompareView';
import { DataImportView } from './components/DataImportView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { RepresentativeCard } from './components/RepresentativeCard';
import { RoleGuideView } from './components/RoleGuideView';
import { RtiUpdatesView } from './components/RtiUpdatesView';
import { SearchHero } from './components/SearchHero';
import { TopBar } from './components/TopBar';
import {
  OFFICIAL_REFERENCE_LINKS,
  STATEWIDE_STATS,
  VERIFIED_GUJARAT_CONSTITUENCIES,
} from './data/gujaratConstituencies';
import {
  clearImportedSeats,
  loadImportedSeats,
  mergeConstituencies,
  saveImportedSeats,
} from './lib/dataImport';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './lib/firebase';
import { translations } from './lib/i18n';
import type {
  ConstituencyRecord,
  Language,
  RtiUpdateRecord,
  ViewMode,
} from './types';

const LANG_KEY = 'gujarat_netagiri_lang_v1';

function AppContent() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_KEY);
      return saved === 'gu' ? 'gu' : 'en';
    } catch {
      return 'en';
    }
  });
  const [activeView, setActiveView] = useState<ViewMode>('lookup');
  const [importedSeats, setImportedSeats] = useState<ConstituencyRecord[]>(() =>
    loadImportedSeats(),
  );
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [mobileRepTab, setMobileRepTab] = useState<'MLA' | 'MP'>('MLA');
  const [compareAId, setCompareAId] = useState<string>('ghatlodia');
  const [compareBId, setCompareBId] = useState<string>('majura');

  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [authReady, setAuthReady] = useState<boolean>(false);

  const [rtiUpdates, setRtiUpdates] = useState<RtiUpdateRecord[]>([]);
  const [rtiLoading, setRtiLoading] = useState<boolean>(true);
  const [rtiError, setRtiError] = useState<string | null>(null);
  const [rtiSeatPreselect, setRtiSeatPreselect] = useState<string | undefined>(undefined);
  const [openRtiComposer, setOpenRtiComposer] = useState<boolean>(false);

  const [toast, setToast] = useState<string | null>(null);

  const t = translations[lang];

  const constituencies = useMemo(
    () => mergeConstituencies(VERIFIED_GUJARAT_CONSTITUENCIES, importedSeats),
    [importedSeats],
  );

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 3500);
  }, []);

  const toggleLanguage = () => {
    setLang((prev) => {
      const next: Language = prev === 'en' ? 'gu' : 'en';
      try {
        window.localStorage.setItem(LANG_KEY, next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Monitor auth state & admin sentinel check
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && nextUser.emailVerified) {
        if (nextUser.email === BOOTSTRAPPED_ADMIN_EMAIL) {
          setIsAdmin(true);
        } else {
          try {
            const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
            setIsAdmin(adminDoc.exists());
          } catch {
            setIsAdmin(false);
          }
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadRtiUpdates = useCallback(async () => {
    setRtiLoading(true);
    setRtiError(null);
    const colPath = 'rtiUpdates';
    try {
      // Public queries explicitly scope status to match firestore.rules list guard
      const q = isAdmin
        ? query(collection(db, colPath), limit(100))
        : query(
            collection(db, colPath),
            where('status', 'in', ['submitted', 'under_review', 'verified']),
            limit(100),
          );
      const snap = await getDocs(q);
      const rows: RtiUpdateRecord[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<RtiUpdateRecord, 'id'>),
      }));
      rows.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
      setRtiUpdates(rows);
    } catch (err) {
      setRtiError('Could not load live RTI updates from Firestore right now.');
      try {
        handleFirestoreError(err, OperationType.LIST, colPath);
      } catch {
        // Logged via handleFirestoreError without crashing non-RTI views
      }
    } finally {
      setRtiLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authReady) return;
    void loadRtiUpdates();
  }, [authReady, loadRtiUpdates]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      notify(lang === 'gu' ? 'Google થી સાઇન ઇન સફળ થયું.' : 'Signed in with Google.');
    } catch {
      notify(lang === 'gu' ? 'સાઇન ઇન રદ થયું.' : 'Sign-in was cancelled or blocked.');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      notify(lang === 'gu' ? 'સાઇન આઉટ થયું.' : 'Signed out.');
    } catch {
      notify(t.toastError);
    }
  };

  const handleNavigate = (view: ViewMode) => {
    setActiveView(view);
    if (view === 'lookup') {
      // Keep user browsing cleanly; clicking navLookup resets to hero when already in lookup
      if (activeView === 'lookup') setSelectedSeatId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectConstituency = (id: string) => {
    setSelectedSeatId(id);
    setActiveView('lookup');
    setMobileRepTab('MLA');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenRtiForSeat = (seatId: string) => {
    setRtiSeatPreselect(seatId);
    setOpenRtiComposer(true);
    setActiveView('rti');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompareSeat = (seatId: string) => {
    setCompareAId(seatId);
    if (compareBId === seatId) {
      const other = constituencies.find((c) => c.id !== seatId);
      if (other) setCompareBId(other.id);
    }
    setActiveView('compare');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplyImport = (records: ConstituencyRecord[]) => {
    const merged = mergeConstituencies(importedSeats, records).filter(
      (r) => r.dataOrigin === 'imported',
    );
    setImportedSeats(merged);
    saveImportedSeats(merged);
    notify(t.toastImported);
  };

  const handleResetDefault = () => {
    setImportedSeats([]);
    clearImportedSeats();
    if (
      selectedSeatId &&
      !VERIFIED_GUJARAT_CONSTITUENCIES.some((c) => c.id === selectedSeatId)
    ) {
      setSelectedSeatId(null);
    }
    notify(t.toastReset);
  };

  const rtiCountBySeat = useMemo(() => {
    const counts: Record<string, number> = {};
    rtiUpdates.forEach((u) => {
      if (u.status !== 'rejected') {
        counts[u.constituencyId] = (counts[u.constituencyId] ?? 0) + 1;
      }
    });
    return counts;
  }, [rtiUpdates]);

  const selectedSeat = useMemo(
    () => (selectedSeatId ? constituencies.find((c) => c.id === selectedSeatId) ?? null : null),
    [constituencies, selectedSeatId],
  );

  const seatRtiEntries = useMemo(
    () =>
      selectedSeat
        ? rtiUpdates.filter((u) => u.constituencyId === selectedSeat.id && u.status !== 'rejected')
        : [],
    [rtiUpdates, selectedSeat],
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#0F172A]">
      <TopBar
        t={t}
        activeView={activeView}
        onNavigate={handleNavigate}
        onToggleLanguage={toggleLanguage}
      />

      <main className="flex-1">
        {activeView === 'lookup' && !selectedSeat && (
          <SearchHero
            t={t}
            lang={lang}
            constituencies={constituencies}
            rtiCountBySeat={rtiCountBySeat}
            onSelectConstituency={handleSelectConstituency}
            onNavigateImport={() => handleNavigate('import')}
          />
        )}

        {activeView === 'lookup' && selectedSeat && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
            {/* Back link & constituency header */}
            <div className="pb-6 border-b border-[#E2DDD3] space-y-4">
              <button
                type="button"
                onClick={() => setSelectedSeatId(null)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.backToSearch}</span>
              </button>

              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
                <div>
                  <p className="text-xs text-[#64748B] flex flex-wrap items-center gap-x-2 gap-y-1 mb-2">
                    <span className="font-mono tabular-nums">
                      {t.constituencySummaryPrefix} {selectedSeat.acNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{lang === 'gu' ? selectedSeat.districtGu : selectedSeat.district}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t.lokSabhaLabel}:{' '}
                      {lang === 'gu' ? selectedSeat.lokSabhaNameGu : selectedSeat.lokSabhaNameEn}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {t.pinCodesLabel}: {selectedSeat.pinCodes.join(', ')}
                    </span>
                  </p>
                  <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F172A]">
                    {lang === 'gu' ? selectedSeat.nameGu : selectedSeat.nameEn}
                  </h1>
                  {selectedSeat.mla.electionResult && (
                    <p className="text-xs text-[#475569] mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono tabular-nums">
                      <span>
                        {selectedSeat.mla.electionResult.electionYear} {t.marginLabel}: +
                        {selectedSeat.mla.electionResult.marginVotes.toLocaleString('en-IN')}
                      </span>
                      {selectedSeat.mla.electionResult.turnoutPercent > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {t.turnoutLabel}: {selectedSeat.mla.electionResult.turnoutPercent.toFixed(1)}% ({t.stateTurnoutAvg} {selectedSeat.mla.electionResult.stateAverageTurnoutPercent}%)
                          </span>
                        </>
                      )}
                    </p>
                  )}
                  {seatRtiEntries.length > 0 && (
                    <p className="text-xs text-[#0F766E] font-medium mt-1.5">
                      {seatRtiEntries.length} {t.rtiDataAttached}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCompareSeat(selectedSeat.id)}
                    className="px-4 py-2 text-xs sm:text-sm font-medium text-[#0F172A] bg-white border border-[#D4CEC2] rounded-md hover:bg-[#F2EEE6] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Scale className="w-4 h-4" aria-hidden="true" />
                    <span>{t.compareThisSeat}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenRtiForSeat(selectedSeat.id)}
                    className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#0F172A] rounded-md hover:bg-[#1E293B] transition-colors whitespace-nowrap"
                  >
                    {t.submitRtiAction}
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile MLA / MP Switcher */}
            <div className="lg:hidden flex p-1 bg-[#F2EEE6] rounded-md">
              <button
                type="button"
                onClick={() => setMobileRepTab('MLA')}
                className={`flex-1 py-2 text-xs font-semibold rounded-sm transition-colors ${
                  mobileRepTab === 'MLA'
                    ? 'bg-white text-[#C26D1F] shadow-xs'
                    : 'text-[#475569]'
                }`}
              >
                MLA: {lang === 'gu' ? selectedSeat.mla.nameGu : selectedSeat.mla.nameEn}
              </button>
              <button
                type="button"
                onClick={() => setMobileRepTab('MP')}
                className={`flex-1 py-2 text-xs font-semibold rounded-sm transition-colors ${
                  mobileRepTab === 'MP'
                    ? 'bg-white text-[#0F766E] shadow-xs'
                    : 'text-[#475569]'
                }`}
              >
                MP: {lang === 'gu' ? selectedSeat.mp.nameGu : selectedSeat.mp.nameEn}
              </button>
            </div>

            {/* Dual Side-by-Side Representative Scorecards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <div className={mobileRepTab === 'MLA' ? 'block' : 'hidden lg:block'}>
                <RepresentativeCard
                  t={t}
                  lang={lang}
                  rep={selectedSeat.mla}
                  rtiEntries={seatRtiEntries.filter((e) => e.representativeType === 'MLA')}
                  onSubmitRti={() => handleOpenRtiForSeat(selectedSeat.id)}
                />
              </div>
              <div className={mobileRepTab === 'MP' ? 'block' : 'hidden lg:block'}>
                <RepresentativeCard
                  t={t}
                  lang={lang}
                  rep={selectedSeat.mp}
                  rtiEntries={seatRtiEntries.filter((e) => e.representativeType === 'MP')}
                  onSubmitRti={() => handleOpenRtiForSeat(selectedSeat.id)}
                />
              </div>
            </div>

            <p className="text-xs text-[#64748B] leading-relaxed max-w-4xl">
              {t.neutralityNote}
            </p>
          </div>
        )}

        {activeView === 'compare' && (
          <CompareView
            t={t}
            lang={lang}
            constituencies={constituencies}
            seatAId={compareAId}
            seatBId={compareBId}
            onChangeSeatA={setCompareAId}
            onChangeSeatB={setCompareBId}
            onOpenSeat={handleSelectConstituency}
          />
        )}

        {activeView === 'roles' && (
          <RoleGuideView
            t={t}
            lang={lang}
            onNavigateLookup={() => {
              setSelectedSeatId(null);
              handleNavigate('lookup');
            }}
            onNavigateRti={() => handleNavigate('rti')}
          />
        )}

        {activeView === 'rti' && (
          <RtiUpdatesView
            t={t}
            lang={lang}
            constituencies={constituencies}
            updates={rtiUpdates}
            loading={rtiLoading}
            errorMessage={rtiError}
            user={user}
            isAdmin={isAdmin}
            initialConstituencyId={rtiSeatPreselect}
            openComposerOnMount={openRtiComposer}
            onComposerOpened={() => setOpenRtiComposer(false)}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onRefresh={() => void loadRtiUpdates()}
            onNotify={notify}
          />
        )}

        {activeView === 'import' && (
          <DataImportView
            t={t}
            lang={lang}
            constituencies={constituencies}
            importedCount={importedSeats.length}
            onApplyImport={handleApplyImport}
            onResetDefault={handleResetDefault}
            onOpenSeat={handleSelectConstituency}
          />
        )}
      </main>

      {/* Quiet Institutional Footer */}
      <footer className="border-t border-[#E2DDD3] bg-[#F2EEE6]/50 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-2">
            <p className="font-serif text-lg font-semibold text-[#0F172A]">{t.brandTitle}</p>
            <p className="text-xs text-[#475569] leading-relaxed max-w-md">{t.footerNote}</p>
            <p className="text-[11px] font-mono tabular-nums text-[#64748B]">
              {lang === 'gu'
                ? `ડેટા ચકાસણી: ${STATEWIDE_STATS.lastUpdatedGu} · ${STATEWIDE_STATS.totalAssemblySeats} MLA · ${STATEWIDE_STATS.totalLokSabhaSeats} MP · ${STATEWIDE_STATS.totalDistricts} જિલ્લા`
                : `Directory checked: ${STATEWIDE_STATS.lastUpdated} · ${STATEWIDE_STATS.totalAssemblySeats} MLAs · ${STATEWIDE_STATS.totalLokSabhaSeats} MPs · ${STATEWIDE_STATS.totalDistricts} Districts`}
            </p>
          </div>
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-[#0F172A] mb-3">{t.footerSourcesLabel}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {OFFICIAL_REFERENCE_LINKS.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#334155] hover:text-[#C26D1F] transition-colors inline-flex items-start gap-1"
                >
                  <span className="underline decoration-[#D4CEC2] underline-offset-4">
                    {src.label}
                  </span>
                  <ExternalLink className="w-3 h-3 mt-0.5 shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* Subtle Notification Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#0F172A] text-white text-xs sm:text-sm px-4 py-3 rounded-md shadow-lg max-w-sm"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
