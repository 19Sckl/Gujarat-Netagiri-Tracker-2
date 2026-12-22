/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  translateCategory,
  translateProjectStatus,
  translateRtiStatus,
  type TranslationDictionary,
} from '../lib/i18n';
import type {
  CriminalCaseRecord,
  Language,
  ProjectCategory,
  ProjectStatus,
  RepresentativeProfile,
  RtiUpdateRecord,
} from '../types';

interface RepresentativeCardProps {
  t: TranslationDictionary;
  lang: Language;
  rep: RepresentativeProfile;
  rtiEntries: RtiUpdateRecord[];
  onSubmitRti: () => void;
}

function formatCrore(val: number): string {
  return `₹${val.toFixed(2)} Cr`;
}

function CaseRecordItem({
  item,
  lang,
  t,
}: {
  item: CriminalCaseRecord;
  lang: Language;
  t: TranslationDictionary;
}) {
  const isCurrent = item.timeframe === 'current';
  return (
    <li className="py-3 border-b border-[#EAE5DA] last:border-b-0 space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span className="font-mono font-medium text-[#0F172A]">
            {item.sections.join(', ')}
          </span>
          <span aria-hidden="true" className="text-[#94A3B8]">·</span>
          <span className={isCurrent ? 'text-[#9A3412] font-medium' : 'text-[#0F766E] font-medium'}>
            {item.status}
          </span>
        </div>
        {item.caseYear && (
          <span className="font-mono tabular-nums text-[11px] text-[#64748B]">
            {item.caseYear}
          </span>
        )}
      </div>

      <p className="text-xs text-[#334155] leading-relaxed">
        {lang === 'gu' ? item.summaryGu : item.summaryEn}
      </p>

      {(item.courtOrStation || item.outcomeNoteEn || item.outcomeNoteGu) && (
        <p className="text-[11px] text-[#64748B] leading-relaxed">
          {item.courtOrStation && <span>{item.courtOrStation}</span>}
          {item.courtOrStation && (item.outcomeNoteEn || item.outcomeNoteGu) && (
            <span aria-hidden="true"> · </span>
          )}
          {(item.outcomeNoteEn || item.outcomeNoteGu) && (
            <span className="text-[#0F172A]">
              {lang === 'gu' ? item.outcomeNoteGu ?? item.outcomeNoteEn : item.outcomeNoteEn}
            </span>
          )}
        </p>
      )}

      <a
        href={item.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-[11px] text-[#475569] underline underline-offset-2 hover:text-[#0F172A]"
      >
        <span>{t.sourceLabel}</span>
        <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
      </a>
    </li>
  );
}

export function RepresentativeCard({
  t,
  lang,
  rep,
  rtiEntries,
  onSubmitRti,
}: RepresentativeCardProps) {
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ProjectCategory>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ProjectStatus>('ALL');
  const [casesOpen, setCasesOpen] = useState(false);

  const isMla = rep.kind === 'MLA';
  const accentText = isMla ? 'text-[#C26D1F]' : 'text-[#0F766E]';
  const accentBar = isMla ? 'bg-[#C26D1F]' : 'bg-[#0F766E]';
  const accentTrack = isMla ? 'bg-[#FBF1E6]' : 'bg-[#E6F4F2]';

  // Aggregate verified RTI fund figures if base figures are missing
  const verifiedFundEntries = useMemo(
    () => rtiEntries.filter((e) => e.updateType === 'Fund Figure' && e.status === 'verified'),
    [rtiEntries],
  );

  const rtiCaseEntries = useMemo(
    () => rtiEntries.filter((e) => e.updateType === 'Criminal Case Record' && e.status !== 'rejected'),
    [rtiEntries],
  );

  const effectiveSanctionedCr = useMemo(() => {
    if (rep.funds.totalAllocatedCr !== null) return rep.funds.totalAllocatedCr;
    if (verifiedFundEntries.length > 0) {
      const sumLakhs = verifiedFundEntries.reduce((acc, item) => acc + item.sanctionedAmountLakhs, 0);
      return sumLakhs / 100;
    }
    return null;
  }, [rep.funds.totalAllocatedCr, verifiedFundEntries]);

  const effectiveSpentCr = useMemo(() => {
    if (rep.funds.spentCr !== null) return rep.funds.spentCr;
    if (verifiedFundEntries.length > 0) {
      const sumLakhs = verifiedFundEntries.reduce((acc, item) => acc + item.spentAmountLakhs, 0);
      return sumLakhs / 100;
    }
    return null;
  }, [rep.funds.spentCr, verifiedFundEntries]);

  const utilizationBaseCr =
    rep.funds.totalAllocatedCr !== null && rep.funds.totalAllocatedCr > 0
      ? rep.funds.totalAllocatedCr
      : effectiveSanctionedCr;
  const utilizationPct =
    utilizationBaseCr !== null && utilizationBaseCr > 0 && effectiveSpentCr !== null
      ? Math.min(100, Math.round((effectiveSpentCr / utilizationBaseCr) * 100))
      : null;

  // Combine imported/seed projects with non-rejected RTI project & development work entries
  const combinedProjects = useMemo(() => {
    const fromRti = rtiEntries
      .filter(
        (e) =>
          (e.projectTitle.trim().length > 0 || e.updateType === 'Development Work') &&
          e.updateType !== 'Criminal Case Record' &&
          e.updateType !== 'Attendance Record' &&
          e.status !== 'rejected',
      )
      .map((e) => ({
        id: `rti-${e.id}`,
        title: e.projectTitle.trim() || e.summary.slice(0, 88),
        category: e.projectCategory === 'General' ? ('Community' as const) : e.projectCategory,
        amountLakhs: e.spentAmountLakhs > 0 ? e.spentAmountLakhs : e.sanctionedAmountLakhs,
        status: (e.status === 'verified' ? 'Completed' : 'In Progress') as ProjectStatus,
        year: e.financialYear,
        sourceLabel: `${translateRtiStatus(e.status, lang)} RTI`,
        sourceUrl: e.sourceUrl,
      }));
    const fromSeed = rep.funds.projects.map((p) => {
      const scopeText =
        p.scopeLabel === 'municipal_share'
          ? lang === 'gu'
            ? 'મ્યુનિસિપલ હિસ્સો'
            : 'Municipal Share'
          : p.scopeLabel === 'district_share'
          ? lang === 'gu'
            ? 'જિલ્લા હિસ્સો'
            : 'District Share'
          : p.scopeLabel === 'local'
          ? lang === 'gu'
            ? 'સ્થાનિક કામ'
            : 'Local Work'
          : null;
      const parts = [p.schemeTag, scopeText, p.sourceType].filter(Boolean);
      return {
        ...p,
        sourceLabel: parts.join(' · '),
      };
    });
    return [...fromRti, ...fromSeed];
  }, [lang, rep.funds.projects, rtiEntries]);

  const filteredProjects = useMemo(() => {
    return combinedProjects.filter((p) => {
      const matchCat = categoryFilter === 'ALL' || p.category === categoryFilter;
      const matchStatus = statusFilter === 'ALL' || p.status === statusFilter;
      return matchCat && matchStatus;
    });
  }, [categoryFilter, combinedProjects, statusFilter]);

  const netAssets = rep.affidavit.netAssetsCr;
  const prevAssets = rep.affidavit.previousNetAssetsCr;
  const assetDelta =
    netAssets !== null && prevAssets !== null ? netAssets - prevAssets : null;
  const assetDeltaPct =
    netAssets !== null && prevAssets !== null && prevAssets > 0
      ? Math.round(((netAssets - prevAssets) / prevAssets) * 100)
      : null;
  const maxAssetBar = Math.max(netAssets ?? 0, prevAssets ?? 0, 1);

  const declaredCases = rep.affidavit.criminalCasesDeclared;
  const itemizedCases = rep.affidavit.criminalCases ?? [];
  const currentCases = itemizedCases.filter((c) => c.timeframe === 'current');
  const pastCases = itemizedCases.filter((c) => c.timeframe === 'past');

  const projectCategories: Array<'ALL' | ProjectCategory> = [
    'ALL',
    'Roads',
    'Water',
    'Community',
    'Health',
    'Education',
    'Sanitation',
  ];

  // Dynamic section numbering so sections always read 01, 02, 03... seamlessly
  let sectionNo = 0;
  const nextSection = () => {
    sectionNo += 1;
    return String(sectionNo).padStart(2, '0');
  };

  return (
    <article className="bg-white border border-[#E2DDD3] rounded-md p-5 sm:p-7 flex flex-col gap-7">
      {/* Header */}
      <header className="border-b border-[#E2DDD3] pb-5">
        <p className={`text-xs font-medium ${accentText} mb-2`}>
          {isMla ? t.stateMlaLabel : t.lokSabhaMpLabel}
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0F172A]">
          {lang === 'gu' ? rep.nameGu : rep.nameEn}
        </h2>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#475569]">
          <span className="font-semibold text-[#0F172A]">{rep.party}</span>
          <span aria-hidden="true">·</span>
          <span>{rep.term}</span>
          <span aria-hidden="true">·</span>
          <span>
            {t.lastVerifiedLabel}: {rep.lastVerified}
          </span>
        </div>
        {(rep.roleNoteEn || rep.roleNoteGu) && (
          <p className="mt-2.5 text-xs text-[#64748B] leading-relaxed">
            {lang === 'gu' ? rep.roleNoteGu ?? rep.roleNoteEn : rep.roleNoteEn}
          </p>
        )}
      </header>

      {/* Election Result & Mandate (when verified) */}
      {rep.electionResult && (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
              {nextSection()}. {t.electionResultSection}{' '}
              <span className="font-sans text-xs font-normal text-[#64748B] font-mono tabular-nums">
                ({rep.electionResult.electionYear})
              </span>
            </h3>
            <a
              href={rep.electionResult.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[#475569] hover:text-[#0F172A] inline-flex items-center gap-1 underline underline-offset-4 decoration-[#D4CEC2] shrink-0"
            >
              <span>{rep.electionResult.sourceName}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div>
              <dt className="text-[11px] text-[#64748B]">{t.marginLabel}</dt>
              <dd className={`font-mono tabular-nums text-lg font-semibold mt-0.5 ${accentText}`}>
                {rep.electionResult.marginVotes > 0
                  ? `+${rep.electionResult.marginVotes.toLocaleString('en-IN')} votes`
                  : lang === 'gu'
                  ? 'બિનહરીફ'
                  : 'Unopposed'}
              </dd>
              {rep.electionResult.winnerVotes != null && (
                <p className="text-[11px] text-[#64748B] font-mono tabular-nums mt-0.5">
                  {rep.electionResult.winnerVotes.toLocaleString('en-IN')} votes
                  {rep.electionResult.voteSharePercent != null &&
                    ` (${rep.electionResult.voteSharePercent.toFixed(1)}%)`}
                </p>
              )}
            </div>
            <div>
              <dt className="text-[11px] text-[#64748B]">{t.runnerUpLabel}</dt>
              <dd className="text-[#0F172A] font-medium mt-0.5">
                {rep.electionResult.runnerUpName}
                <span className="text-[#64748B] font-normal">
                  {' '}({rep.electionResult.runnerUpParty})
                </span>
              </dd>
              {rep.electionResult.runnerUpVoteSharePercent != null && (
                <p className="text-[11px] text-[#64748B] font-mono tabular-nums mt-0.5">
                  {t.voteShareLabel}: {rep.electionResult.runnerUpVoteSharePercent.toFixed(1)}%
                </p>
              )}
            </div>
          </dl>

          {rep.electionResult.turnoutPercent > 0 ? (
            <div>
              <div className="flex items-baseline justify-between text-xs mb-1.5">
                <span className="text-[#334155] font-medium">{t.turnoutLabel}</span>
                <span className="font-mono tabular-nums text-sm font-semibold text-[#0F172A]">
                  {rep.electionResult.turnoutPercent.toFixed(1)}%
                </span>
              </div>
              <div className={`relative h-2.5 rounded-sm overflow-hidden ${accentTrack}`}>
                <div
                  className={`h-full rounded-sm ${accentBar}`}
                  style={{ width: `${Math.min(100, rep.electionResult.turnoutPercent)}%` }}
                />
                <div
                  title={`${t.stateTurnoutAvg}: ${rep.electionResult.stateAverageTurnoutPercent}%`}
                  className="absolute top-0 bottom-0 w-0.5 bg-[#0F172A]"
                  style={{
                    left: `${Math.min(100, rep.electionResult.stateAverageTurnoutPercent)}%`,
                  }}
                />
              </div>
              <p className="text-[11px] text-[#64748B] mt-1 font-mono tabular-nums">
                {t.stateTurnoutAvg}: {rep.electionResult.stateAverageTurnoutPercent}%
              </p>
            </div>
          ) : rep.electionResult.marginVotes === 0 && rep.electionResult.runnerUpParty === '—' ? (
            <p className="text-[11px] text-[#64748B] bg-[#FBF9F5] border border-[#EAE5DA] rounded-sm px-3 py-2 leading-relaxed">
              {lang === 'gu'
                ? 'બિનહરીફ ચૂંટણી — કોઈ મતદાન યોજાયું નથી.'
                : 'Uncontested election — no polling was held for this constituency.'}
            </p>
          ) : null}
        </section>
      )}

      {/* Attendance & Participation */}
      <section className={`space-y-4 ${sectionNo > 0 ? 'pt-6 border-t border-[#E2DDD3]' : ''}`}>
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
            {nextSection()}. {t.attendanceSection}
          </h3>
          <a
            href={rep.attendance.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[#475569] hover:text-[#0F172A] inline-flex items-center gap-1 underline underline-offset-4 decoration-[#D4CEC2] shrink-0"
          >
            <span>{rep.attendance.sourceName}</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>

        {rep.attendance.percent !== null ? (
          <div className="space-y-3">
            <div>
              <div className="flex items-baseline justify-between text-xs mb-1.5">
                <span className="text-[#334155] font-medium">{t.sessionAttendance}</span>
                <span className="font-mono tabular-nums text-sm font-semibold text-[#0F172A]">
                  {rep.attendance.percent}%
                </span>
              </div>
              <div className={`relative h-2.5 rounded-sm overflow-hidden ${accentTrack}`}>
                <div
                  className={`h-full rounded-sm ${accentBar}`}
                  style={{ width: `${Math.min(100, rep.attendance.percent)}%` }}
                />
                {rep.attendance.stateAveragePercent !== null && (
                  <div
                    title={`${t.stateAverage}: ${rep.attendance.stateAveragePercent}%`}
                    className="absolute top-0 bottom-0 w-0.5 bg-[#0F172A]"
                    style={{ left: `${Math.min(100, rep.attendance.stateAveragePercent)}%` }}
                  />
                )}
              </div>
              {rep.attendance.stateAveragePercent !== null && (
                <p className="text-[11px] text-[#64748B] mt-1 font-mono tabular-nums">
                  {t.stateAverage}: {rep.attendance.stateAveragePercent}%
                </p>
              )}
            </div>

            <dl
              className={`grid ${
                rep.attendance.privateMemberBills !== null ? 'grid-cols-3' : 'grid-cols-2'
              } gap-4 pt-2 border-t border-[#F2EEE6]`}
            >
              <div>
                <dt className="text-[11px] text-[#64748B]">{t.questionsAsked}</dt>
                <dd
                  className={`mt-0.5 ${
                    rep.attendance.questionsAsked !== null
                      ? 'font-mono tabular-nums text-lg font-semibold text-[#0F172A]'
                      : 'text-[11px] text-[#64748B] leading-snug'
                  }`}
                >
                  {rep.attendance.questionsAsked !== null
                    ? rep.attendance.questionsAsked
                    : lang === 'gu'
                    ? 'PRS માં નોંધ નથી'
                    : 'Not reported'}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#64748B]">{t.debatesLabel}</dt>
                <dd
                  className={`mt-0.5 ${
                    rep.attendance.debatesParticipated !== null
                      ? 'font-mono tabular-nums text-lg font-semibold text-[#0F172A]'
                      : 'text-[11px] text-[#64748B] leading-snug'
                  }`}
                >
                  {rep.attendance.debatesParticipated !== null
                    ? rep.attendance.debatesParticipated
                    : lang === 'gu'
                    ? 'PRS માં નોંધ નથી'
                    : 'Not reported'}
                </dd>
              </div>
              {rep.attendance.privateMemberBills !== null && (
                <div>
                  <dt className="text-[11px] text-[#64748B]">{t.privateBillsLabel}</dt>
                  <dd className="font-mono tabular-nums text-lg font-semibold text-[#0F172A] mt-0.5">
                    {rep.attendance.privateMemberBills}
                  </dd>
                </div>
              )}
            </dl>

            {(rep.attendance.benchmarkNoteEn || rep.attendance.freshnessNoteEn) && (
              <div className="bg-[#FBF9F5] border border-[#EAE5DA] rounded-sm p-3 text-[11px] text-[#475569] leading-relaxed space-y-1">
                {(lang === 'gu' ? rep.attendance.benchmarkNoteGu : rep.attendance.benchmarkNoteEn) && (
                  <p>
                    {lang === 'gu' ? rep.attendance.benchmarkNoteGu : rep.attendance.benchmarkNoteEn}
                  </p>
                )}
                {(lang === 'gu' ? rep.attendance.freshnessNoteGu : rep.attendance.freshnessNoteEn) && (
                  <p className="text-[#64748B]">
                    {lang === 'gu' ? rep.attendance.freshnessNoteGu : rep.attendance.freshnessNoteEn}
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-[#FBF9F5] border border-[#EAE5DA] rounded-md p-4 space-y-2.5">
            {rep.attendance.statusKind === 'ls_single_day' && (
              <div className="flex items-baseline justify-between gap-4 pb-2.5 border-b border-[#EAE5DA]">
                <div>
                  <p className="text-[11px] text-[#64748B]">
                    {lang === 'gu' ? 'શિયાળુ સત્ર ૨૦૨૬ · દિવસ ૧ રજિસ્ટર' : 'Winter Session 2026 · Day 1 register'}
                  </p>
                  <p className="font-mono tabular-nums text-base font-semibold text-[#0F766E] mt-0.5">
                    {rep.attendance.singleDaySigned
                      ? lang === 'gu'
                        ? 'સહી નોંધાયેલ: ૧ / ૧ દિવસ'
                        : 'Signed: 1 / 1 sitting day'
                      : lang === 'gu'
                      ? 'સહી નોંધાયેલ: ૦ / ૧ દિવસ'
                      : 'Signed: 0 / 1 sitting day'}
                  </p>
                </div>
                {rep.attendance.divisionNo != null && (
                  <span className="font-mono tabular-nums text-xs text-[#64748B] shrink-0">
                    Div #{rep.attendance.divisionNo}
                  </span>
                )}
              </div>
            )}
            <p className="text-xs font-medium text-[#0F172A]">
              {rep.attendance.statusKind === 'ls_single_day'
                ? lang === 'gu'
                  ? '૧-દિવસીય પ્રારંભિક નોંધ (સંપૂર્ણ સત્રની ટકાવારી બાકી)'
                  : '1-day opening snapshot (full-term % pending publication)'
                : rep.attendance.statusKind === 'exempt'
                ? lang === 'gu'
                  ? 'PRS / સંસદ નિયમ મુજબ હાજરી જાહેર નથી'
                  : 'Participation not reported (exempt office / minister)'
                : rep.attendance.statusKind === 'post_cutoff'
                ? lang === 'gu'
                  ? 'PRS કટ-ઓફ (માર્ચ ૨૦૨૫) પછીની પેટા-ચૂંટણી'
                  : 'Elected after PRS CSV cutoff (Mar 2025)'
                : t.pendingPortalImport}
            </p>
            <p className="text-xs text-[#475569] leading-relaxed">
              {lang === 'gu' ? rep.attendance.benchmarkNoteGu : rep.attendance.benchmarkNoteEn}
            </p>
            {(lang === 'gu' ? rep.attendance.freshnessNoteGu : rep.attendance.freshnessNoteEn) && (
              <p className="text-[11px] text-[#64748B] leading-relaxed pt-1 border-t border-[#EAE5DA]">
                {lang === 'gu' ? rep.attendance.freshnessNoteGu : rep.attendance.freshnessNoteEn}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Local Development Works & Funds */}
      <section className="space-y-4 pt-6 border-t border-[#E2DDD3]">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
            {nextSection()}. {t.fundsSection}{' '}
            <span className="font-sans text-xs font-normal text-[#64748B]">
              ({rep.funds.scheme})
            </span>
          </h3>
          <a
            href={rep.funds.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[#475569] hover:text-[#0F172A] inline-flex items-center gap-1 underline underline-offset-4 decoration-[#D4CEC2] shrink-0"
          >
            <span>{rep.funds.sourceName}</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>

        {rep.funds.totalAllocatedCr !== null || effectiveSanctionedCr !== null || effectiveSpentCr !== null ? (
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <dt className="text-[11px] text-[#64748B]">
                {rep.funds.scheme} / yr
              </dt>
              <dd className="font-mono tabular-nums text-base font-semibold text-[#0F172A] mt-0.5">
                {formatCrore(rep.funds.annualAllocationCr)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#64748B]">
                {lang === 'gu' ? 'કુલ ફાળવણી' : 'Allocated'}
              </dt>
              <dd className="font-mono tabular-nums text-base font-semibold text-[#0F172A] mt-0.5">
                {rep.funds.totalAllocatedCr !== null ? formatCrore(rep.funds.totalAllocatedCr) : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#64748B]">{t.recommendedLabel}</dt>
              <dd className="font-mono tabular-nums text-base font-semibold text-[#0F172A] mt-0.5">
                {effectiveSanctionedCr !== null ? formatCrore(effectiveSanctionedCr) : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#64748B]">{t.spentLabel}</dt>
              <dd className={`font-mono tabular-nums text-base font-semibold mt-0.5 ${accentText}`}>
                {effectiveSpentCr !== null ? formatCrore(effectiveSpentCr) : '—'}
              </dd>
            </div>
          </dl>
        ) : (
          <div className="flex flex-wrap items-baseline justify-between gap-4 bg-[#FBF9F5] border border-[#EAE5DA] rounded-sm px-4 py-3">
            <div>
              <p className="text-[11px] text-[#64748B]">
                {lang === 'gu' ? 'વાર્ષિક ફાળવણી મર્યાદા' : 'Statutory annual allocation'} ({rep.funds.scheme})
              </p>
              <p className="font-mono tabular-nums text-lg font-semibold text-[#0F172A] mt-0.5">
                {formatCrore(rep.funds.annualAllocationCr)} / yr
              </p>
            </div>
            <p className="text-xs text-[#64748B] max-w-sm leading-relaxed">
              {isMla
                ? lang === 'gu'
                  ? 'બેઠક મુજબનું લાઈવ MLALAD પોર્ટલ ઉપલબ્ધ નથી; નીચે રાજ્યવ્યાપી ઓડિટ અને દસ્તાવેજી કામો દર્શાવ્યા છે.'
                  : 'No unified seat-level MLALAD portal exists; statewide audit context and documented public works appear below.'
                : lang === 'gu'
                ? 'વ્યક્તિગત સાંસદના MPLADS ખર્ચના આંકડા હજુ આયાત કરેલા નથી.'
                : 'Individual MP MPLADS disbursement figures await next eSAKSHI sync.'}
            </p>
          </div>
        )}

        {(rep.funds.worksRecommended != null ||
          rep.funds.worksSanctioned != null ||
          rep.funds.worksCompleted != null) && (
          <dl className="grid grid-cols-3 gap-3 bg-[#FBF9F5] border border-[#EAE5DA] rounded-sm px-4 py-3">
            <div>
              <dt className="text-[11px] text-[#64748B]">
                {lang === 'gu' ? 'ભલામણ કરેલ કામો' : 'Works recommended'}
              </dt>
              <dd className="font-mono tabular-nums text-sm sm:text-base font-semibold text-[#0F172A] mt-0.5">
                {rep.funds.worksRecommended != null ? rep.funds.worksRecommended.toLocaleString('en-IN') : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#64748B]">
                {lang === 'gu' ? 'મંજૂર કામો' : 'Works sanctioned'}
              </dt>
              <dd className="font-mono tabular-nums text-sm sm:text-base font-semibold text-[#0F172A] mt-0.5">
                {rep.funds.worksSanctioned != null ? rep.funds.worksSanctioned.toLocaleString('en-IN') : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#64748B]">
                {lang === 'gu' ? 'પૂર્ણ કામો' : 'Works completed'}
              </dt>
              <dd className={`font-mono tabular-nums text-sm sm:text-base font-semibold mt-0.5 ${accentText}`}>
                {rep.funds.worksCompleted != null ? rep.funds.worksCompleted.toLocaleString('en-IN') : '—'}
              </dd>
            </div>
          </dl>
        )}

        {utilizationPct !== null ? (
          <div className="space-y-2">
            <div>
              <div className="flex items-baseline justify-between text-xs mb-1.5">
                <span className="text-[#475569]">
                  {lang === 'gu' ? 'ફાળવણી સામે ખર્ચ' : 'Disbursed vs allocated'}
                </span>
                <span className="font-mono tabular-nums font-semibold text-[#0F172A]">
                  {utilizationPct}%
                </span>
              </div>
              <div className={`relative h-2.5 rounded-sm overflow-hidden ${accentTrack}`}>
                <div
                  className={`h-full rounded-sm ${accentBar}`}
                  style={{ width: `${utilizationPct}%` }}
                />
                {rep.funds.stateBenchmarkPercent !== null && (
                  <div
                    title={
                      lang === 'gu'
                        ? rep.funds.stateBenchmarkLabelGu
                        : rep.funds.stateBenchmarkLabelEn
                    }
                    className="absolute top-0 bottom-0 w-0.5 bg-[#0F172A]"
                    style={{ left: `${rep.funds.stateBenchmarkPercent}%` }}
                  />
                )}
              </div>
              {rep.funds.stateBenchmarkPercent !== null && (
                <p className="text-[11px] text-[#64748B] mt-1 font-mono tabular-nums">
                  {lang === 'gu'
                    ? rep.funds.stateBenchmarkLabelGu
                    : rep.funds.stateBenchmarkLabelEn}
                  {rep.funds.sourceSyncedAt
                    ? lang === 'gu'
                      ? ` · સિંક ${rep.funds.sourceSyncedAt}`
                      : ` · Synced ${rep.funds.sourceSyncedAt}`
                    : ''}
                </p>
              )}
            </div>
            {(lang === 'gu' ? rep.funds.utilizationNoteGu : rep.funds.utilizationNoteEn) && (
              <p className="text-[11px] text-[#475569] leading-relaxed">
                {lang === 'gu' ? rep.funds.utilizationNoteGu : rep.funds.utilizationNoteEn}
              </p>
            )}
          </div>
        ) : (
          <div className="bg-[#FBF9F5] border border-[#EAE5DA] rounded-md p-4">
            {rep.funds.stateBenchmarkPercent !== null && (
              <div className="mb-3">
                <div className="flex items-baseline justify-between text-[11px] text-[#475569] mb-1">
                  <span>
                    {lang === 'gu'
                      ? rep.funds.stateBenchmarkLabelGu
                      : rep.funds.stateBenchmarkLabelEn}
                    {rep.funds.sourceSyncedAt
                      ? lang === 'gu'
                        ? ` · સિંક ${rep.funds.sourceSyncedAt}`
                        : ` · Synced ${rep.funds.sourceSyncedAt}`
                      : ''}
                  </span>
                  <span className="font-mono tabular-nums font-medium text-[#0F172A]">
                    {rep.funds.stateBenchmarkPercent}%
                  </span>
                </div>
                <div className="h-2 rounded-sm bg-[#E2DDD3] overflow-hidden">
                  <div
                    className="h-full bg-[#475569]"
                    style={{ width: `${rep.funds.stateBenchmarkPercent}%` }}
                  />
                </div>
              </div>
            )}
            <p className="text-xs text-[#475569] leading-relaxed">
              {lang === 'gu' ? rep.funds.utilizationNoteGu : rep.funds.utilizationNoteEn}
            </p>
            <button
              type="button"
              onClick={onSubmitRti}
              className="mt-2.5 text-xs font-medium text-[#C26D1F] underline underline-offset-4 hover:text-[#9A5314]"
            >
              {t.submitRtiAction}
            </button>
          </div>
        )}

        {/* Filterable Development Works List */}
        <div className="pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <h4 className="text-xs font-semibold text-[#0F172A]">
              {t.projectsHeading} ({filteredProjects.length})
            </h4>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ProjectStatus)}
              aria-label="Filter projects by status"
              className="text-xs bg-[#FBF9F5] border border-[#D4CEC2] rounded-sm px-2 py-1 text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
            >
              <option value="ALL">{t.statusAll}</option>
              <option value="Completed">{t.statusCompleted}</option>
              <option value="In Progress">{t.statusInProgress}</option>
              <option value="Pending">{t.statusPending}</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-1 mb-3">
            {projectCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                  categoryFilter === cat
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-[#F2EEE6] text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {cat === 'ALL' ? t.filterAll : translateCategory(cat, lang)}
              </button>
            ))}
          </div>

          {filteredProjects.length > 0 ? (
            <ul className="divide-y divide-[#EAE5DA] border-t border-b border-[#EAE5DA]">
              {filteredProjects.map((project) => (
                <li key={project.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-[#0F172A]">
                      {project.title}
                    </p>
                    <p className="text-[11px] text-[#64748B] mt-0.5 flex flex-wrap items-center gap-x-1.5">
                      <span>{translateCategory(project.category, lang)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{project.year}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          project.status === 'Completed'
                            ? 'text-[#0F766E] font-medium'
                            : project.status === 'In Progress'
                            ? 'text-[#C26D1F] font-medium'
                            : 'text-[#475569] font-medium'
                        }
                      >
                        {translateProjectStatus(project.status, lang)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{project.sourceLabel}</span>
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-[#0F172A]">
                      {project.amountLakhs >= 100
                        ? `₹${(project.amountLakhs / 100).toLocaleString('en-IN', {
                            maximumFractionDigits: project.amountLakhs % 100 === 0 ? 0 : 2,
                          })} Cr`
                        : project.amountLakhs > 0
                        ? `₹${project.amountLakhs.toFixed(1)} ${t.lakhsUnit}`
                        : lang === 'gu'
                        ? 'ખર્ચ ઉપલબ્ધ નથી'
                        : 'Cost N/A'}
                    </p>
                    {project.sourceUrl && (
                      <a
                        href={project.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-[#475569] underline underline-offset-2 hover:text-[#0F172A]"
                      >
                        {t.sourceLabel}
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#64748B] py-3 border-t border-b border-[#EAE5DA]">
              <strong className="font-medium text-[#334155]">{t.noProjectsTitle}.</strong>{' '}
              {t.noProjectsDesc}
            </p>
          )}
        </div>
      </section>

      {/* Sworn Affidavit & Expandable Criminal Case Dropdown */}
      <section className="space-y-4 pt-6 border-t border-[#E2DDD3]">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
            {nextSection()}. {t.affidavitSection}{' '}
            <span className="font-sans text-xs font-normal text-[#64748B] font-mono tabular-nums">
              ({rep.affidavit.electionYear})
            </span>
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <a
              href={rep.affidavit.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#475569] hover:text-[#0F172A] inline-flex items-center gap-1 underline underline-offset-4 decoration-[#D4CEC2]"
            >
              <span>{t.viewMyNeta}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <a
              href={rep.affidavit.eciPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#475569] hover:text-[#0F172A] inline-flex items-center gap-1 underline underline-offset-4 decoration-[#D4CEC2]"
            >
              <span>{t.viewEciPortal}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <a
              href={rep.affidavit.eCourtsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#475569] hover:text-[#0F172A] inline-flex items-center gap-1 underline underline-offset-4 decoration-[#D4CEC2]"
            >
              <span>{t.viewECourts}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Asset Comparison Visual Bars (when affidavit asset figures are verified) */}
        {netAssets !== null ? (
          <div className="space-y-2.5">
            <div>
              <div className="flex items-baseline justify-between text-xs mb-1">
                <span className="text-[#334155] font-medium">
                  {t.declaredAssetsLabel} ({rep.affidavit.electionYear})
                </span>
                <span className="font-mono tabular-nums text-sm font-semibold text-[#0F172A]">
                  {formatCrore(netAssets)}
                </span>
              </div>
              <div className={`h-2.5 rounded-sm overflow-hidden ${accentTrack}`}>
                <div
                  className={`h-full rounded-sm ${accentBar}`}
                  style={{ width: `${Math.max(4, (netAssets / maxAssetBar) * 100)}%` }}
                />
              </div>
            </div>

            {prevAssets !== null && rep.affidavit.previousElectionYear !== null && (
              <div>
                <div className="flex items-baseline justify-between text-xs mb-1">
                  <span className="text-[#64748B]">
                    {t.previousAssetsLabel} ({rep.affidavit.previousElectionYear})
                  </span>
                  <span className="font-mono tabular-nums text-xs text-[#475569]">
                    {formatCrore(prevAssets)}
                    {assetDelta !== null && assetDeltaPct !== null && (
                      <span className="ml-2 text-[#0F172A]">
                        ({assetDelta >= 0 ? '+' : ''}
                        {assetDelta.toFixed(2)} Cr / {assetDeltaPct >= 0 ? '+' : ''}
                        {assetDeltaPct}%)
                      </span>
                    )}
                  </span>
                </div>
                <div className="h-2 rounded-sm bg-[#F2EEE6] overflow-hidden">
                  <div
                    className="h-full rounded-sm bg-[#94A3B8]"
                    style={{
                      width: `${Math.max(4, (prevAssets / maxAssetBar) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-[#64748B] leading-relaxed">
            {lang === 'gu'
              ? `${rep.affidavit.electionYear} સોગંદનામાના આંકડા હજુ અહીં ઉમેરાયા નથી — `
              : `${rep.affidavit.electionYear} affidavit figures are not digitized here — `}
            <a
              href={rep.affidavit.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0F172A] underline underline-offset-4 hover:text-[#9A3412]"
            >
              {t.viewMyNeta}
            </a>
            .
          </p>
        )}

        {/* Structured Affidavit Details — unverified optional rows are hidden cleanly */}
        <dl className="divide-y divide-[#EAE5DA] border-t border-[#EAE5DA] text-xs sm:text-sm">
          {rep.affidavit.liabilitiesCr !== null && (
            <div className="py-2.5 flex items-baseline justify-between gap-4">
              <dt className="text-[#64748B]">{t.liabilitiesLabel}</dt>
              <dd className="text-right font-mono tabular-nums font-medium text-[#0F172A]">
                {rep.affidavit.liabilitiesCr > 0
                  ? formatCrore(rep.affidavit.liabilitiesCr)
                  : '₹0.00 Cr (Nil)'}
              </dd>
            </div>
          )}

          {rep.affidavit.annualIncomeLakhs != null && (
            <div className="py-2.5 flex items-baseline justify-between gap-4">
              <dt className="text-[#64748B]">
                {t.incomeLabel}{' '}
                <span className="text-[11px]">
                  (
                  {rep.affidavit.electionYear === 2024
                    ? 'FY 2022–23 ITR'
                    : rep.affidavit.electionYear === 2022
                    ? 'FY 2021–22 ITR'
                    : 'ITR'}
                  )
                </span>
              </dt>
              <dd className="text-right font-mono tabular-nums font-medium text-[#0F172A]">
                {rep.affidavit.annualIncomeLakhs > 0
                  ? `₹${rep.affidavit.annualIncomeLakhs.toFixed(2)} ${t.lakhsUnit}`
                  : `₹0.00 ${t.lakhsUnit} (Nil)`}
              </dd>
            </div>
          )}

          {(rep.affidavit.professionEn || rep.affidavit.professionGu) && (
            <div className="py-2.5 flex items-baseline justify-between gap-4">
              <dt className="text-[#64748B]">{t.professionLabel}</dt>
              <dd className="text-right text-[#0F172A] font-medium">
                {lang === 'gu'
                  ? rep.affidavit.professionGu ?? rep.affidavit.professionEn
                  : rep.affidavit.professionEn}
              </dd>
            </div>
          )}

          {rep.affidavit.educationEn &&
            rep.affidavit.educationEn !== 'Not reported in PRS CSV' && (
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="text-[#64748B]">{t.educationLabel}</dt>
                <dd className="text-[#0F172A] font-medium text-right">
                  {lang === 'gu' ? rep.affidavit.educationGu : rep.affidavit.educationEn}
                </dd>
              </div>
            )}

          {/* Campaign Spending vs ECI Limit (shown only when verified spending exists) */}
          {rep.affidavit.campaignSpendingLakhs != null && (
            <div className="py-3 space-y-1.5">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-[#64748B]">
                  {t.campaignSpendingLabel}{' '}
                  <span className="text-[11px]">
                    ({t.eciLimitLabel}: ₹{rep.affidavit.spendingLimitLakhs}L)
                  </span>
                </dt>
                <dd className="font-mono tabular-nums font-medium text-[#0F172A]">
                  ₹{rep.affidavit.campaignSpendingLakhs.toFixed(1)}L
                </dd>
              </div>
              <div className={`h-1.5 rounded-sm overflow-hidden ${accentTrack}`}>
                <div
                  className={`h-full rounded-sm ${accentBar}`}
                  style={{
                    width: `${Math.min(
                      100,
                      (rep.affidavit.campaignSpendingLakhs / rep.affidavit.spendingLimitLakhs) * 100,
                    )}%`,
                  }}
                />
              </div>
            </div>
          )}

          {/* Expandable Criminal Cases Dropdown Row (quiet archive link when count is not digitized) */}
          <div className="py-3 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[#64748B] shrink-0">{t.criminalCasesLabel}</dt>
              <dd className="text-right">
                {declaredCases === null ? (
                  <a
                    href={rep.affidavit.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#475569] underline underline-offset-4 hover:text-[#0F172A]"
                  >
                    <span>{t.pendingVerifyCount}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCasesOpen((prev) => !prev)}
                    aria-expanded={casesOpen}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#FBF9F5] border border-[#D4CEC2] hover:border-[#0F172A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C26D1F]"
                  >
                    <span
                      className={`font-mono tabular-nums text-xs sm:text-sm font-semibold ${
                        declaredCases > 0 ? 'text-[#9A3412]' : 'text-[#0F766E]'
                      }`}
                    >
                      {declaredCases === 0
                        ? t.noCasesDeclared
                        : `${declaredCases} ${t.casesDeclaredSuffix}`}
                    </span>
                    <span className="text-[11px] text-[#475569]">
                      · {casesOpen ? t.hideCasesDropdown : t.viewCasesDropdown}
                    </span>
                    {casesOpen ? (
                      <ChevronUp className="w-3.5 h-3.5 text-[#475569]" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-[#475569]" aria-hidden="true" />
                    )}
                  </button>
                )}
              </dd>
            </div>

            {casesOpen && (
              <div className="bg-[#FBF9F5] border border-[#D4CEC2] rounded-md p-4 space-y-5">
                {/* Current / Pending Charges */}
                <div>
                  <h4 className="text-xs font-semibold text-[#9A3412] mb-2">
                    {t.currentChargesHeading} ({currentCases.length})
                  </h4>
                  {currentCases.length > 0 ? (
                    <ul className="border-t border-[#EAE5DA]">
                      {currentCases.map((item) => (
                        <CaseRecordItem key={item.id} item={item} lang={lang} t={t} />
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[#475569] leading-relaxed border-t border-[#EAE5DA] pt-2.5">
                      {declaredCases === 0
                        ? t.noCasesDeclared
                        : lang === 'gu'
                        ? rep.affidavit.criminalCaseNoteGu ?? t.noCurrentCasesListed
                        : rep.affidavit.criminalCaseNoteEn ?? t.noCurrentCasesListed}
                    </p>
                  )}
                </div>

                {/* Past / Disposed Cases & Outcomes */}
                <div>
                  <h4 className="text-xs font-semibold text-[#0F766E] mb-2">
                    {t.pastChargesHeading} ({pastCases.length})
                  </h4>
                  {pastCases.length > 0 ? (
                    <ul className="border-t border-[#EAE5DA]">
                      {pastCases.map((item) => (
                        <CaseRecordItem key={item.id} item={item} lang={lang} t={t} />
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[#475569] leading-relaxed border-t border-[#EAE5DA] pt-2.5">
                      {t.noPastCasesListed}
                    </p>
                  )}
                </div>

                {/* Community RTI Criminal Case Records (if any) */}
                {rtiCaseEntries.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-[#0F172A] mb-2">
                      Community RTI Case Records ({rtiCaseEntries.length})
                    </h4>
                    <ul className="divide-y divide-[#EAE5DA] border-t border-[#EAE5DA]">
                      {rtiCaseEntries.map((entry) => (
                        <li key={entry.id} className="py-2.5 text-xs space-y-1">
                          <div className="flex flex-wrap items-center gap-x-2 text-[#64748B]">
                            <span className="font-medium text-[#0F172A]">
                              {entry.projectTitle || 'Case Record Update'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{translateRtiStatus(entry.status, lang)}</span>
                          </div>
                          <p className="text-[#334155] leading-relaxed">{entry.summary}</p>
                          <a
                            href={entry.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-[#0F172A] underline underline-offset-2"
                          >
                            <span>{t.sourceLabel}</span>
                            <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Presumption of Innocence & Portal Links */}
                <div className="pt-3 border-t border-[#D4CEC2] space-y-2.5">
                  <p className="text-[11px] text-[#475569] leading-relaxed">
                    {t.presumptionNotice}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                    <a
                      href={rep.affidavit.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0F172A] font-medium underline underline-offset-4 inline-flex items-center gap-1"
                    >
                      <span>{t.viewMyNeta}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                    <a
                      href={rep.affidavit.eciPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0F172A] font-medium underline underline-offset-4 inline-flex items-center gap-1"
                    >
                      <span>{t.viewEciPortal}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                    <a
                      href={rep.affidavit.eCourtsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0F172A] font-medium underline underline-offset-4 inline-flex items-center gap-1"
                    >
                      <span>{t.viewECourts}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </dl>

        <p className="text-[11px] text-[#64748B] leading-relaxed">
          {t.sourceLabel}: {rep.affidavit.sourceName} ·{' '}
          {lang === 'gu'
            ? `નવીનતમ સોગંદનામું: ${rep.affidavit.electionYear} (ચકાસણી: ૨૨ ડિસે ૨૦૨૬; આગામી નિયમિત ફાઇલિંગ: ${isMla ? '૨૦૨૭ વિધાનસભા' : '૨૦૨૯ લોકસભા'} ચૂંટણી).`
            : `Latest affidavit: ${rep.affidavit.electionYear} election (checked Dec 22, 2026; next scheduled filing: ${isMla ? '2027 Assembly' : '2029 Lok Sabha'} election).`}
        </p>
      </section>

      {/* Term History & Party Timeline (when verified) */}
      {rep.termHistory && rep.termHistory.length > 0 && (
        <section className="space-y-3 pt-6 border-t border-[#E2DDD3]">
          <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
            {nextSection()}. {t.termHistorySection}
          </h3>
          <ol className="divide-y divide-[#EAE5DA] border-t border-[#EAE5DA] text-xs sm:text-sm">
            {rep.termHistory.map((item) => (
              <li
                key={`${item.term}-${item.roleEn}`}
                className="py-2.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4"
              >
                <div className="min-w-0">
                  <span className="font-mono tabular-nums text-xs text-[#64748B] mr-2.5">
                    {item.term}
                  </span>
                  <span className="font-medium text-[#0F172A]">
                    {lang === 'gu' ? item.roleGu : item.roleEn}
                  </span>
                </div>
                <span className="text-xs font-medium text-[#475569] shrink-0">
                  {item.party}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Public Contact & Grievance Portals */}
      {rep.contactLinks && rep.contactLinks.length > 0 && (
        <section className="space-y-3 pt-6 border-t border-[#E2DDD3]">
          <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
            {nextSection()}. {t.contactPortalsSection}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {rep.contactLinks.map((link) => (
              <a
                key={`${link.category}-${link.url}`}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#FBF9F5] border border-[#E2DDD3] rounded-sm hover:border-[#0F172A] transition-colors text-xs"
              >
                <div className="min-w-0">
                  <p className="font-medium text-[#0F172A] truncate">
                    {lang === 'gu' ? link.labelGu : link.labelEn}
                  </p>
                  <p className="text-[11px] text-[#64748B]">{link.category}</p>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-[#475569] shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
