/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import {
  PRS_GUJARAT_RAJYA_SABHA_CURRENT,
  PRS_GUJARAT_RAJYA_SABHA_RECENT_FORMER,
  PRS_RS_DATA_PERIOD,
  PRS_RS_DATA_PERIOD_GU,
  PRS_RS_GUJARAT_AVG_ATTENDANCE,
  PRS_RS_NATIONAL_AVG_ATTENDANCE,
  type PrsRajyaSabhaMpRecord,
} from '../data/gujaratRajyaSabhaPrs';
import { RS_2026_META_BY_NAME } from '../data/gujaratResearchBundle';
import { RS_MPLADS_VERIFIED } from '../data/gujaratDevelopmentData';
import type { Language } from '../types';

interface RajyaSabhaSectionProps {
  lang: Language;
}

const PRS_MP_URL = 'https://prsindia.org/mptrack';
const DIGITAL_SANSAD_RS_URL = 'https://sansad.in/rs';

function formatCount(val: number | null, lang: Language, reasonEn: string, reasonGu: string): string {
  if (val !== null) return String(val);
  return lang === 'gu' ? reasonGu : reasonEn;
}

function RajyaSabhaMpCard({
  mp,
  lang,
}: {
  mp: PrsRajyaSabhaMpRecord;
  lang: Language;
}) {
  const [expanded, setExpanded] = useState(false);

  const isRecentJune2026 = mp.termStart === '22-06-2026';
  const missingPmbReasonEn = isRecentJune2026
    ? 'New term (Jun 2026) — PMBs not yet reported'
    : mp.isMinister
    ? 'Exempt (Minister)'
    : 'Not yet published';
  const missingPmbReasonGu = isRecentJune2026
    ? 'નવી મુદત (જૂન ૨૦૨૬) — હજુ નોંધ નથી'
    : mp.isMinister
    ? 'મુક્તિ (મંત્રી)'
    : 'હજુ પ્રકાશિત નથી';

  return (
    <article className="bg-white border border-[#E2DDD3] rounded-md p-5 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] text-[#64748B] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
              <span className="font-semibold text-[#0F172A]">{mp.party}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {mp.termStart} – {mp.termEnd === 'In Office' ? (lang === 'gu' ? 'ચાલુ' : 'In Office') : mp.termEnd}
              </span>
              {mp.isMinister && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#0F766E] font-medium">
                    {lang === 'gu' ? 'મંત્રી' : 'Minister'}
                  </span>
                </>
              )}
            </p>
            <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#0F172A] mt-1">
              {mp.name}
            </h3>
          </div>
          <span className="font-mono tabular-nums text-xs text-[#64748B] shrink-0">
            {mp.term}
          </span>
        </div>

        {/* Attendance Bar vs Gujarat RS Avg (86.4%) and National RS Avg (80.3%) */}
        {mp.attendancePercent !== null ? (
          <div>
            <div className="flex items-baseline justify-between text-xs mb-1.5">
              <span className="text-[#334155] font-medium">
                {lang === 'gu' ? 'સત્ર હાજરી' : 'Session attendance'}
              </span>
              <span className="font-mono tabular-nums text-sm font-semibold text-[#0F172A]">
                {mp.attendancePercent.toFixed(1)}%
              </span>
            </div>
            <div className="relative h-2.5 rounded-sm overflow-hidden bg-[#E6F4F2]">
              <div
                className="h-full rounded-sm bg-[#0F766E]"
                style={{ width: `${Math.min(100, mp.attendancePercent)}%` }}
              />
              <div
                title={`${lang === 'gu' ? 'રાષ્ટ્રીય RS સરેરાશ' : 'National RS avg'}: ${PRS_RS_NATIONAL_AVG_ATTENDANCE}%`}
                className="absolute top-0 bottom-0 w-0.5 bg-[#64748B]"
                style={{ left: `${PRS_RS_NATIONAL_AVG_ATTENDANCE}%` }}
              />
              <div
                title={`${lang === 'gu' ? 'ગુજરાત RS સરેરાશ' : 'Gujarat RS avg'}: ${PRS_RS_GUJARAT_AVG_ATTENDANCE}%`}
                className="absolute top-0 bottom-0 w-0.5 bg-[#0F172A]"
                style={{ left: `${PRS_RS_GUJARAT_AVG_ATTENDANCE}%` }}
              />
            </div>
            <p className="text-[11px] text-[#64748B] mt-1 font-mono tabular-nums">
              {lang === 'gu' ? 'ગુજરાત સરેરાશ' : 'GJ avg'}: {PRS_RS_GUJARAT_AVG_ATTENDANCE}% ·{' '}
              {lang === 'gu' ? 'રાષ્ટ્રીય સરેરાશ' : 'National'}: {PRS_RS_NATIONAL_AVG_ATTENDANCE}%
            </p>
          </div>
        ) : (
          <div className="bg-[#FBF9F5] border border-[#EAE5DA] rounded-sm p-3 text-xs text-[#475569] leading-relaxed">
            <strong className="text-[#0F172A] font-medium block mb-0.5">
              {mp.isMinister
                ? lang === 'gu'
                  ? 'PRS દ્વારા હાજરી જાહેર નથી (કેન્દ્રીય મંત્રી)'
                  : 'Attendance not reported by PRS (Union Minister)'
                : lang === 'gu'
                ? 'હાજરી ઉપલબ્ધ નથી'
                : 'Attendance unavailable'}
            </strong>
            <span>{lang === 'gu' ? mp.noteGu : mp.noteEn}</span>
          </div>
        )}

        {/* Questions / Debates / PMBs */}
        <dl className="grid grid-cols-3 gap-3 pt-2.5 border-t border-[#F2EEE6]">
          <div>
            <dt className="text-[11px] text-[#64748B]">
              {lang === 'gu' ? 'પ્રશ્નો' : 'Questions'}
            </dt>
            <dd className="font-mono tabular-nums text-sm sm:text-base font-semibold text-[#0F172A] mt-0.5">
              {formatCount(mp.questionsAsked, lang, 'Exempt', 'મુક્તિ')}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-[#64748B]">
              {lang === 'gu' ? 'ચર્ચાઓ' : 'Debates'}
            </dt>
            <dd className="font-mono tabular-nums text-sm sm:text-base font-semibold text-[#0F172A] mt-0.5">
              {formatCount(mp.debates, lang, 'Exempt', 'મુક્તિ')}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-[#64748B]">
              {lang === 'gu' ? 'ખાનગી બિલ' : 'Private bills'}
            </dt>
            <dd
              className={`font-mono tabular-nums mt-0.5 ${
                mp.privateMemberBills !== null
                  ? 'text-sm sm:text-base font-semibold text-[#0F172A]'
                  : 'text-[11px] text-[#64748B] font-sans leading-snug'
              }`}
            >
              {formatCount(mp.privateMemberBills, lang, missingPmbReasonEn, missingPmbReasonGu)}
            </dd>
          </div>
        </dl>

        {/* MPLADS Fund Summary (verified eSAKSHI mirrors) */}
        {(() => {
          const mplads = RS_MPLADS_VERIFIED[mp.name.toLowerCase()];
          if (!mplads) return null;
          const pct =
            mplads.allocatedCr != null && mplads.allocatedCr > 0 && mplads.spentCr != null
              ? Math.min(100, Math.round((mplads.spentCr / mplads.allocatedCr) * 100))
              : null;
          return (
            <div className="pt-2.5 border-t border-[#F2EEE6] space-y-2">
              <div className="flex items-baseline justify-between gap-2 text-[11px]">
                <span className="font-medium text-[#334155]">
                  MPLADS ({lang === 'gu' ? 'વાર્ષિક ₹5 કરોડ' : '₹5 Cr/yr'})
                </span>
                <span className="text-[#64748B] font-mono tabular-nums">{mplads.syncedAt}</span>
              </div>
              {mplads.allocatedCr != null || mplads.spentCr != null ? (
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-[#64748B] block">
                      {lang === 'gu' ? 'ફાળવણી' : 'Allocated'}
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-[#0F172A]">
                      {mplads.allocatedCr != null ? `₹${mplads.allocatedCr.toFixed(2)} Cr` : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#64748B] block">
                      {lang === 'gu' ? 'ખર્ચ' : 'Spent'}
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-[#0F766E]">
                      {mplads.spentCr != null ? `₹${mplads.spentCr.toFixed(2)} Cr` : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#64748B] block">
                      {lang === 'gu' ? 'પૂર્ણ કામો' : 'Completed'}
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-[#0F172A]">
                      {mplads.worksCompleted != null
                        ? mplads.worksRecommended != null
                          ? `${mplads.worksCompleted} / ${mplads.worksRecommended}`
                          : String(mplads.worksCompleted)
                        : '—'}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-[#475569] leading-relaxed">
                  {lang === 'gu' ? mplads.noteGu : mplads.noteEn}
                </p>
              )}
              {pct !== null && (
                <div className="h-1.5 rounded-sm bg-[#E6F4F2] overflow-hidden">
                  <div className="h-full bg-[#0F766E]" style={{ width: `${pct}%` }} />
                </div>
              )}
              {mplads.projects && mplads.projects.length > 0 && (
                <ul className="space-y-1 pt-1 text-[11px] text-[#334155]">
                  {mplads.projects.map((p) => (
                    <li key={p.id} className="leading-snug">
                      • {p.title}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })()}
      </div>

      {/* Expandable PRS Context & Education Details */}
      <div className="pt-2.5 border-t border-[#EAE5DA]">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="w-full flex items-center justify-between text-xs text-[#475569] hover:text-[#0F172A] transition-colors"
        >
          <span>
            {expanded
              ? lang === 'gu'
                ? 'વિગતો છુપાવો'
                : 'Hide details'
              : lang === 'gu'
              ? 'શિક્ષણ અને PRS નોંધ જુઓ'
              : 'Education & PRS record note'}
          </span>
          {expanded ? (
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>

        {expanded && (
          <div className="mt-3 bg-[#FBF9F5] border border-[#EAE5DA] rounded-sm p-3 text-xs text-[#334155] space-y-2">
            <p>
              <strong className="text-[#0F172A] font-medium">
                {lang === 'gu' ? 'શિક્ષણ: ' : 'Education: '}
              </strong>
              {mp.educationDetails || mp.education || (lang === 'gu' ? 'PRS CSVમાં ઉપલબ્ધ નથી' : 'Not listed in PRS CSV')}
            </p>
            {mp.age && (
              <p>
                <strong className="text-[#0F172A] font-medium">
                  {lang === 'gu' ? 'ઉંમર (PRS રેકોર્ડ): ' : 'Age (PRS record): '}
                </strong>
                <span className="font-mono tabular-nums">{mp.age}</span>
              </p>
            )}
            <p className="text-[#475569] leading-relaxed">
              {lang === 'gu' ? mp.noteGu : mp.noteEn}
            </p>
            {(() => {
              const meta = Object.values(RS_2026_META_BY_NAME).find(
                (m) => m.prsName.toLowerCase() === mp.name.toLowerCase()
              );
              if (!meta?.prsUrl) return null;
              return (
                <a
                  href={meta.prsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F766E] hover:underline pt-1"
                >
                  {lang === 'gu' ? 'PRS India પ્રોફાઇલ જુઓ' : 'View PRS India MP profile'}
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              );
            })()}
          </div>
        )}
      </div>
    </article>
  );
}

export function RajyaSabhaSection({ lang }: RajyaSabhaSectionProps) {
  const [tab, setTab] = useState<'current' | 'former'>('current');
  const activeList =
    tab === 'current'
      ? PRS_GUJARAT_RAJYA_SABHA_CURRENT
      : PRS_GUJARAT_RAJYA_SABHA_RECENT_FORMER;

  return (
    <section
      id="rajya-sabha"
      className="border-t border-[#E2DDD3] bg-[#F2EEE6]/40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-medium text-[#0F766E]">
              {lang === 'gu'
                ? 'રાજ્યસભા · ગુજરાતની ૧૧ બેઠકો · PRS MP Track'
                : 'Rajya Sabha · 11 Gujarat Seats · PRS MP Track'}
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0F172A]">
              {lang === 'gu'
                ? 'ગુજરાતના રાજ્યસભા સાંસદો'
                : 'Gujarat Rajya Sabha MPs'}
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              {lang === 'gu'
                ? '૧૧ જૂન ૨૦૨૬ના રોજ યોજાયેલી બિનહરીફ ચૂંટણીમાં ૪ નવા BJP સાંસદો (રાજેશ શુક્લા, મુકેશભાઈ રાઠવા, માનસિંહ પરમાર, જીતેન્દ્ર કણઝારિયા) ચૂંટાયા બાદ ગુજરાતની તમામ ૧૧ ચાલુ રાજ્યસભા બેઠકો BJP પાસે છે. આ આંકડા અપલોડ કરેલી PRS રાજ્યસભા CSV માંથી લેવામાં આવ્યા છે.'
                : 'Following the June 11, 2026 unopposed biennial election (Shukla, Rathwa, Parmar, and Kanzariya succeeding retirees from June 21, 2026), all 11 sitting Gujarat Rajya Sabha seats are held by the BJP. Figures come directly from the uploaded PRS Rajya Sabha CSV.'}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#EAE5DA] rounded-md self-start lg:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setTab('current')}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                tab === 'current'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {lang === 'gu'
                ? `ચાલુ સાંસદો (${PRS_GUJARAT_RAJYA_SABHA_CURRENT.length})`
                : `Current MPs (${PRS_GUJARAT_RAJYA_SABHA_CURRENT.length})`}
            </button>
            <button
              type="button"
              onClick={() => setTab('former')}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                tab === 'former'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {lang === 'gu'
                ? `પૂર્વ સાંસદો 2019–26 (${PRS_GUJARAT_RAJYA_SABHA_RECENT_FORMER.length})`
                : `Former 2019–26 (${PRS_GUJARAT_RAJYA_SABHA_RECENT_FORMER.length})`}
            </button>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeList.map((mp) => (
            <RajyaSabhaMpCard key={`${mp.id}-${mp.termStart}`} mp={mp} lang={lang} />
          ))}
        </div>

        {/* Freshness & Source Footnote */}
        <div className="pt-4 border-t border-[#E2DDD3] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#64748B]">
          <p className="leading-relaxed">
            {lang === 'gu'
              ? `તાજેતરનો પ્રકાશિત PRS રાજ્યસભા ડેટા સમયગાળો: ${PRS_RS_DATA_PERIOD_GU}. ત્યારબાદના સત્રો હજુ પ્રકાશિત થવાના બાકી છે. ગુજરાત સરેરાશ હાજરી: ${PRS_RS_GUJARAT_AVG_ATTENDANCE}% · રાષ્ટ્રીય સરેરાશ: ${PRS_RS_NATIONAL_AVG_ATTENDANCE}%.`
              : `Latest published PRS Rajya Sabha dataset covers ${PRS_RS_DATA_PERIOD}; subsequent sitting records are yet to be published. Gujarat average attendance: ${PRS_RS_GUJARAT_AVG_ATTENDANCE}% · National average: ${PRS_RS_NATIONAL_AVG_ATTENDANCE}%.`}
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <a
              href={PRS_MP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0F172A] underline underline-offset-4 inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>PRS MP Track</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <a
              href={DIGITAL_SANSAD_RS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0F172A] underline underline-offset-4 inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Digital Sansad (RS)</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
