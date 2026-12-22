/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExternalLink } from 'lucide-react';
import { GUJARAT_ROLE_GUIDE } from '../data/gujaratConstituencies';
import type { TranslationDictionary } from '../lib/i18n';
import type { Language } from '../types';

interface RoleGuideViewProps {
  t: TranslationDictionary;
  lang: Language;
  onNavigateLookup: () => void;
  onNavigateRti: () => void;
}

const EVERYDAY_EXAMPLES = [
  {
    issueEn: 'Potholes, streetlights & ward drainage',
    issueGu: 'રસ્તાના ખાડા, સ્ટ્રીટ લાઇટ અને વોર્ડની ગટર',
    responsibleEn: 'Municipal Corporator / Sarpanch',
    responsibleGu: 'મ્યુનિસિપલ કોર્પોરેટર / સરપંચ',
    tier: 'local' as const,
    portalEn: 'AMC / SMC / VMC / RMC / SWAGAT',
    portalUrl: 'https://swagat.gujarat.gov.in/',
  },
  {
    issueEn: 'Door-to-door garbage & drinking water supply',
    issueGu: 'કચરાનું એકત્રીકરણ અને પીવાના પાણીનો પુરવઠો',
    responsibleEn: 'Municipal Corporation / Gram Panchayat',
    responsibleGu: 'મહાનગરપાલિકા / ગ્રામ પંચાયત',
    tier: 'local' as const,
    portalEn: 'SWAGAT Gujarat',
    portalUrl: 'https://swagat.gujarat.gov.in/',
  },
  {
    issueEn: 'Policing, law & order, state hospitals',
    issueGu: 'પોલીસ, કાયદો-વ્યવસ્થા અને સરકારી હોસ્પિટલો',
    responsibleEn: 'State MLA & Gujarat Government',
    responsibleGu: 'રાજ્ય ધારાસભ્ય અને ગુજરાત સરકાર',
    tier: 'mla' as const,
    portalEn: 'Gujarat Vidhan Sabha',
    portalUrl: 'https://gujaratassembly.gov.in/',
  },
  {
    issueEn: 'State highways, irrigation canals & electricity',
    issueGu: 'રાજ્ય ધોરીમાર્ગો, સિંચાઈ નહેરો અને વીજળી',
    responsibleEn: 'State MLA & State Ministries',
    responsibleGu: 'રાજ્ય ધારાસભ્ય અને રાજ્ય મંત્રાલયો',
    tier: 'mla' as const,
    portalEn: 'RTI Online Gujarat',
    portalUrl: 'https://rtionline.gujarat.gov.in/',
  },
  {
    issueEn: 'Railways, national highways & airports',
    issueGu: 'રેલવે, રાષ્ટ્રીય ધોરીમાર્ગો અને એરપોર્ટ',
    responsibleEn: 'Lok Sabha MP & Union Ministries',
    responsibleGu: 'લોકસભા સાંસદ અને કેન્દ્રીય મંત્રાલયો',
    tier: 'mp' as const,
    portalEn: 'CPGRAMS',
    portalUrl: 'https://pgportal.gov.in/',
  },
  {
    issueEn: 'Passports, GST policy, banking & defense',
    issueGu: 'પાસપોર્ટ, GST નીતિ, બેંકિંગ અને સંરક્ષણ',
    responsibleEn: 'Lok Sabha MP & Parliament of India',
    responsibleGu: 'લોકસભા સાંસદ અને ભારતીય સંસદ',
    tier: 'mp' as const,
    portalEn: 'Digital Sansad',
    portalUrl: 'https://sansad.in/ls',
  },
];

