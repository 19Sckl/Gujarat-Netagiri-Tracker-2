/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { TranslationDictionary } from '../lib/i18n';
import type { ConstituencyRecord, Language, RepresentativeProfile } from '../types';

interface CompareViewProps {
  t: TranslationDictionary;
  lang: Language;
  constituencies: ConstituencyRecord[];
  seatAId: string;
  seatBId: string;
  onChangeSeatA: (id: string) => void;
  onChangeSeatB: (id: string) => void;
  onOpenSeat: (id: string) => void;
}

function formatCr(v: number | null, lang: Language): string {
  if (v === null) return lang === 'gu' ? 'ડિજિટાઇઝ થયેલ નથી' : 'Not digitized';
  return `₹${v.toFixed(2)} Cr`;
}

function CaseCountCell({
  rep,
  t,
  lang,
}: {
  rep: RepresentativeProfile;
  t: TranslationDictionary;
  lang: Language;
}) {
  const [expanded, setExpanded] = useState(false);
  const count = rep.affidavit.criminalCasesDeclared;
  const cases = rep.affidavit.criminalCases ?? [];

  if (count === null) {
    return (
      <a
        href={rep.affidavit.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-xs text-[#475569] underline underline-offset-4 hover:text-[#0F172A]"
      >
        <span>{t.pendingVerifyCount}</span>
        <ExternalLink className="w-3 h-3" aria-hidden="true" />
      </a>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className={`inline-flex items-center gap-1 font-mono tabular-nums font-semibold text-xs sm:text-sm underline decoration-dotted underline-offset-4 ${
          count > 0 ? 'text-[#9A3412]' : 'text-[#0F766E]'
        }`}
      >
        <span>
          {count === 0 ? t.noCasesDeclared : `${count} ${t.casesDeclaredSuffix}`}
        </span>
        {expanded ? (
          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
        )}
      </button>

      {expanded && (
        <div className="bg-[#FBF9F5] border border-[#EAE5DA] rounded-sm p-3 text-xs space-y-2 text-[#334155]">
          {cases.length > 0 ? (
            <ul className="space-y-2">
              {cases.map((c) => (
                <li key={c.id} className="leading-relaxed">
                  <span className="font-mono text-[11px] text-[#0F172A] font-medium">
                    {c.sections.join(', ')}
                  </span>
                  <span aria-hidden="true" className="mx-1.5 text-[#94A3B8]">·</span>
                  <span className={c.timeframe === 'current' ? 'text-[#9A3412]' : 'text-[#0F766E]'}>
                    {c.status}
                  </span>
                  <p className="text-[#475569] mt-0.5">
                    {lang === 'gu' ? c.summaryGu : c.summaryEn}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[#475569] leading-relaxed">
              {count === 0
                ? t.noCasesDeclared
                : lang === 'gu'
                ? rep.affidavit.criminalCaseNoteGu ?? t.noCurrentCasesListed
                : rep.affidavit.criminalCaseNoteEn ?? t.noCurrentCasesListed}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-[#EAE5DA]">
            <a
              href={rep.affidavit.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] text-[#0F172A] underline underline-offset-2 inline-flex items-center gap-0.5"
            >
              <span>{t.viewMyNeta}</span>
              <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
            </a>
            <a
              href={rep.affidavit.eCourtsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] text-[#0F172A] underline underline-offset-2 inline-flex items-center gap-0.5"
            >
              <span>{t.viewECourts}</span>
              <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

function ComparisonSection({
  title,
  accentClass,
  a,
  b,
  t,
  lang,
}: {
  title: string;
  accentClass: string;
  a: RepresentativeProfile;
  b: RepresentativeProfile;
  t: TranslationDictionary;
  lang: Language;
}) {
  const maxAssets = Math.max(
    a.affidavit.netAssetsCr ?? 0,
    b.affidavit.netAssetsCr ?? 0,
    1,
  );
  const maxLiab = Math.max(
    a.affidavit.liabilitiesCr ?? 0,
    b.affidavit.liabilitiesCr ?? 0,
    1,
  );

  const deltaA =
    a.affidavit.netAssetsCr !== null && a.affidavit.previousNetAssetsCr !== null
      ? a.affidavit.netAssetsCr - a.affidavit.previousNetAssetsCr
      : null;
  const deltaB =
    b.affidavit.netAssetsCr !== null && b.affidavit.previousNetAssetsCr !== null
      ? b.affidavit.netAssetsCr - b.affidavit.previousNetAssetsCr
      : null;

  const hasElection = Boolean(a.electionResult || b.electionResult);

  return (
    <section className="bg-white border border-[#E2DDD3] rounded-md overflow-hidden">
      <div className="px-5 py-4 bg-[#F2EEE6]/55 border-b border-[#E2DDD3]">
        <h2 className="font-serif text-xl font-semibold text-[#0F172A]">{title}</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-[#E2DDD3] text-xs text-[#64748B]">
              <th className="py-3 px-5 font-medium w-[26%]">{t.metricColumn}</th>
              <th className="py-3 px-5 font-semibold text-[#0F172A] w-[37%]">
                {lang === 'gu' ? a.nameGu : a.nameEn} ({a.party})
              </th>
              <th className="py-3 px-5 font-semibold text-[#0F172A] w-[37%]">
                {lang === 'gu' ? b.nameGu : b.nameEn} ({b.party})
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE5DA] text-sm">
            {/* Election Margin & Turnout */}
            {hasElection && (
              <tr>
                <td className="py-4 px-5 text-xs font-medium text-[#475569] align-top">
                  {t.marginLabel} &amp; {t.turnoutLabel}
                </td>
                <td className="py-4 px-5 text-xs sm:text-sm text-[#334155] align-top">
                  {a.electionResult ? (
                    <div className="space-y-0.5">
                      <p className="font-mono tabular-nums font-semibold text-[#0F172A]">
                        {a.electionResult.marginVotes > 0
                          ? `+${a.electionResult.marginVotes.toLocaleString('en-IN')} votes`
                          : lang === 'gu'
                          ? 'બિનહરીફ'
                          : 'Unopposed'}
                      </p>
                      {a.electionResult.turnoutPercent > 0 ? (
                        <p className="text-xs text-[#64748B] font-mono tabular-nums">
                          {t.turnoutLabel}: {a.electionResult.turnoutPercent.toFixed(1)}%
                        </p>
                      ) : a.electionResult.marginVotes === 0 && a.electionResult.runnerUpParty === '—' ? (
                        <p className="text-xs text-[#64748B]">
                          {lang === 'gu' ? 'કોઈ મતદાન યોજાયું નથી' : 'No polling held'}
                        </p>
                      ) : null}
                    </div>
                  ) : (
                    <span className="text-xs text-[#64748B]">
                      {lang === 'gu' ? 'ડિજિટાઇઝ થયેલ નથી' : 'Not digitized'}
                    </span>
                  )}
                </td>
                <td className="py-4 px-5 text-xs sm:text-sm text-[#334155] align-top">
                  {b.electionResult ? (
                    <div className="space-y-0.5">
                      <p className="font-mono tabular-nums font-semibold text-[#0F172A]">
                        {b.electionResult.marginVotes > 0
                          ? `+${b.electionResult.marginVotes.toLocaleString('en-IN')} votes`
                          : lang === 'gu'
                          ? 'બિનહરીફ'
                          : 'Unopposed'}
                      </p>
                      {b.electionResult.turnoutPercent > 0 ? (
                        <p className="text-xs text-[#64748B] font-mono tabular-nums">
                          {t.turnoutLabel}: {b.electionResult.turnoutPercent.toFixed(1)}%
                        </p>
                      ) : b.electionResult.marginVotes === 0 && b.electionResult.runnerUpParty === '—' ? (
                        <p className="text-xs text-[#64748B]">
                          {lang === 'gu' ? 'કોઈ મતદાન યોજાયું નથી' : 'No polling held'}
                        </p>
                      ) : null}
                    </div>
                  ) : (
                    <span className="text-xs text-[#64748B]">
                      {lang === 'gu' ? 'ડિજિટાઇઝ થયેલ નથી' : 'Not digitized'}
                    </span>
                  )}
                </td>
              </tr>
            )}

            {/* Declared Assets — hidden if neither seat has verified assets */}
            {(a.affidavit.netAssetsCr !== null || b.affidavit.netAssetsCr !== null) && (
              <tr>
                <td className="py-4 px-5 text-xs font-medium text-[#475569] align-top">
                  {t.declaredAssetsLabel} ({a.affidavit.electionYear})
                </td>
                <td className="py-4 px-5 align-top">
                  <p className="font-mono tabular-nums font-semibold text-[#0F172A]">
                    {formatCr(a.affidavit.netAssetsCr, lang)}
                  </p>
                  {a.affidavit.netAssetsCr !== null && (
                    <div className="mt-1.5 h-2 rounded-sm bg-[#F2EEE6] overflow-hidden">
                      <div
                        className={`h-full rounded-sm ${accentClass}`}
                        style={{ width: `${Math.max(4, (a.affidavit.netAssetsCr / maxAssets) * 100)}%` }}
                      />
                    </div>
                  )}
                </td>
                <td className="py-4 px-5 align-top">
                  <p className="font-mono tabular-nums font-semibold text-[#0F172A]">
                    {formatCr(b.affidavit.netAssetsCr, lang)}
                  </p>
                  {b.affidavit.netAssetsCr !== null && (
                    <div className="mt-1.5 h-2 rounded-sm bg-[#F2EEE6] overflow-hidden">
                      <div
                        className={`h-full rounded-sm ${accentClass}`}
                        style={{ width: `${Math.max(4, (b.affidavit.netAssetsCr / maxAssets) * 100)}%` }}
                      />
                    </div>
                  )}
                </td>
              </tr>
            )}

            {/* Asset Change — hidden if neither seat links a prior affidavit */}
            {(deltaA !== null || deltaB !== null) && (
              <tr>
                <td className="py-4 px-5 text-xs font-medium text-[#475569]">
                  {t.assetChangeLabel}
                </td>
                <td className="py-4 px-5 text-xs sm:text-sm text-[#334155]">
                  {deltaA !== null && a.affidavit.previousElectionYear !== null ? (
                    <span className="font-mono tabular-nums">
                      {`${deltaA >= 0 ? '+' : ''}${deltaA.toFixed(2)} Cr (vs ${a.affidavit.previousElectionYear})`}
                    </span>
                  ) : (
                    <span className="text-xs text-[#64748B]">
                      {lang === 'gu' ? 'ડિજિટાઇઝ થયેલ નથી' : 'Not digitized'}
                    </span>
                  )}
                </td>
                <td className="py-4 px-5 text-xs sm:text-sm text-[#334155]">
                  {deltaB !== null && b.affidavit.previousElectionYear !== null ? (
                    <span className="font-mono tabular-nums">
                      {`${deltaB >= 0 ? '+' : ''}${deltaB.toFixed(2)} Cr (vs ${b.affidavit.previousElectionYear})`}
                    </span>
                  ) : (
                    <span className="text-xs text-[#64748B]">
                      {lang === 'gu' ? 'ડિજિટાઇઝ થયેલ નથી' : 'Not digitized'}
                    </span>
                  )}
                </td>
              </tr>
            )}

            {/* Liabilities — hidden if neither seat has verified liabilities */}
            {(a.affidavit.liabilitiesCr !== null || b.affidavit.liabilitiesCr !== null) && (
              <tr>
                <td className="py-4 px-5 text-xs font-medium text-[#475569] align-top">
                  {t.liabilitiesLabel}
                </td>
                <td className="py-4 px-5 align-top">
                  <p className="font-mono tabular-nums text-[#0F172A]">
                    {formatCr(a.affidavit.liabilitiesCr, lang)}
                  </p>
                  {a.affidavit.liabilitiesCr !== null && (
                    <div className="mt-1.5 h-1.5 rounded-sm bg-[#F2EEE6] overflow-hidden">
                      <div
                        className="h-full rounded-sm bg-[#64748B]"
                        style={{
                          width:
                            a.affidavit.liabilitiesCr > 0
                              ? `${Math.max(4, (a.affidavit.liabilitiesCr / maxLiab) * 100)}%`
                              : '0%',
                        }}
                      />
                    </div>
                  )}
                </td>
                <td className="py-4 px-5 align-top">
                  <p className="font-mono tabular-nums text-[#0F172A]">
                    {formatCr(b.affidavit.liabilitiesCr, lang)}
                  </p>
                  {b.affidavit.liabilitiesCr !== null && (
                    <div className="mt-1.5 h-1.5 rounded-sm bg-[#F2EEE6] overflow-hidden">
                      <div
                        className="h-full rounded-sm bg-[#64748B]"
                        style={{
                          width:
                            b.affidavit.liabilitiesCr > 0
                              ? `${Math.max(4, (b.affidavit.liabilitiesCr / maxLiab) * 100)}%`
                              : '0%',
                        }}
                      />
                    </div>
                  )}
                </td>
              </tr>
            )}

            {/* Annual Income (ITR) — shown when at least one seat has verified ITR income */}
            {(a.affidavit.annualIncomeLakhs != null || b.affidavit.annualIncomeLakhs != null) && (
              <tr>
                <td className="py-4 px-5 text-xs font-medium text-[#475569]">
                  {t.incomeLabel}
                </td>
                <td className="py-4 px-5 font-mono tabular-nums text-xs sm:text-sm text-[#334155]">
                  {a.affidavit.annualIncomeLakhs != null
                    ? `₹${a.affidavit.annualIncomeLakhs.toFixed(2)} ${t.lakhsUnit}`
                    : (
                      <span className="font-sans text-xs text-[#64748B]">
                        {lang === 'gu' ? 'ડિજિટાઇઝ થયેલ નથી' : 'Not digitized'}
                      </span>
                    )}
                </td>
                <td className="py-4 px-5 font-mono tabular-nums text-xs sm:text-sm text-[#334155]">
                  {b.affidavit.annualIncomeLakhs != null
                    ? `₹${b.affidavit.annualIncomeLakhs.toFixed(2)} ${t.lakhsUnit}`
                    : (
                      <span className="font-sans text-xs text-[#64748B]">
                        {lang === 'gu' ? 'ડિજિટાઇઝ થયેલ નથી' : 'Not digitized'}
                      </span>
                    )}
                </td>
              </tr>
            )}

            {/* Criminal Cases with Expandable Dropdown — hidden if neither seat has digitized count */}
            {(a.affidavit.criminalCasesDeclared !== null ||
              b.affidavit.criminalCasesDeclared !== null) && (
              <tr>
                <td className="py-4 px-5 text-xs font-medium text-[#475569] align-top">
                  {t.criminalCasesLabel}
                </td>
                <td className="py-4 px-5 align-top">
                  <CaseCountCell rep={a} t={t} lang={lang} />
                </td>
                <td className="py-4 px-5 align-top">
                  <CaseCountCell rep={b} t={t} lang={lang} />
                </td>
              </tr>
            )}

            {/* Profession — hidden if neither seat has verified profession */}
            {(a.affidavit.professionEn ||
              a.affidavit.professionGu ||
              b.affidavit.professionEn ||
              b.affidavit.professionGu) && (
              <tr>
                <td className="py-4 px-5 text-xs font-medium text-[#475569]">
                  {t.professionLabel}
                </td>
                <td className="py-4 px-5 text-xs sm:text-sm text-[#334155]">
                  {(lang === 'gu'
                    ? a.affidavit.professionGu ?? a.affidavit.professionEn
                    : a.affidavit.professionEn) || (
                    <span className="text-xs text-[#64748B]">
                      {lang === 'gu' ? 'ડિજિટાઇઝ થયેલ નથી' : 'Not digitized'}
                    </span>
                  )}
                </td>
                <td className="py-4 px-5 text-xs sm:text-sm text-[#334155]">
                  {(lang === 'gu'
                    ? b.affidavit.professionGu ?? b.affidavit.professionEn
                    : b.affidavit.professionEn) || (
                    <span className="text-xs text-[#64748B]">
                      {lang === 'gu' ? 'ડિજિટાઇઝ થયેલ નથી' : 'Not digitized'}
                    </span>
                  )}
                </td>
              </tr>
            )}

            {/* Education */}
            <tr>
              <td className="py-4 px-5 text-xs font-medium text-[#475569]">
                {t.educationLabel}
              </td>
              <td className="py-4 px-5 text-xs sm:text-sm text-[#334155]">
                {lang === 'gu' ? a.affidavit.educationGu : a.affidavit.educationEn}
              </td>
              <td className="py-4 px-5 text-xs sm:text-sm text-[#334155]">
                {lang === 'gu' ? b.affidavit.educationGu : b.affidavit.educationEn}
              </td>
            </tr>

            {/* Campaign Spending vs ECI Limit — hidden if neither seat has verified spending */}
            {(a.affidavit.campaignSpendingLakhs != null ||
              b.affidavit.campaignSpendingLakhs != null) && (
              <tr>
                <td className="py-4 px-5 text-xs font-medium text-[#475569]">
                  {t.campaignSpendingLabel} / {t.eciLimitLabel}
                </td>
                <td className="py-4 px-5 font-mono tabular-nums text-xs sm:text-sm text-[#334155]">
                  {a.affidavit.campaignSpendingLakhs != null
                    ? `₹${a.affidavit.campaignSpendingLakhs.toFixed(1)}L / ₹${a.affidavit.spendingLimitLakhs}L`
                    : (
                      <span className="font-sans text-xs text-[#64748B]">
                        {lang === 'gu' ? 'ડિજિટાઇઝ થયેલ નથી' : 'Not digitized'}
                      </span>
                    )}
                </td>
                <td className="py-4 px-5 font-mono tabular-nums text-xs sm:text-sm text-[#334155]">
                  {b.affidavit.campaignSpendingLakhs != null
                    ? `₹${b.affidavit.campaignSpendingLakhs.toFixed(1)}L / ₹${b.affidavit.spendingLimitLakhs}L`
                    : (
                      <span className="font-sans text-xs text-[#64748B]">
                        {lang === 'gu' ? 'ડિજિટાઇઝ થયેલ નથી' : 'Not digitized'}
                      </span>
                    )}
                </td>
              </tr>
            )}

            {/* Attendance */}
            <tr>
              <td className="py-4 px-5 text-xs font-medium text-[#475569]">
                {t.sessionAttendance}
              </td>
              <td className="py-4 px-5 text-xs sm:text-sm text-[#334155]">
                {a.attendance.percent !== null ? (
                  <div className="space-y-0.5">
                    <span className="font-mono tabular-nums font-semibold text-[#0F172A]">
                      {a.attendance.percent}%
                    </span>
                    <p className="text-[11px] text-[#64748B]">
                      {a.attendance.questionsAsked !== null
                        ? `${a.attendance.questionsAsked} Q`
                        : lang === 'gu'
                        ? 'પ્રશ્નો: નોંધ નથી'
                        : 'Q: not reported'}
                      {' · '}
                      {a.attendance.debatesParticipated !== null
                        ? `${a.attendance.debatesParticipated} D`
                        : lang === 'gu'
                        ? 'ચર્ચા: નોંધ નથી'
                        : 'D: not reported'}
                      {a.attendance.privateMemberBills !== null
                        ? ` · ${a.attendance.privateMemberBills} PMB`
                        : ''}
                    </p>
                  </div>
                ) : a.attendance.statusKind === 'ls_single_day' ? (
                  <div className="space-y-0.5">
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#0F766E]">
                      {a.attendance.singleDaySigned ? '1 / 1 day' : '0 / 1 day'}
                    </span>
                    <p className="text-[11px] text-[#64748B]">
                      {lang === 'gu' ? 'શિયાળુ સત્ર ૨૦૨૬ દિવસ ૧' : 'Winter 2026 Day 1 only'}
                    </p>
                  </div>
                ) : a.attendance.statusKind === 'exempt' ? (
                  <span className="text-xs text-[#64748B]">
                    {lang === 'gu' ? 'મુક્તિ (મંત્રી / હોદ્દો)' : 'Exempt (Minister / Office)'}
                  </span>
                ) : a.attendance.statusKind === 'post_cutoff' ? (
                  <span className="text-xs text-[#64748B]">
                    {lang === 'gu' ? 'માર્ચ ૨૦૨૫ પછીની પેટા-ચૂંટણી' : 'Post-Mar 2025 by-election'}
                  </span>
                ) : (
                  <a
                    href={a.attendance.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#475569] underline underline-offset-4 hover:text-[#0F172A]"
                  >
                    <span>{t.pendingPortalImport}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </td>
              <td className="py-4 px-5 text-xs sm:text-sm text-[#334155]">
                {b.attendance.percent !== null ? (
                  <div className="space-y-0.5">
                    <span className="font-mono tabular-nums font-semibold text-[#0F172A]">
                      {b.attendance.percent}%
                    </span>
                    <p className="text-[11px] text-[#64748B]">
                      {b.attendance.questionsAsked !== null
                        ? `${b.attendance.questionsAsked} Q`
                        : lang === 'gu'
                        ? 'પ્રશ્નો: નોંધ નથી'
                        : 'Q: not reported'}
                      {' · '}
                      {b.attendance.debatesParticipated !== null
                        ? `${b.attendance.debatesParticipated} D`
                        : lang === 'gu'
                        ? 'ચર્ચા: નોંધ નથી'
                        : 'D: not reported'}
                      {b.attendance.privateMemberBills !== null
                        ? ` · ${b.attendance.privateMemberBills} PMB`
                        : ''}
                    </p>
                  </div>
                ) : b.attendance.statusKind === 'ls_single_day' ? (
                  <div className="space-y-0.5">
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#0F766E]">
                      {b.attendance.singleDaySigned ? '1 / 1 day' : '0 / 1 day'}
                    </span>
                    <p className="text-[11px] text-[#64748B]">
                      {lang === 'gu' ? 'શિયાળુ સત્ર ૨૦૨૬ દિવસ ૧' : 'Winter 2026 Day 1 only'}
                    </p>
                  </div>
                ) : b.attendance.statusKind === 'exempt' ? (
                  <span className="text-xs text-[#64748B]">
                    {lang === 'gu' ? 'મુક્તિ (મંત્રી / હોદ્દો)' : 'Exempt (Minister / Office)'}
                  </span>
                ) : b.attendance.statusKind === 'post_cutoff' ? (
                  <span className="text-xs text-[#64748B]">
                    {lang === 'gu' ? 'માર્ચ ૨૦૨૫ પછીની પેટા-ચૂંટણી' : 'Post-Mar 2025 by-election'}
                  </span>
                ) : (
                  <a
                    href={b.attendance.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#475569] underline underline-offset-4 hover:text-[#0F172A]"
                  >
                    <span>{t.pendingPortalImport}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </td>
            </tr>

            {/* Fund Entitlement / Spent & Work Counts */}
            <tr>
              <td className="py-4 px-5 text-xs font-medium text-[#475569] align-top">
                {a.funds.scheme} ({t.spentLabel})
              </td>
              <td className="py-4 px-5 font-mono tabular-nums text-xs sm:text-sm text-[#334155] align-top">
                {a.funds.spentCr !== null && a.funds.totalAllocatedCr !== null ? (
                  <div className="space-y-0.5">
                    <span className="font-semibold text-[#0F172A]">
                      {formatCr(a.funds.spentCr, lang)} / {formatCr(a.funds.totalAllocatedCr, lang)}
                    </span>
                    <p className="text-[11px] text-[#64748B]">
                      {Math.round((a.funds.spentCr / a.funds.totalAllocatedCr) * 100)}%
                      {a.funds.worksCompleted != null
                        ? ` · ${a.funds.worksCompleted}${
                            a.funds.worksRecommended != null ? `/${a.funds.worksRecommended}` : ''
                          } works`
                        : ''}
                    </p>
                  </div>
                ) : a.funds.spentCr !== null ? (
                  formatCr(a.funds.spentCr, lang)
                ) : (
                  <div className="space-y-0.5">
                    <span>{`₹${a.funds.annualAllocationCr.toFixed(2)} Cr/yr`}</span>
                    {a.funds.totalAllocatedCr !== null && (
                      <p className="text-[11px] text-[#64748B]">
                        {lang === 'gu' ? 'ફાળવણી' : 'Alloc'}: {formatCr(a.funds.totalAllocatedCr, lang)}
                      </p>
                    )}
                  </div>
                )}
              </td>
              <td className="py-4 px-5 font-mono tabular-nums text-xs sm:text-sm text-[#334155] align-top">
                {b.funds.spentCr !== null && b.funds.totalAllocatedCr !== null ? (
                  <div className="space-y-0.5">
                    <span className="font-semibold text-[#0F172A]">
                      {formatCr(b.funds.spentCr, lang)} / {formatCr(b.funds.totalAllocatedCr, lang)}
                    </span>
                    <p className="text-[11px] text-[#64748B]">
                      {Math.round((b.funds.spentCr / b.funds.totalAllocatedCr) * 100)}%
                      {b.funds.worksCompleted != null
                        ? ` · ${b.funds.worksCompleted}${
                            b.funds.worksRecommended != null ? `/${b.funds.worksRecommended}` : ''
                          } works`
                        : ''}
                    </p>
                  </div>
                ) : b.funds.spentCr !== null ? (
                  formatCr(b.funds.spentCr, lang)
                ) : (
                  <div className="space-y-0.5">
                    <span>{`₹${b.funds.annualAllocationCr.toFixed(2)} Cr/yr`}</span>
                    {b.funds.totalAllocatedCr !== null && (
                      <p className="text-[11px] text-[#64748B]">
                        {lang === 'gu' ? 'ફાળવણી' : 'Alloc'}: {formatCr(b.funds.totalAllocatedCr, lang)}
                      </p>
                    )}
                  </div>
                )}
              </td>
            </tr>

            {/* Source Citations */}
            <tr>
              <td className="py-3.5 px-5 text-xs font-medium text-[#64748B]">
                {t.sourceLabel}
              </td>
              <td className="py-3.5 px-5 text-xs">
                <a
                  href={a.affidavit.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#475569] underline underline-offset-4 hover:text-[#0F172A] inline-flex items-center gap-1"
                >
                  <span>{a.affidavit.sourceName}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </td>
              <td className="py-3.5 px-5 text-xs">
                <a
                  href={b.affidavit.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#475569] underline underline-offset-4 hover:text-[#0F172A] inline-flex items-center gap-1"
                >
                  <span>{b.affidavit.sourceName}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function CompareView({
  t,
  lang,
  constituencies,
  seatAId,
  seatBId,
  onChangeSeatA,
  onChangeSeatB,
  onOpenSeat,
}: CompareViewProps) {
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

  const seatA = constituencies.find((c) => c.id === seatAId) ?? constituencies[0];
  const seatB =
    constituencies.find((c) => c.id === seatBId) ??
    constituencies[Math.min(1, constituencies.length - 1)];

  if (!seatA || !seatB) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
      <div className="max-w-3xl">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F172A]">
          {t.compareHeading}
        </h1>
        <p className="text-sm sm:text-base text-[#334155] leading-relaxed mt-3">
          {t.compareDescription}
        </p>
      </div>

      {/* District-Grouped Seat Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-white border border-[#E2DDD3] rounded-md p-5">
        <div>
          <label
            htmlFor="compare-seat-a"
            className="block text-xs font-medium text-[#64748B] mb-2"
          >
            {t.seatALabel}
          </label>
          <select
            id="compare-seat-a"
            value={seatA.id}
            onChange={(e) => onChangeSeatA(e.target.value)}
            className="w-full px-3 py-2.5 text-sm bg-[#FBF9F5] border border-[#C9C1B2] rounded-md text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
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
          <button
            type="button"
            onClick={() => onOpenSeat(seatA.id)}
            className="mt-2 text-xs text-[#C26D1F] underline underline-offset-4 hover:text-[#9A5314]"
          >
            {t.searchButton}: {lang === 'gu' ? seatA.nameGu : seatA.nameEn}
          </button>
        </div>

        <div>
          <label
            htmlFor="compare-seat-b"
            className="block text-xs font-medium text-[#64748B] mb-2"
          >
            {t.seatBLabel}
          </label>
          <select
            id="compare-seat-b"
            value={seatB.id}
            onChange={(e) => onChangeSeatB(e.target.value)}
            className="w-full px-3 py-2.5 text-sm bg-[#FBF9F5] border border-[#C9C1B2] rounded-md text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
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
          <button
            type="button"
            onClick={() => onOpenSeat(seatB.id)}
            className="mt-2 text-xs text-[#0F766E] underline underline-offset-4 hover:text-[#0B5A54]"
          >
            {t.searchButton}: {lang === 'gu' ? seatB.nameGu : seatB.nameEn}
          </button>
        </div>
      </div>

      {/* MLA Comparison Table */}
      <ComparisonSection
        title={t.compareSectionMla}
        accentClass="bg-[#C26D1F]"
        a={seatA.mla}
        b={seatB.mla}
        t={t}
        lang={lang}
      />

      {/* MP Comparison Table */}
      <ComparisonSection
        title={t.compareSectionMp}
        accentClass="bg-[#0F766E]"
        a={seatA.mp}
        b={seatB.mp}
        t={t}
        lang={lang}
      />

      <p className="text-xs text-[#64748B] leading-relaxed">{t.neutralityNote}</p>
    </div>
  );
}
