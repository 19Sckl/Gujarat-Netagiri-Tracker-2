/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { ExternalLink, LogOut, Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  translateCategory,
  translateRtiStatus,
  type TranslationDictionary,
} from '../lib/i18n';
import {
  RTI_VALIDATION,
  type ConstituencyRecord,
  type Language,
  type ProjectCategory,
  type RepresentativeKind,
  type RtiStatus,
  type RtiUpdateRecord,
  type RtiUpdateType,
} from '../types';

interface RtiUpdatesViewProps {
  t: TranslationDictionary;
  lang: Language;
  constituencies: ConstituencyRecord[];
  updates: RtiUpdateRecord[];
  loading: boolean;
  errorMessage: string | null;
  user: User | null;
  isAdmin: boolean;
  initialConstituencyId?: string;
  openComposerOnMount?: boolean;
  onComposerOpened?: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onRefresh: () => void;
  onNotify: (msg: string) => void;
}

const RTI_COLLECTION = 'rtiUpdates';

export function RtiUpdatesView({
  t,
  lang,
  constituencies,
  updates,
  loading,
  errorMessage,
  user,
  isAdmin,
  initialConstituencyId,
  openComposerOnMount,
  onComposerOpened,
  onSignIn,
  onSignOut,
  onRefresh,
  onNotify,
}: RtiUpdatesViewProps) {
  const [statusFilter, setStatusFilter] = useState<'ALL' | RtiStatus>('ALL');
  const [constituencyFilter, setConstituencyFilter] = useState<string>(
    initialConstituencyId || 'ALL',
  );
  const [showForm, setShowForm] = useState<boolean>(Boolean(openComposerOnMount));

  // Form fields
  const defaultSeatId = initialConstituencyId || constituencies[0]?.id || 'ghatlodia';
  const [constituencyId, setConstituencyId] = useState<string>(defaultSeatId);
  const [representativeType, setRepresentativeType] = useState<RepresentativeKind>('MLA');
  const [financialYear, setFinancialYear] = useState<string>('2024-25');
  const [updateType, setUpdateType] = useState<RtiUpdateType>('Fund Figure');
  const [projectTitle, setProjectTitle] = useState<string>('');
  const [projectCategory, setProjectCategory] = useState<ProjectCategory>('Roads');
  const [sanctionedAmount, setSanctionedAmount] = useState<string>('0');
  const [spentAmount, setSpentAmount] = useState<string>('0');
  const [rtiRefNumber, setRtiRefNumber] = useState<string>('');
  const [sourceUrl, setSourceUrl] = useState<string>('');
  const [summary, setSummary] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const [moderatingId, setModeratingId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (openComposerOnMount) {
      setShowForm(true);
      if (initialConstituencyId) {
        setConstituencyId(initialConstituencyId);
        setConstituencyFilter(initialConstituencyId);
      }
      onComposerOpened?.();
    }
  }, [initialConstituencyId, onComposerOpened, openComposerOnMount]);

  const groupedSeats = useMemo(() => {
    const groups = new Map<string, { label: string; seats: ConstituencyRecord[] }>();
    constituencies.forEach((c) => {
      const existing = groups.get(c.district);
      if (existing) {
        existing.seats.push(c);
      } else {
        groups.set(c.district, {
          label: lang === 'gu' ? c.districtGu : c.district,
          seats: [c],
        });
      }
    });
    return Array.from(groups.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [constituencies, lang]);

  const filteredUpdates = useMemo(() => {
    return updates.filter((u) => {
      const matchStatus = statusFilter === 'ALL' || u.status === statusFilter;
      const matchSeat = constituencyFilter === 'ALL' || u.constituencyId === constituencyFilter;
      return matchStatus && matchSeat;
    });
  }, [constituencyFilter, statusFilter, updates]);

  const validateAndBuildPayload = () => {
    const selectedSeat = constituencies.find((c) => c.id === constituencyId);
    if (!selectedSeat) {
      return { error: 'Please select a valid constituency.' };
    }
    const cleanId = selectedSeat.id.trim().toLowerCase();
    if (
      cleanId.length < RTI_VALIDATION.constituencyIdMin ||
      cleanId.length > RTI_VALIDATION.constituencyIdMax ||
      !RTI_VALIDATION.constituencyIdPattern.test(cleanId)
    ) {
      return { error: 'Constituency identifier must use lowercase letters, digits, and hyphens.' };
    }
    const cleanYear = financialYear.trim();
    if (
      cleanYear.length < RTI_VALIDATION.financialYearMin ||
      cleanYear.length > RTI_VALIDATION.financialYearMax ||
      !RTI_VALIDATION.financialYearPattern.test(cleanYear)
    ) {
      return { error: 'Financial year must follow YYYY or YYYY-YY format (e.g., 2024-25).' };
    }
    const cleanTitle = projectTitle.trim().slice(0, RTI_VALIDATION.projectTitleMax);
    const cleanRef = rtiRefNumber.trim().slice(0, RTI_VALIDATION.rtiReferenceMax);
    const cleanUrl = sourceUrl.trim();
    if (
      cleanUrl.length < RTI_VALIDATION.sourceUrlMin ||
      cleanUrl.length > RTI_VALIDATION.sourceUrlMax ||
      !RTI_VALIDATION.sourceUrlPattern.test(cleanUrl)
    ) {
      return { error: 'Please provide a valid public source URL starting with https:// or http://.' };
    }
    const cleanSummary = summary.trim();
    if (
      cleanSummary.length < RTI_VALIDATION.summaryMin ||
      cleanSummary.length > RTI_VALIDATION.summaryMax
    ) {
      return {
        error: `Summary must be between ${RTI_VALIDATION.summaryMin} and ${RTI_VALIDATION.summaryMax} characters.`,
      };
    }

    const sanctioned = Number(sanctionedAmount);
    const spent = Number(spentAmount);
    if (
      !Number.isFinite(sanctioned) ||
      sanctioned < RTI_VALIDATION.amountMin ||
      sanctioned > RTI_VALIDATION.amountMax
    ) {
      return { error: `Sanctioned amount must be between 0 and ${RTI_VALIDATION.amountMax} lakhs.` };
    }
    if (
      !Number.isFinite(spent) ||
      spent < RTI_VALIDATION.amountMin ||
      spent > RTI_VALIDATION.amountMax
    ) {
      return { error: `Spent amount must be between 0 and ${RTI_VALIDATION.amountMax} lakhs.` };
    }

    if (!user) {
      return { error: t.rtiVerifyPrompt };
    }

    return {
      payload: {
        constituencyId: cleanId,
        constituencyName: selectedSeat.nameEn.slice(0, RTI_VALIDATION.constituencyNameMax),
        representativeType,
        financialYear: cleanYear,
        updateType,
        projectTitle: cleanTitle,
        projectCategory,
        sanctionedAmountLakhs: Number(sanctioned.toFixed(2)),
        spentAmountLakhs: Number(spent.toFixed(2)),
        summary: cleanSummary,
        sourceUrl: cleanUrl,
        rtiReferenceNumber: cleanRef,
        status: 'submitted' as RtiStatus,
        submittedByUid: user.uid,
        submitterDisplayName: (user.displayName || 'Citizen Contributor').slice(
          0,
          RTI_VALIDATION.submitterDisplayNameMax,
        ),
        reviewerNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const result = validateAndBuildPayload();
    if (result.error || !result.payload) {
      setFormError(result.error || t.toastError);
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, RTI_COLLECTION), result.payload);
      setProjectTitle('');
      setSanctionedAmount('0');
      setSpentAmount('0');
      setRtiRefNumber('');
      setSourceUrl('');
      setSummary('');
      setShowForm(false);
      onNotify(t.rtiSubmittedToast);
      onRefresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setFormError(msg.includes('permission') ? t.rtiVerifyPrompt : t.toastError);
      handleFirestoreError(err, OperationType.CREATE, RTI_COLLECTION);
    } finally {
      setSubmitting(false);
    }
  };

  const handleModerate = async (item: RtiUpdateRecord, nextStatus: RtiStatus) => {
    if (!isAdmin) return;
    setModeratingId(item.id);
    const note = (noteDrafts[item.id] ?? item.reviewerNote ?? '').trim().slice(0, RTI_VALIDATION.reviewerNoteMax);
    try {
      await updateDoc(doc(db, RTI_COLLECTION, item.id), {
        status: nextStatus,
        reviewerNote: note,
        updatedAt: serverTimestamp(),
      });
      onNotify(`Status updated to ${translateRtiStatus(nextStatus, lang)}.`);
      onRefresh();
    } catch (err) {
      onNotify(t.toastError);
      handleFirestoreError(err, OperationType.UPDATE, `${RTI_COLLECTION}/${item.id}`);
    } finally {
      setModeratingId(null);
    }
  };

  const handleDelete = async (item: RtiUpdateRecord) => {
    setModeratingId(item.id);
    try {
      await deleteDoc(doc(db, RTI_COLLECTION, item.id));
      onNotify('Entry removed.');
      onRefresh();
    } catch (err) {
      onNotify(t.toastError);
      handleFirestoreError(err, OperationType.DELETE, `${RTI_COLLECTION}/${item.id}`);
    } finally {
      setModeratingId(null);
    }
  };

  const statusTabs: Array<'ALL' | RtiStatus> = isAdmin
    ? ['ALL', 'submitted', 'under_review', 'verified', 'rejected']
    : ['ALL', 'verified', 'under_review', 'submitted'];

  const statusLabelColor = (status: RtiStatus): string => {
    switch (status) {
      case 'verified':
        return 'text-[#0F766E]';
      case 'under_review':
        return 'text-[#C26D1F]';
      case 'rejected':
        return 'text-[#9A3412]';
      default:
        return 'text-[#475569]';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
      {/* Header & Auth Control */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E2DDD3]">
        <div className="max-w-3xl">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F172A]">
            {t.rtiHeading}
          </h1>
          <p className="text-sm sm:text-base text-[#334155] leading-relaxed mt-3">
            {t.rtiDescription}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {user ? (
            <>
              <div className="text-xs text-[#475569]">
                <span>{t.signedInAs}: </span>
                <strong className="font-medium text-[#0F172A]">
                  {user.displayName || 'Verified Citizen'}
                </strong>
                {isAdmin && (
                  <span className="ml-1.5 text-[#0F766E] font-medium">· Moderator</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowForm((prev) => !prev)}
                className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#0F172A] rounded-md hover:bg-[#1E293B] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{t.newRtiUpdate}</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="px-3 py-2 text-xs font-medium text-[#334155] bg-white border border-[#D4CEC2] rounded-md hover:bg-[#F2EEE6] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.signOut}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="px-4 py-2.5 text-sm font-medium text-white bg-[#0F172A] rounded-md hover:bg-[#1E293B] transition-colors whitespace-nowrap"
            >
              {t.signInToSubmit}
            </button>
          )}
        </div>
      </div>

      {/* Submission Form */}
      {showForm && user && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#D4CEC2] rounded-md p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
              {t.rtiFormTitle}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs text-[#64748B] hover:text-[#0F172A]"
            >
              {t.rtiFormCancel}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                {t.rtiFormConstituency}
              </label>
              <select
                value={constituencyId}
                onChange={(e) => setConstituencyId(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#C9C1B2] rounded-md focus:outline-none focus:border-[#0F172A]"
              >
                {groupedSeats.map(([distKey, group]) => (
                  <optgroup key={distKey} label={group.label}>
                    {group.seats.map((c) => (
                      <option key={c.id} value={c.id}>
                        AC {c.acNumber} — {lang === 'gu' ? c.nameGu : c.nameEn}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                {t.rtiFormRepType}
              </label>
              <select
                value={representativeType}
                onChange={(e) => setRepresentativeType(e.target.value as RepresentativeKind)}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#C9C1B2] rounded-md focus:outline-none focus:border-[#0F172A]"
              >
                <option value="MLA">MLA (MLALAD)</option>
                <option value="MP">MP (MPLADS)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                {t.rtiFormYear}
              </label>
              <input
                type="text"
                value={financialYear}
                onChange={(e) => setFinancialYear(e.target.value)}
                placeholder="2024-25"
                maxLength={RTI_VALIDATION.financialYearMax}
                required
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FBF9F5] border border-[#C9C1B2] rounded-md focus:outline-none focus:border-[#0F172A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                {t.rtiFormUpdateType}
              </label>
              <select
                value={updateType}
                onChange={(e) => setUpdateType(e.target.value as RtiUpdateType)}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#C9C1B2] rounded-md focus:outline-none focus:border-[#0F172A]"
              >
                <option value="Fund Figure">Fund Figure</option>
                <option value="Project Status">Project Status</option>
                <option value="Development Work">Development Work</option>
                <option value="Attendance Record">Attendance Record</option>
                <option value="Criminal Case Record">Criminal Case Record</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                {t.rtiFormCategory}
              </label>
              <select
                value={projectCategory}
                onChange={(e) => setProjectCategory(e.target.value as ProjectCategory)}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#C9C1B2] rounded-md focus:outline-none focus:border-[#0F172A]"
              >
                {(['Roads', 'Water', 'Community', 'Health', 'Education', 'Sanitation', 'General'] as ProjectCategory[]).map(
                  (cat) => (
                    <option key={cat} value={cat}>
                      {translateCategory(cat, lang)}
                    </option>
                  ),
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                {t.rtiFormRefNumber}
              </label>
              <input
                type="text"
                value={rtiRefNumber}
                onChange={(e) => setRtiRefNumber(e.target.value)}
                maxLength={RTI_VALIDATION.rtiReferenceMax}
                placeholder="e.g., DPB/AHD/RTI/2025/142"
                className="w-full px-3 py-2 text-sm font-mono bg-[#FBF9F5] border border-[#C9C1B2] rounded-md focus:outline-none focus:border-[#0F172A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                {t.rtiFormSanctioned}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max={RTI_VALIDATION.amountMax}
                value={sanctionedAmount}
                onChange={(e) => setSanctionedAmount(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FBF9F5] border border-[#C9C1B2] rounded-md focus:outline-none focus:border-[#0F172A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                {t.rtiFormSpent}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max={RTI_VALIDATION.amountMax}
                value={spentAmount}
                onChange={(e) => setSpentAmount(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FBF9F5] border border-[#C9C1B2] rounded-md focus:outline-none focus:border-[#0F172A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                {t.rtiFormProjectTitle}
              </label>
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                maxLength={RTI_VALIDATION.projectTitleMax}
                placeholder="Ward 4 stormwater pipeline repair"
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#C9C1B2] rounded-md focus:outline-none focus:border-[#0F172A]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              {t.rtiFormSourceUrl}
            </label>
            <input
              type="url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              maxLength={RTI_VALIDATION.sourceUrlMax}
              required
              placeholder="https://mplads.gov.in/..."
              className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#C9C1B2] rounded-md focus:outline-none focus:border-[#0F172A]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              {t.rtiFormSummary}
            </label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              maxLength={RTI_VALIDATION.summaryMax}
              required
              placeholder="State the figures or project status objectively as documented in the official response."
              className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#C9C1B2] rounded-md focus:outline-none focus:border-[#0F172A]"
            />
          </div>

          {formError && (
            <p className="text-xs font-medium text-[#9A3412]" role="alert">
              {formError}
            </p>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#0F172A] rounded-md hover:bg-[#1E293B] disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {submitting ? '...' : t.rtiFormSubmit}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2.5 text-sm font-medium text-[#334155] hover:text-[#0F172A]"
            >
              {t.rtiFormCancel}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1 p-1 bg-[#F2EEE6] rounded-md self-start">
          {statusTabs.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {st === 'ALL' ? t.filterStatusAll : translateRtiStatus(st, lang)}
            </button>
          ))}
        </div>

        <select
          value={constituencyFilter}
          onChange={(e) => setConstituencyFilter(e.target.value)}
          aria-label="Filter RTI updates by constituency"
          className="px-3 py-2 text-xs sm:text-sm bg-white border border-[#D4CEC2] rounded-md text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
        >
          <option value="ALL">{t.filterConstituencyAll}</option>
          {groupedSeats.map(([distKey, group]) => (
            <optgroup key={distKey} label={group.label}>
              {group.seats.map((c) => (
                <option key={c.id} value={c.id}>
                  AC {c.acNumber} — {lang === 'gu' ? c.nameGu : c.nameEn}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {/* Ledger List */}
      {errorMessage && (
        <div className="bg-[#FBF1E6] border border-[#E5C8A7] rounded-md p-4 text-xs text-[#9A3412]">
          {errorMessage}
        </div>
      )}

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          <p className="text-xs text-[#64748B]">{t.rtiLoading}</p>
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-[#F2EEE6]/70 border border-[#E2DDD3] rounded-md animate-pulse" />
          ))}
        </div>
      ) : filteredUpdates.length > 0 ? (
        <div className="space-y-4">
          {filteredUpdates.map((item) => {
            const isOwner = Boolean(user && item.submittedByUid === user.uid);
            const canDelete = isAdmin || (isOwner && item.status === 'submitted');
            return (
              <article
                key={item.id}
                className="bg-white border border-[#E2DDD3] rounded-md p-5 sm:p-6 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B]">
                      <span className="font-semibold text-[#0F172A]">{item.constituencyName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.representativeType}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{item.financialYear}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.updateType}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-semibold ${statusLabelColor(item.status)}`}>
                        {translateRtiStatus(item.status, lang)}
                      </span>
                    </div>
                    {item.projectTitle && (
                      <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
                        {item.projectTitle}
                      </h3>
                    )}
                  </div>

                  {(item.sanctionedAmountLakhs > 0 || item.spentAmountLakhs > 0) && (
                    <dl className="flex items-center gap-5 shrink-0 text-right">
                      <div>
                        <dt className="text-[11px] text-[#64748B]">{t.recommendedLabel}</dt>
                        <dd className="font-mono tabular-nums text-sm font-semibold text-[#0F172A]">
                          ₹{item.sanctionedAmountLakhs.toFixed(1)} {t.lakhsUnit}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-[#64748B]">{t.spentLabel}</dt>
                        <dd className="font-mono tabular-nums text-sm font-semibold text-[#0F766E]">
                          ₹{item.spentAmountLakhs.toFixed(1)} {t.lakhsUnit}
                        </dd>
                      </div>
                    </dl>
                  )}
                </div>

                <p className="text-sm text-[#334155] leading-relaxed">{item.summary}</p>

                <div className="pt-2 border-t border-[#F2EEE6] flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B]">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0F172A] underline underline-offset-4 inline-flex items-center gap-1"
                    >
                      <span>{t.sourceLabel}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                    {item.rtiReferenceNumber && (
                      <span className="font-mono">Ref: {item.rtiReferenceNumber}</span>
                    )}
                    <span>By {item.submitterDisplayName}</span>
                  </div>

                  {canDelete && (
                    <button
                      type="button"
                      disabled={moderatingId === item.id}
                      onClick={() => handleDelete(item)}
                      className="text-[#9A3412] hover:underline inline-flex items-center gap-1 disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.rtiDelete}</span>
                    </button>
                  )}
                </div>

                {item.reviewerNote && (
                  <p className="text-xs text-[#475569] bg-[#FBF9F5] border border-[#EAE5DA] rounded-sm px-3 py-2">
                    <strong className="font-medium text-[#0F172A]">{t.rtiModeratorNote}:</strong>{' '}
                    {item.reviewerNote}
                  </p>
                )}

                {isAdmin && (
                  <div className="pt-3 border-t border-[#F2EEE6] flex flex-col sm:flex-row sm:items-center gap-2.5">
                    <input
                      type="text"
                      value={noteDrafts[item.id] ?? item.reviewerNote ?? ''}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      maxLength={RTI_VALIDATION.reviewerNoteMax}
                      placeholder={t.rtiModeratorNote}
                      className="flex-1 px-3 py-1.5 text-xs bg-[#FBF9F5] border border-[#D4CEC2] rounded-sm focus:outline-none focus:border-[#0F172A]"
                    />
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={moderatingId === item.id}
                        onClick={() => handleModerate(item, 'under_review')}
                        className="px-2.5 py-1.5 text-xs font-medium bg-[#FBF1E6] text-[#9A5314] rounded-sm hover:bg-[#F5E2CC] disabled:opacity-50"
                      >
                        {t.rtiMarkReview}
                      </button>
                      <button
                        type="button"
                        disabled={moderatingId === item.id}
                        onClick={() => handleModerate(item, 'verified')}
                        className="px-2.5 py-1.5 text-xs font-medium bg-[#E6F4F2] text-[#0F766E] rounded-sm hover:bg-[#D0EAE6] disabled:opacity-50"
                      >
                        {t.rtiApprove}
                      </button>
                      <button
                        type="button"
                        disabled={moderatingId === item.id}
                        onClick={() => handleModerate(item, 'rejected')}
                        className="px-2.5 py-1.5 text-xs font-medium bg-[#F2EEE6] text-[#9A3412] rounded-sm hover:bg-[#E7E0D4] disabled:opacity-50"
                      >
                        {t.rtiReject}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-[#E2DDD3] rounded-md p-8 text-center">
          <h3 className="font-serif text-xl font-semibold text-[#0F172A] mb-2">
            {t.rtiEmptyTitle}
          </h3>
          <p className="text-sm text-[#475569] max-w-lg mx-auto mb-5">{t.rtiEmptyDesc}</p>
          {user ? (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="px-4 py-2 text-sm font-medium text-white bg-[#0F172A] rounded-md hover:bg-[#1E293B]"
            >
              {t.newRtiUpdate}
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="px-4 py-2 text-sm font-medium text-white bg-[#0F172A] rounded-md hover:bg-[#1E293B]"
            >
              {t.signInToSubmit}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