export function RoleGuideView({
  t,
  lang,
  onNavigateLookup,
  onNavigateRti,
}: RoleGuideViewProps) {
  const accentForTier = (tier: string) => {
    if (tier === 'mla') return 'text-[#C26D1F]';
    if (tier === 'mp') return 'text-[#0F766E]';
    return 'text-[#334155]';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-12">
      <div className="max-w-3xl pb-6 border-b border-[#E2DDD3]">
        <p className="text-xs font-medium text-[#C26D1F] tracking-wide mb-2">
          {lang === 'gu' ? 'ગુજરાત ત્રિ-સ્તરીય શાસન' : 'Three-Tier Governance in Gujarat'}
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F172A]">
          {t.rolesHeading}
        </h1>
        <p className="text-sm sm:text-base text-[#334155] leading-relaxed mt-3">
          {t.rolesDescription}
        </p>
      </div>

      {/* 3-Column Tier Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {GUJARAT_ROLE_GUIDE.map((item, idx) => (
          <article
            key={item.tier}
            className="bg-white border border-[#E2DDD3] rounded-md p-6 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div className="border-b border-[#F2EEE6] pb-4">
                <p className={`text-xs font-mono tabular-nums font-medium mb-1.5 ${accentForTier(item.tier)}`}>
                  0{idx + 1} · {lang === 'gu' ? item.bodyGu : item.bodyEn}
                </p>
                <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
                  {lang === 'gu' ? item.titleGu : item.titleEn}
                </h2>
              </div>

              <dl className="space-y-2.5 text-xs sm:text-sm">
                <div>
                  <dt className="text-[#64748B] text-xs">{t.rolesTermLabel}</dt>
                  <dd className="text-[#0F172A] font-medium mt-0.5">
                    {lang === 'gu' ? item.termGu : item.termEn}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#64748B] text-xs">{t.rolesFundLabel}</dt>
                  <dd className="text-[#0F172A] font-medium mt-0.5">
                    {lang === 'gu' ? item.fundGu : item.fundEn}
                  </dd>
                </div>
              </dl>

              <div className="pt-3 border-t border-[#F2EEE6]">
                <h3 className="text-xs font-semibold text-[#0F172A] mb-2.5">
                  {t.rolesDutiesLabel}
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-[#334155] leading-relaxed">
                  {(lang === 'gu' ? item.dutiesGu : item.dutiesEn).map((duty) => (
                    <li key={duty} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-[#94A3B8] select-none">—</span>
                      <span>{duty}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E2DDD3] flex items-center justify-between gap-2 text-xs">
              <span className="text-[#64748B]">{t.rolesPortalLabel}</span>
              <a
                href={item.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#0F172A] underline decoration-[#D4CEC2] underline-offset-4 hover:text-[#C26D1F] inline-flex items-center gap-1"
              >
                <span>{item.portalLabel}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
      </div>

      {/* Everyday Issue Lookup Table */}
      <section className="bg-white border border-[#E2DDD3] rounded-md overflow-hidden">
        <div className="px-6 py-4 bg-[#F2EEE6]/55 border-b border-[#E2DDD3]">
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#0F172A]">
            {t.rolesQuickExamplesTitle}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-[#E2DDD3] text-xs text-[#64748B]">
                <th className="py-3 px-6 font-medium w-[42%]">
                  {lang === 'gu' ? 'સ્થાનિક સમસ્યા' : 'Local Issue'}
                </th>
                <th className="py-3 px-6 font-medium w-[34%]">
                  {lang === 'gu' ? 'જવાબદાર કચેરી / પ્રતિનિધિ' : 'Responsible Tier'}
                </th>
                <th className="py-3 px-6 font-medium w-[24%]">
                  {t.rolesPortalLabel}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE5DA] text-xs sm:text-sm">
              {EVERYDAY_EXAMPLES.map((row) => (
                <tr key={row.issueEn} className="hover:bg-[#FBF9F5] transition-colors">
                  <td className="py-3.5 px-6 font-medium text-[#0F172A]">
                    {lang === 'gu' ? row.issueGu : row.issueEn}
                  </td>
                  <td className={`py-3.5 px-6 font-medium ${accentForTier(row.tier)}`}>
                    {lang === 'gu' ? row.responsibleGu : row.responsibleEn}
                  </td>
                  <td className="py-3.5 px-6">
                    <a
                      href={row.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#334155] underline decoration-[#D4CEC2] underline-offset-4 hover:text-[#0F172A] inline-flex items-center gap-1"
                    >
                      <span>{row.portalEn}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Quiet navigation links back */}
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <button
          type="button"
          onClick={onNavigateLookup}
          className="px-5 py-2.5 text-sm font-medium text-white bg-[#0F172A] rounded-md hover:bg-[#1E293B] transition-colors"
        >
          {t.backToSearch}
        </button>
        <button
          type="button"
          onClick={onNavigateRti}
          className="px-4 py-2.5 text-sm font-medium text-[#0F172A] bg-white border border-[#D4CEC2] rounded-md hover:bg-[#F2EEE6] transition-colors"
        >
          {t.submitRtiAction}
        </button>
      </div>
    </div>
  );
}
