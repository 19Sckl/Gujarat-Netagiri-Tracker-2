/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type {
  CivicContactLink,
  CriminalCaseRecord,
  ElectionResultRecord,
  RepresentativeProfile,
  TermHistoryItem,
} from '../types';
import {
  LS_2024_RESEARCH_BY_SEAT,
  LS_CRIMINAL_CASES_BY_SEAT,
  PRS_LS_DATA_PERIOD_END,
} from './gujaratResearchBundle';
import {
  GUJARAT_MPLADS_STATE_SUMMARY,
  LS_MPLADS_VERIFIED,
} from './gujaratDevelopmentData';

const PRS_MP_URL = 'https://prsindia.org/mptrack';
const ECI_AFFIDAVIT_URL = 'https://affidavit.eci.gov.in/';
const ECI_RESULTS_URL = 'https://results.eci.gov.in/';
const ECOURTS_URL = 'https://services.ecourts.gov.in/';
const MPLADS_PORTAL_URL = 'https://mplads.gov.in/';
const MYNETA_LS19 = 'https://www.myneta.info/LokSabha2019/';
const GUJARAT_LS_TURNOUT_2024 = 60.13;

// Verified 18th Lok Sabha Digital Sansad single-day attendance register snapshot
// (Winter Session 2026 opening day, Dec 21, 2026; 22 MPs signed 1/1 day, 4 Union Ministers NR/exempt).
const LS_WINTER2026_DAY1: Record<string, { divisionNo: number; signed: boolean; isMinister: boolean }> = {
  Kachchh: { divisionNo: 37, signed: true, isMinister: false },
  Banaskantha: { divisionNo: 476, signed: true, isMinister: false },
  Patan: { divisionNo: 94, signed: true, isMinister: false },
  Mahesana: { divisionNo: 116, signed: true, isMinister: false },
  Sabarkantha: { divisionNo: 112, signed: true, isMinister: false },
  Gandhinagar: { divisionNo: 3, signed: false, isMinister: true },
  'Ahmedabad East': { divisionNo: 95, signed: true, isMinister: false },
  'Ahmedabad West': { divisionNo: 57, signed: true, isMinister: false },
  Surendranagar: { divisionNo: 54, signed: true, isMinister: false },
  Rajkot: { divisionNo: 77, signed: true, isMinister: false },
  Porbandar: { divisionNo: 14, signed: false, isMinister: true },
  Jamnagar: { divisionNo: 35, signed: true, isMinister: false },
  Junagadh: { divisionNo: 36, signed: true, isMinister: false },
  Amreli: { divisionNo: 53, signed: true, isMinister: false },
  Bhavnagar: { divisionNo: 134, signed: false, isMinister: true },
  Anand: { divisionNo: 96, signed: true, isMinister: false },
  Kheda: { divisionNo: 147, signed: true, isMinister: false },
  Panchmahal: { divisionNo: 117, signed: true, isMinister: false },
  Dahod: { divisionNo: 148, signed: true, isMinister: false },
  Vadodara: { divisionNo: 183, signed: true, isMinister: false },
  'Chhota Udaipur': { divisionNo: 114, signed: true, isMinister: false },
  Bharuch: { divisionNo: 73, signed: true, isMinister: false },
  Bardoli: { divisionNo: 149, signed: true, isMinister: false },
  Surat: { divisionNo: 115, signed: true, isMinister: false },
  Navsari: { divisionNo: 16, signed: false, isMinister: true },
  Valsad: { divisionNo: 56, signed: true, isMinister: false },
};

// Verified MyNeta / ADR 2024 Lok Sabha affidavit details + ECI 2024 final turnout
// (FY 2022–23 Self ITR income in ₹ lakhs; Surat turnout is 0 because uncontested).
const LS_MYNETA_2024_VERIFIED: Record<
  string,
  {
    professionEn: string;
    professionGu: string;
    annualIncomeLakhs: number | null;
    turnoutPercent: number;
  }
> = {
  Kachchh: {
    professionEn: 'Agriculture & Business',
    professionGu: 'ખેતી અને વ્યવસાય',
    annualIncomeLakhs: 20.76,
    turnoutPercent: 58.71,
  },
  Banaskantha: {
    professionEn: 'Agriculture, Housewife & Social Activist',
    professionGu: 'ખેતી, ગૃહિણી અને સામાજિક કાર્યકર',
    annualIncomeLakhs: 14.95,
    turnoutPercent: 65.03,
  },
  Patan: {
    professionEn: 'Agriculture, MP Salary & Business',
    professionGu: 'ખેતી, સાંસદ પગાર અને વ્યવસાય',
    annualIncomeLakhs: 9.77,
    turnoutPercent: 62.45,
  },
  Mahesana: {
    professionEn: 'Retired (Non-Govt) & Agriculture',
    professionGu: 'નિવૃત્ત (ખાનગી ક્ષેત્ર) અને ખેતી',
    annualIncomeLakhs: 4.71,
    turnoutPercent: 59.86,
  },
  Sabarkantha: {
    professionEn: 'Housewife, Agriculture & Retired Teacher',
    professionGu: 'ગૃહિણી, ખેતી અને નિવૃત્ત શિક્ષક',
    annualIncomeLakhs: 8.02,
    turnoutPercent: 63.56,
  },
  Gandhinagar: {
    professionEn: 'Social Worker & Agriculturist',
    professionGu: 'સામાજિક કાર્યકર અને ખેડૂત',
    annualIncomeLakhs: 75.09,
    turnoutPercent: 59.8,
  },
  'Ahmedabad East': {
    professionEn: 'Business',
    professionGu: 'વ્યવસાય',
    annualIncomeLakhs: 11.5,
    turnoutPercent: 54.72,
  },
  'Ahmedabad West': {
    professionEn: 'Advocate',
    professionGu: 'એડવોકેટ (વકીલ)',
    annualIncomeLakhs: 0.86,
    turnoutPercent: 55.45,
  },
  Surendranagar: {
    professionEn: 'Agriculture',
    professionGu: 'ખેતી',
    annualIncomeLakhs: 0,
    turnoutPercent: 55.09,
  },
  Rajkot: {
    professionEn: 'Agriculture & Social Work',
    professionGu: 'ખેતી અને સામાજિક કાર્ય',
    annualIncomeLakhs: 15.77,
    turnoutPercent: 59.69,
  },
  Porbandar: {
    professionEn: 'Political & Social Service',
    professionGu: 'રાજકીય અને સામાજિક સેવા',
    annualIncomeLakhs: 18.08,
    turnoutPercent: 51.83,
  },
  Jamnagar: {
    professionEn: 'Business & Agriculture',
    professionGu: 'વ્યવસાય અને ખેતી',
    annualIncomeLakhs: 80.13,
    turnoutPercent: 57.67,
  },
  Junagadh: {
    professionEn: 'Business (Proprietor) & Agriculture',
    professionGu: 'વ્યવસાય (માલિક) અને ખેતી',
    annualIncomeLakhs: 18.95,
    turnoutPercent: 58.91,
  },
  Amreli: {
    professionEn: 'Agriculture',
    professionGu: 'ખેતી',
    annualIncomeLakhs: 4.63,
    turnoutPercent: 50.29,
  },
  Bhavnagar: {
    professionEn: 'Teacher / Coaching',
    professionGu: 'શિક્ષક / કોચિંગ',
    annualIncomeLakhs: 4.99,
    turnoutPercent: 53.92,
  },
  Anand: {
    professionEn: 'Business Director (Pvt. Ltd.) & Social Activist',
    professionGu: 'કંપની ડિરેક્ટર (વ્યવસાય) અને સામાજિક કાર્યકર',
    annualIncomeLakhs: 5.66,
    turnoutPercent: 65.04,
  },
  Kheda: {
    professionEn: 'Agriculture',
    professionGu: 'ખેતી',
    annualIncomeLakhs: 9.68,
    turnoutPercent: 58.12,
  },
  Panchmahal: {
    professionEn: 'Social Worker & Agriculture',
    professionGu: 'સામાજિક કાર્યકર અને ખેતી',
    annualIncomeLakhs: 0,
    turnoutPercent: 58.85,
  },
  Dahod: {
    professionEn: 'Social Activist, Agriculture & Animal Husbandry',
    professionGu: 'સામાજિક કાર્યકર, ખેતી અને પશુપાલન',
    annualIncomeLakhs: 12.0,
    turnoutPercent: 59.31,
  },
  Vadodara: {
    professionEn: 'Social Worker',
    professionGu: 'સામાજિક કાર્યકર',
    annualIncomeLakhs: 8.66,
    turnoutPercent: 61.59,
  },
  'Chhota Udaipur': {
    professionEn: 'Social Activist, Agriculture & Business',
    professionGu: 'સામાજિક કાર્યકર, ખેતી અને વ્યવસાય',
    annualIncomeLakhs: 4.8,
    turnoutPercent: 69.65,
  },
  Bharuch: {
    professionEn: 'Social Activist',
    professionGu: 'સામાજિક કાર્યકર',
    annualIncomeLakhs: 12.35,
    turnoutPercent: 69.6,
  },
  Bardoli: {
    professionEn: 'Agriculture & Interest Income',
    professionGu: 'ખેતી અને વ્યાજ આવક',
    annualIncomeLakhs: 10.76,
    turnoutPercent: 65.58,
  },
  Surat: {
    professionEn: 'Textile Industry / Business',
    professionGu: 'ટેક્સટાઇલ ઉદ્યોગ / વ્યવસાય',
    annualIncomeLakhs: 14.23,
    turnoutPercent: 0,
  },
  Navsari: {
    professionEn: 'Business, Agriculture & MP',
    professionGu: 'વ્યવસાય, ખેતી અને સાંસદ',
    annualIncomeLakhs: 53.03,
    turnoutPercent: 59.66,
  },
  Valsad: {
    professionEn: 'Consultancy',
    professionGu: 'કન્સલ્ટન્સી',
    annualIncomeLakhs: 32.36,
    turnoutPercent: 72.71,
  },
};

function buildMyNetaSearchUrl(name: string): string {
  const cleanName = name.replace(/\([^)]*\)/g, '').replace(/^Dr\.\s*/i, '').trim();
  return `https://www.myneta.info/search_myneta.php?q=${encodeURIComponent(cleanName)}`;
}

function buildLokSabhaWikiUrl(seatKey: string): string {
  const slug = seatKey.replace(/\s+/g, '_');
  return `https://en.wikipedia.org/wiki/${encodeURIComponent(slug)}_Lok_Sabha_constituency`;
}

function buildMpLinks(seatKey: string, mpName: string): CivicContactLink[] {
  const research = LS_2024_RESEARCH_BY_SEAT[seatKey];
  const links: CivicContactLink[] = [
    {
      labelEn: `Wikipedia: ${seatKey} Lok Sabha`,
      labelGu: `વિકિપીડિયા: ${seatKey} લોકસભા`,
      url: buildLokSabhaWikiUrl(seatKey),
      category: 'Records',
    },
    {
      labelEn: `MyNeta Affidavit: ${mpName}`,
      labelGu: `MyNeta સોગંદનામું: ${mpName}`,
      url: research?.myNetaUrl ?? buildMyNetaSearchUrl(mpName),
      category: 'Records',
    },
  ];
  if (research?.prsUrl) {
    links.push({
      labelEn: 'PRS India MP Track (18th LS)',
      labelGu: 'PRS India MP ટ્રેક (૧૮મી લોકસભા)',
      url: research.prsUrl,
      category: 'Legislature',
    });
  }
  if (research?.expenseSourceUrl) {
    links.push({
      labelEn: 'MyNeta Election Expense Filing',
      labelGu: 'MyNeta ચૂંટણી ખર્ચ વિગત',
      url: research.expenseSourceUrl,
      category: 'Records',
    });
  }
  links.push(
    {
      labelEn: 'CPGRAMS (Union Grievance Portal)',
      labelGu: 'CPGRAMS (કેન્દ્ર સરકાર ફરિયાદ પોર્ટલ)',
      url: 'https://pgportal.gov.in/',
      category: 'Grievance',
    },
    {
      labelEn: 'Digital Sansad (Lok Sabha)',
      labelGu: 'ડિજિટલ સંસદ (લોકસભા)',
      url: 'https://sansad.in/ls',
      category: 'Legislature',
    },
    {
      labelEn: 'MoSPI MPLADS / eSAKSHI',
      labelGu: 'MoSPI MPLADS / eSAKSHI',
      url: MPLADS_PORTAL_URL,
      category: 'Records',
    }
  );
  return links;
}

const GUJARAT_LS_PRS_AVG_ATTENDANCE = (() => {
  const pcts = Object.values(LS_2024_RESEARCH_BY_SEAT)
    .map((r) => r.attendancePercent)
    .filter((v): v is number => v != null);
  return pcts.length > 0 ? Math.round((pcts.reduce((a, b) => a + b, 0) / pcts.length) * 10) / 10 : null;
})();

interface MpSeedOptions {
  seatKey: string;
  nameEn: string;
  nameGu: string;
  party: string;
  roleNoteEn?: string;
  roleNoteGu?: string;
  netAssetsCr: number;
  previousNetAssetsCr?: number | null;
  liabilitiesCr: number;
  educationEn: string;
  educationGu: string;
  professionEn?: string;
  professionGu?: string;
  criminalCasesDeclared: number;
  criminalCaseNoteEn?: string;
  criminalCaseNoteGu?: string;
  criminalCases?: CriminalCaseRecord[];
  electionResult: Omit<ElectionResultRecord, 'stateAverageTurnoutPercent' | 'sourceName' | 'sourceUrl'>;
  termHistory?: TermHistoryItem[];
  attendanceNoteEn?: string;
  attendanceNoteGu?: string;
}

function buildMpProfile(opts: MpSeedOptions): RepresentativeProfile {
  const wikiUrl = buildLokSabhaWikiUrl(opts.seatKey);
  const research = LS_2024_RESEARCH_BY_SEAT[opts.seatKey];
  const myNetaUrl = research?.myNetaUrl ?? buildMyNetaSearchUrl(opts.nameEn);
  const verified2024 = LS_MYNETA_2024_VERIFIED[opts.seatKey];
  const resolvedTurnout = research?.uncontested
    ? 0
    : research?.turnoutPercent ?? (opts.electionResult.turnoutPercent || verified2024?.turnoutPercent || 0);
  const resolvedPrevAssets = opts.previousNetAssetsCr ?? research?.previousNetAssetsCr ?? null;
  const resolvedCases =
    opts.criminalCases && opts.criminalCases.length > 0
      ? opts.criminalCases
      : (LS_CRIMINAL_CASES_BY_SEAT[opts.seatKey] ?? []);
  const resolvedIncome =
    research != null ? research.annualIncomeLakhs : (verified2024?.annualIncomeLakhs ?? null);
  const resolvedLiabilities = research?.liabilitiesCr ?? opts.liabilitiesCr;
  const resolvedAssets = research?.netAssetsCr ?? opts.netAssetsCr;

  return {
    kind: 'MP',
    nameEn: opts.nameEn,
    nameGu: opts.nameGu,
    party: opts.party,
    term: '18th Lok Sabha (2024–2029)',
    roleNoteEn: opts.roleNoteEn,
    roleNoteGu: opts.roleNoteGu,
    electionResult: {
      ...opts.electionResult,
      turnoutPercent: resolvedTurnout,
      stateAverageTurnoutPercent: GUJARAT_LS_TURNOUT_2024,
      sourceName: research?.turnoutSourceUrl ? 'ECI 2024 Final Turnout PDF' : 'ECI / LS 2024 Record',
      sourceUrl: research?.turnoutSourceUrl ?? wikiUrl,
    },
    attendance: (() => {
      const snap = LS_WINTER2026_DAY1[opts.seatKey];
      const isMinister = research?.isMinister ?? snap?.isMinister ?? false;
      const hasPrs = !isMinister && research?.attendancePercent != null;
      const divLabel = snap ? `Division #${snap.divisionNo} · ` : '';
      const divLabelGu = snap ? `ડિવિઝન #${snap.divisionNo} · ` : '';

      const baseNoteEn = isMinister
        ? `${divLabel}Union Minister (exempt from PRS attendance/Q&A tracking and Lok Sabha register signing by parliamentary convention).`
        : hasPrs
        ? `${divLabel}PRS India 18th Lok Sabha cumulative record through ${PRS_LS_DATA_PERIOD_END} (Dec 3, 2026).` +
          (snap ? ` Winter Session 2026 Day 1 register: signed 1/1.` : '')
        : snap
        ? `${divLabel}Signed 1 / 1 sitting day in the Digital Sansad opening-day snapshot (Winter Session 2026).`
        : 'Attendance data awaiting PRS MP Track publication.';
      const baseNoteGu = isMinister
        ? `${divLabelGu}કેન્દ્રીય મંત્રી (સંસદીય નિયમ મુજબ PRS હાજરી/પ્રશ્ન ટ્રેકિંગ અને રજિસ્ટર સહીમાંથી મુક્તિ).`
        : hasPrs
        ? `${divLabelGu}PRS India ૧૮મી લોકસભાનો ${PRS_LS_DATA_PERIOD_END} (૩ ડિસે. ૨૦૨૬) સુધીનો સંચિત રેકોર્ડ.` +
          (snap ? ` શિયાળુ સત્ર ૨૦૨૬ પ્રથમ દિવસ: ૧/૧ સહી.` : '')
        : snap
        ? `${divLabelGu}શિયાળુ સત્ર ૨૦૨૬ના પ્રથમ દિવસે ૧ / ૧ સહી નોંધાયેલ છે.`
        : 'PRS MP Track પ્રકાશનની રાહ છે.';

      return {
        sessionsAttended: !hasPrs && snap && !isMinister ? (snap.signed ? 1 : 0) : null,
        totalSessions: !hasPrs && snap && !isMinister ? 1 : null,
        percent: hasPrs ? research.attendancePercent : null,
        stateAveragePercent: hasPrs ? GUJARAT_LS_PRS_AVG_ATTENDANCE : null,
        questionsAsked: hasPrs ? research.questionsAsked : null,
        debatesParticipated: hasPrs ? research.debatesParticipated : null,
        privateMemberBills: hasPrs ? research.privateMemberBills : null,
        divisionNo: snap?.divisionNo,
        singleDaySigned: snap?.signed,
        statusKind: isMinister
          ? ('exempt' as const)
          : hasPrs
          ? ('reported' as const)
          : snap
          ? ('ls_single_day' as const)
          : ('pending' as const),
        benchmarkNoteEn: opts.attendanceNoteEn ? `${baseNoteEn} ${opts.attendanceNoteEn}` : baseNoteEn,
        benchmarkNoteGu: opts.attendanceNoteGu ? `${baseNoteGu} ${opts.attendanceNoteGu}` : baseNoteGu,
        freshnessNoteEn:
          `PRS India 18th Lok Sabha cumulative data through ${PRS_LS_DATA_PERIOD_END} (Dec 3, 2026). Winter Session 2026 Day-1 Digital Sansad register checked Dec 21, 2026; zero vacancies across Gujarat’s 26 seats as of Dec 22, 2026.`,
        freshnessNoteGu:
          `PRS India ૧૮મી લોકસભાનો ${PRS_LS_DATA_PERIOD_END} (૩ ડિસે. ૨૦૨૬) સુધીનો સંચિત ડેટા. શિયાળુ સત્ર ૨૦૨૬ના પ્રથમ દિવસનું રજિસ્ટર ૨૧ ડિસે. ૨૦૨૬ના રોજ ચકાસેલ; ૨૨ ડિસે. ૨૦૨૬ સુધી ગુજરાતની ૨૬ બેઠકોમાં કોઈ ખાલી જગ્યા નથી.`,
        sourceName: 'PRS India MP Track (18th LS)',
        sourceUrl: research?.prsUrl ?? PRS_MP_URL,
      };
    })(),
    funds: (() => {
      const mpFunds = LS_MPLADS_VERIFIED[opts.seatKey];
      const baseNoteEn = mpFunds?.noteEn
        ? mpFunds.noteEn
        : mpFunds
        ? `MoSPI eSAKSHI mirror record (${mpFunds.syncedAt}). State average vendor payout: ${GUJARAT_MPLADS_STATE_SUMMARY.avgSpentPct}% (₹${GUJARAT_MPLADS_STATE_SUMMARY.spentCr} Cr of ₹${GUJARAT_MPLADS_STATE_SUMMARY.allocatedCr} Cr across ${GUJARAT_MPLADS_STATE_SUMMARY.totalMpsTracked} Gujarat MPs).`
        : 'Annual statutory entitlement is ₹5.00 Cr per MP under MoSPI MPLADS (eSAKSHI).';
      const baseNoteGu = mpFunds?.noteGu
        ? mpFunds.noteGu
        : mpFunds
        ? `MoSPI eSAKSHI મિરર રેકોર્ડ (${mpFunds.syncedAt}). ગુજરાત સરેરાશ ખર્ચ: ${GUJARAT_MPLADS_STATE_SUMMARY.avgSpentPct}% (${GUJARAT_MPLADS_STATE_SUMMARY.totalMpsTracked} સાંસદોમાં ₹${GUJARAT_MPLADS_STATE_SUMMARY.allocatedCr} કરોડમાંથી ₹${GUJARAT_MPLADS_STATE_SUMMARY.spentCr} કરોડ).`
        : 'MoSPI MPLADS (eSAKSHI) હેઠળ પ્રતિ સાંસદ વાર્ષિક ₹5.00 કરોડની મર્યાદા છે.';

      return {
        scheme: 'MPLADS',
        annualAllocationCr: 5,
        totalAllocatedCr: mpFunds?.allocatedCr ?? null,
        recommendedCr: mpFunds?.recommendedCr ?? null,
        releasedCr: null,
        spentCr: mpFunds?.spentCr ?? null,
        worksRecommended: mpFunds?.worksRecommended ?? null,
        worksSanctioned: mpFunds?.worksSanctioned ?? null,
        worksCompleted: mpFunds?.worksCompleted ?? null,
        mirrorSourceName: mpFunds?.mirrorSourceName,
        sourceSyncedAt: mpFunds?.syncedAt,
        utilizationNoteEn: baseNoteEn,
        utilizationNoteGu: baseNoteGu,
        stateBenchmarkPercent: GUJARAT_MPLADS_STATE_SUMMARY.avgSpentPct,
        stateBenchmarkLabelEn: `Gujarat MPLADS avg spent (${GUJARAT_MPLADS_STATE_SUMMARY.avgSpentPct}%)`,
        stateBenchmarkLabelGu: `ગુજરાત MPLADS સરેરાશ ખર્ચ (${GUJARAT_MPLADS_STATE_SUMMARY.avgSpentPct}%)`,
        sourceName: mpFunds?.mirrorSourceName ?? 'MoSPI MPLADS / eSAKSHI',
        sourceUrl: mpFunds?.mirrorUrl ?? MPLADS_PORTAL_URL,
        projects: mpFunds?.projects ?? [],
      };
    })(),
    affidavit: {
      electionYear: 2024,
      previousElectionYear: resolvedPrevAssets != null ? 2019 : null,
      netAssetsCr: resolvedAssets,
      previousNetAssetsCr: resolvedPrevAssets,
      liabilitiesCr: resolvedLiabilities,
      annualIncomeLakhs: resolvedIncome,
      educationEn: opts.educationEn,
      educationGu: opts.educationGu,
      professionEn: opts.professionEn ?? verified2024?.professionEn,
      professionGu: opts.professionGu ?? verified2024?.professionGu,
      campaignSpendingLakhs: research?.campaignSpendingLakhs ?? null,
      spendingLimitLakhs: 95,
      criminalCasesDeclared: opts.criminalCasesDeclared,
      criminalCaseNoteEn: opts.criminalCaseNoteEn,
      criminalCaseNoteGu: opts.criminalCaseNoteGu,
      criminalCases: resolvedCases,
      sourceName: 'MyNeta / ADR (Lok Sabha 2024)',
      sourceUrl: myNetaUrl,
      previousSourceUrl: resolvedPrevAssets != null ? MYNETA_LS19 : undefined,
      eciPortalUrl: ECI_AFFIDAVIT_URL,
      eCourtsUrl: ECOURTS_URL,
    },
    termHistory: opts.termHistory ?? [
      {
        term: '2024–2029',
        roleEn: `MP, ${opts.seatKey}`,
        roleGu: `સાંસદ, ${opts.seatKey}`,
        party: opts.party,
      },
    ],
    contactLinks: buildMpLinks(opts.seatKey, opts.nameEn),
    lastVerified: 'PRS Dec 3, 2026 · MyNeta & ECI 2024 Verified',
  };
}

export const GUJARAT_LOK_SABHA_MPS: Record<string, RepresentativeProfile> = {
  Kachchh: buildMpProfile({
    seatKey: 'Kachchh',
    nameEn: 'Vinod Lakhamshi Chavda',
    nameGu: 'વિનોદ લખમશી ચાવડા',
    party: 'BJP',
    netAssetsCr: 7.1,
    liabilitiesCr: 1.56,
    educationEn: 'Post Graduate (M.A., B.Ed., LL.B.)',
    educationGu: 'પોસ્ટ ગ્રેજ્યુએટ (M.A., B.Ed., LL.B.)',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 659574,
      runnerUpName: 'Nitesh Parbatbhai Lalan',
      runnerUpParty: 'INC',
      marginVotes: 268782,
      turnoutPercent: 0,
    },
    termHistory: [
      { term: '2024–2029', roleEn: 'MP, Kachchh (SC)', roleGu: 'સાંસદ, કચ્છ (SC)', party: 'BJP' },
      { term: '2019–2024', roleEn: 'MP, Kachchh (SC)', roleGu: 'સાંસદ, કચ્છ (SC)', party: 'BJP' },
      { term: '2014–2019', roleEn: 'MP, Kachchh (SC)', roleGu: 'સાંસદ, કચ્છ (SC)', party: 'BJP' },
    ],
  }),
  Banaskantha: buildMpProfile({
    seatKey: 'Banaskantha',
    nameEn: 'Geniben Nagaji Thakor',
    nameGu: 'ગેનીબેન નાગાજી ઠાકોર',
    party: 'INC',
    roleNoteEn: 'Only INC Lok Sabha winner from Gujarat in 2024 · Former MLA (Vav)',
    roleNoteGu: '૨૦૨૪માં ગુજરાતથી એકમાત્ર INC લોકસભા વિજેતા · પૂર્વ ધારાસભ્ય (વાવ)',
    netAssetsCr: 0.85,
    liabilitiesCr: 0.06,
    educationEn: 'Graduate (B.A., Distance Program 2020)',
    educationGu: 'ગ્રેજ્યુએટ (B.A., ૨૦૨૦)',
    criminalCasesDeclared: 1,
    criminalCaseNoteEn:
      '1 pending case declared in the 2024 Lok Sabha affidavit (per MyNeta/ADR summary).',
    criminalCaseNoteGu:
      '૨૦૨૪ લોકસભા સોગંદનામામાં ૧ પડતર કેસ જાહેર (MyNeta/ADR સારાંશ મુજબ).',
    electionResult: {
      electionYear: 2024,
      winnerVotes: 671883,
      runnerUpName: 'Dr. Rekhaben Hiteshbhai Chaudhari',
      runnerUpParty: 'BJP',
      marginVotes: 30406,
      turnoutPercent: 0,
    },
    termHistory: [
      { term: '2024–2029', roleEn: 'MP, Banaskantha', roleGu: 'સાંસદ, બનાસકાંઠા', party: 'INC' },
      { term: '2017–2024', roleEn: 'MLA, Vav', roleGu: 'ધારાસભ્ય, વાવ', party: 'INC' },
    ],
  }),
  Patan: buildMpProfile({
    seatKey: 'Patan',
    nameEn: 'Bharatsinhji Shankarji Dabhi',
    nameGu: 'ભરતસિંહજી શંકરજી ડાભી',
    party: 'BJP',
    netAssetsCr: 6.84,
    liabilitiesCr: 0.56,
    educationEn: 'Graduate (B.A.)',
    educationGu: 'ગ્રેજ્યુએટ (B.A.)',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 591947,
      runnerUpName: 'Chandanji Thakor',
      runnerUpParty: 'INC',
      marginVotes: 31876,
      turnoutPercent: 0,
    },
    termHistory: [
      { term: '2024–2029', roleEn: 'MP, Patan', roleGu: 'સાંસદ, પાટણ', party: 'BJP' },
      { term: '2019–2024', roleEn: 'MP, Patan', roleGu: 'સાંસદ, પાટણ', party: 'BJP' },
    ],
  }),
  Mahesana: buildMpProfile({
    seatKey: 'Mahesana',
    nameEn: 'Haribhai Patel',
    nameGu: 'હરિભાઈ પટેલ',
    party: 'BJP',
    netAssetsCr: 3.99,
    liabilitiesCr: 0.14,
    educationEn: 'Others (SSC & GDA in Commercial/Applied Art)',
    educationGu: 'અન્ય (SSC અને GDA કોમર્શિયલ/એપ્લાઇડ આર્ટ)',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 686406,
      runnerUpName: 'Ramji Thakor',
      runnerUpParty: 'INC',
      marginVotes: 328046,
      turnoutPercent: 0,
    },
  }),
  Sabarkantha: buildMpProfile({
    seatKey: 'Sabarkantha',
    nameEn: 'Shobhanaben Mahendrasinh Baraiya',
    nameGu: 'શોભનાબેન મહેન્દ્રસિંહ બારૈયા',
    party: 'BJP',
    netAssetsCr: 3.18,
    liabilitiesCr: 1.27,
    educationEn: '12th Pass',
    educationGu: 'ધોરણ ૧૨ પાસ',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 677318,
      runnerUpName: 'Tushar Chaudhary',
      runnerUpParty: 'INC',
      marginVotes: 155682,
      turnoutPercent: 0,
    },
  }),
  Gandhinagar: buildMpProfile({
    seatKey: 'Gandhinagar',
    nameEn: 'Amit Shah',
    nameGu: 'અમિત શાહ',
    party: 'BJP',
    roleNoteEn: 'Union Minister of Home Affairs · Distinct from Ellisbridge MLA Amit Popatlal Shah',
    roleNoteGu: 'કેન્દ્રીય ગૃહ મંત્રી · એલિસબ્રિજ ધારાસભ્ય અમિત પોપટલાલ શાહથી અલગ',
    netAssetsCr: 65.67,
    previousNetAssetsCr: 40.33,
    liabilitiesCr: 0.42,
    educationEn: '12th Pass',
    educationGu: 'ધોરણ ૧૨ પાસ',
    professionEn: 'Social Worker & Agriculturist',
    professionGu: 'સામાજિક કાર્યકર અને ખેડૂત',
    criminalCasesDeclared: 3,
    criminalCaseNoteEn:
      '3 pending cases listed in the 2024 Lok Sabha affidavit (per MyNeta/ADR summary). Allegations remain pending before courts.',
    criminalCaseNoteGu:
      '૨૦૨૪ લોકસભા સોગંદનામામાં ૩ પડતર કેસ નોંધાયેલા છે (MyNeta/ADR સારાંશ મુજબ).',
    criminalCases: [
      {
        id: 'amit-shah-ls-1',
        timeframe: 'current',
        status: 'Pending',
        sections: ['IPC 153A', 'IPC 153B', 'IPC 188', 'IPC 427', 'IPC 436', 'IPC 503', 'IPC 506'],
        summaryEn:
          'Public speech / assembly and mischief-related sections declared pending in the 2024 Lok Sabha affidavit summary.',
        summaryGu:
          '૨૦૨૪ લોકસભા સોગંદનામામાં જાહેર ભાષણ/સભા અને નુકસાન સંબંધિત કલમો હેઠળ પડતર કેસ.',
        caseYear: 'Declared 2024',
        sourceUrl: buildMyNetaSearchUrl('Amit Shah'),
      },
      {
        id: 'amit-shah-ls-2',
        timeframe: 'current',
        status: 'Pending',
        sections: ['IPC 499', 'IPC 500'],
        summaryEn:
          'Defamation-related sections declared as part of the 3 pending proceedings in the 2024 Lok Sabha affidavit summary.',
        summaryGu:
          '૨૦૨૪ લોકસભા સોગંદનામામાં બદનક્ષી (IPC 499/500) સંબંધિત પડતર ફરિયાદ.',
        caseYear: 'Declared 2024',
        sourceUrl: buildMyNetaSearchUrl('Amit Shah'),
      },
      {
        id: 'amit-shah-ls-3',
        timeframe: 'current',
        status: 'Pending',
        sections: ['IPC 504', 'IPC 188'],
        summaryEn:
          'Intentional insult / disobedience to public order sections referenced in the 2024 affidavit summary.',
        summaryGu:
          '૨૦૨૪ સોગંદનામામાં જાહેર આદેશ ભંગ અને IPC 504 સંબંધિત પડતર કેસ.',
        caseYear: 'Declared 2024',
        sourceUrl: buildMyNetaSearchUrl('Amit Shah'),
      },
    ],
    electionResult: {
      electionYear: 2024,
      winnerVotes: 1010972,
      runnerUpName: 'Sonal Ramanbhai Patel',
      runnerUpParty: 'INC',
      marginVotes: 744716,
      turnoutPercent: 0,
    },
    attendanceNoteEn:
      'Prior Gujarat Rajya Sabha PRS record (Aug 2017–May 2019, separate house/term): 65.2% attendance, 0 questions, 3 debates, 0 private member bills.',
    attendanceNoteGu:
      'અગાઉનો રાજ્યસભા PRS રેકોર્ડ (ઓગસ્ટ ૨૦૧૭–મે ૨૦૧૯, અલગ ગૃહ/મુદત): 65.2% હાજરી, 0 પ્રશ્નો, 3 ચર્ચાઓ, 0 ખાનગી બિલ.',
    termHistory: [
      { term: '2024–2029', roleEn: 'MP, Gandhinagar & Union Home Minister', roleGu: 'સાંસદ, ગાંધીનગર અને કેન્દ્રીય ગૃહ મંત્રી', party: 'BJP' },
      { term: '2019–2024', roleEn: 'MP, Gandhinagar & Union Home Minister', roleGu: 'સાંસદ, ગાંધીનગર અને કેન્દ્રીય ગૃહ મંત્રી', party: 'BJP' },
      { term: '2017–2019', roleEn: 'Rajya Sabha MP, Gujarat', roleGu: 'રાજ્યસભા સાંસદ, ગુજરાત', party: 'BJP' },
      { term: '2012–2017', roleEn: 'MLA, Naranpura (Gujarat Assembly)', roleGu: 'ધારાસભ્ય, નારણપુરા', party: 'BJP' },
    ],
  }),
  'Ahmedabad East': buildMpProfile({
    seatKey: 'Ahmedabad East',
    nameEn: 'Hasmukhbhai Patel (H.S. Patel)',
    nameGu: 'હસમુખભાઈ પટેલ',
    party: 'BJP',
    netAssetsCr: 8.65,
    liabilitiesCr: 1.35,
    educationEn: '12th Pass (Diploma in Textile Manufacture)',
    educationGu: 'ધોરણ ૧૨ પાસ (ટેક્સટાઇલ મેન્યુફેક્ચર ડિપ્લોમા)',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 770459,
      runnerUpName: 'Himmatsinh Prahladsinh Patel',
      runnerUpParty: 'INC',
      marginVotes: 461755,
      turnoutPercent: 0,
    },
    termHistory: [
      { term: '2024–2029', roleEn: 'MP, Ahmedabad East', roleGu: 'સાંસદ, અમદાવાદ પૂર્વ', party: 'BJP' },
      { term: '2019–2024', roleEn: 'MP, Ahmedabad East', roleGu: 'સાંસદ, અમદાવાદ પૂર્વ', party: 'BJP' },
    ],
  }),
  'Ahmedabad West': buildMpProfile({
    seatKey: 'Ahmedabad West',
    nameEn: 'Dineshbhai Makwana',
    nameGu: 'દિનેશભાઈ મકવાણા',
    party: 'BJP',
    roleNoteEn: 'Advocate · Ahmedabad West (SC) Parliamentary Constituency',
    roleNoteGu: 'એડવોકેટ · અમદાવાદ પશ્ચિમ (SC) લોકસભા મતવિસ્તાર',
    netAssetsCr: 14.18,
    liabilitiesCr: 1.32,
    educationEn: 'Graduate Professional',
    educationGu: 'ગ્રેજ્યુએટ પ્રોફેશનલ',
    professionEn: 'Advocate / Legal Practitioner',
    professionGu: 'એડવોકેટ / વકીલ',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 611704,
      runnerUpName: 'Bharat Yogendra Makwana',
      runnerUpParty: 'INC',
      marginVotes: 286437,
      turnoutPercent: 0,
    },
  }),
  Surendranagar: buildMpProfile({
    seatKey: 'Surendranagar',
    nameEn: 'Chandubhai Chhaganbhai Shihora',
    nameGu: 'ચંદુભાઈ છગનભાઈ શિહોરા',
    party: 'BJP',
    netAssetsCr: 0.58,
    liabilitiesCr: 0.03,
    educationEn: '12th Pass',
    educationGu: 'ધોરણ ૧૨ પાસ',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 669749,
      runnerUpName: 'Kalpeshbhai Jasvantbhai Patel',
      runnerUpParty: 'INC',
      marginVotes: 261617,
      turnoutPercent: 0,
    },
  }),
  Rajkot: buildMpProfile({
    seatKey: 'Rajkot',
    nameEn: 'Parshottambhai Rupala',
    nameGu: 'પરષોત્તમભાઈ રૂપાલા',
    party: 'BJP',
    netAssetsCr: 17.43,
    liabilitiesCr: 0.02,
    educationEn: 'Graduate Professional',
    educationGu: 'ગ્રેજ્યુએટ પ્રોફેશનલ',
    criminalCasesDeclared: 3,
    criminalCaseNoteEn:
      '3 pending private complaint/defamation-related proceedings declared in the 2024 Lok Sabha affidavit (per MyNeta/ADR).',
    criminalCaseNoteGu:
      '૨૦૨૪ લોકસભા સોગંદનામામાં બદનક્ષી સંબંધિત ૩ પડતર ફરિયાદો જાહેર (MyNeta/ADR મુજબ).',
    criminalCases: [
      {
        id: 'rupala-ls-1',
        timeframe: 'current',
        status: 'Pending',
        sections: ['IPC 499', 'IPC 500'],
        summaryEn: 'Private defamation complaint declared pending in the 2024 Lok Sabha affidavit.',
        summaryGu: '૨૦૨૪ લોકસભા સોગંદનામામાં બદનક્ષીની પડતર ખાનગી ફરિયાદ.',
        caseYear: 'Declared 2024',
        sourceUrl: buildMyNetaSearchUrl('Parshottambhai Rupala'),
      },
      {
        id: 'rupala-ls-2',
        timeframe: 'current',
        status: 'Pending',
        sections: ['IPC 500', 'CrPC 200'],
        summaryEn: 'Magistrate-cognizance complaint regarding defamation declared in 2024 affidavit.',
        summaryGu: 'બદનક્ષી સંબંધિત CrPC 200 હેઠળ મેજિસ્ટ્રેટ સમક્ષની પડતર ફરિયાદ.',
        caseYear: 'Declared 2024',
        sourceUrl: buildMyNetaSearchUrl('Parshottambhai Rupala'),
      },
      {
        id: 'rupala-ls-3',
        timeframe: 'current',
        status: 'Pending',
        sections: ['IPC 500', 'CrPC 200'],
        summaryEn: 'Additional pending defamation proceeding declared in the 2024 Lok Sabha affidavit.',
        summaryGu: '૨૦૨૪ સોગંદનામામાં જાહેર કરાયેલ અન્ય પડતર બદનક્ષી કેસ.',
        caseYear: 'Declared 2024',
        sourceUrl: buildMyNetaSearchUrl('Parshottambhai Rupala'),
      },
    ],
    electionResult: {
      electionYear: 2024,
      winnerVotes: 857984,
      runnerUpName: 'Paresh Dhanani',
      runnerUpParty: 'INC',
      marginVotes: 484260,
      turnoutPercent: 0,
    },
    attendanceNoteEn:
      'Prior Gujarat Rajya Sabha PRS record (2018–2024 CSV, pre-ministerial period before Jul 2016): 75.0% attendance, 550 questions, 43 debates, 8 private member bills.',
    attendanceNoteGu:
      'અગાઉનો રાજ્યસભા PRS રેકોર્ડ (જુલાઈ ૨૦૧૬માં મંત્રી બનતા પહેલાં): 75.0% હાજરી, 550 પ્રશ્નો, 43 ચર્ચાઓ, 8 ખાનગી બિલ.',
    termHistory: [
      { term: '2024–2029', roleEn: 'MP, Rajkot', roleGu: 'સાંસદ, રાજકોટ', party: 'BJP' },
      { term: '2016–2024', roleEn: 'Rajya Sabha MP & Union Minister', roleGu: 'રાજ્યસભા સાંસદ અને કેન્દ્રીય મંત્રી', party: 'BJP' },
    ],
  }),
  Porbandar: buildMpProfile({
    seatKey: 'Porbandar',
    nameEn: 'Dr. Mansukh Mandaviya',
    nameGu: 'ડૉ. મનસુખ માંડવિયા',
    party: 'BJP',
    roleNoteEn: 'Union Minister of Labour & Employment and Youth Affairs & Sports',
    roleNoteGu: 'કેન્દ્રીય મંત્રી (શ્રમ, રોજગાર અને રમતગમત)',
    netAssetsCr: 7.95,
    liabilitiesCr: 0,
    educationEn: 'Doctorate',
    educationGu: 'ડોક્ટરેટ',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 633118,
      runnerUpName: 'Lalitbhai Vasoya',
      runnerUpParty: 'INC',
      marginVotes: 383360,
      turnoutPercent: 0,
    },
    attendanceNoteEn:
      'Prior Gujarat Rajya Sabha PRS record (2018–2024 CSV, pre-ministerial period before Jul 2016): 67.9% attendance, 449 questions, 56 debates, 14 private member bills.',
    attendanceNoteGu:
      'અગાઉનો રાજ્યસભા PRS રેકોર્ડ (જુલાઈ ૨૦૧૬માં મંત્રી બનતા પહેલાં): 67.9% હાજરી, 449 પ્રશ્નો, 56 ચર્ચાઓ, 14 ખાનગી બિલ.',
    termHistory: [
      { term: '2024–2029', roleEn: 'MP, Porbandar & Union Minister', roleGu: 'સાંસદ, પોરબંદર અને કેન્દ્રીય મંત્રી', party: 'BJP' },
      { term: '2012–2024', roleEn: 'Rajya Sabha MP, Gujarat & Union Minister', roleGu: 'રાજ્યસભા સાંસદ, ગુજરાત અને કેન્દ્રીય મંત્રી', party: 'BJP' },
    ],
  }),
  Jamnagar: buildMpProfile({
    seatKey: 'Jamnagar',
    nameEn: 'Poonamben Hematbhai Maadam',
    nameGu: 'પૂનમબેન હેમતભાઈ માડમ',
    party: 'BJP',
    netAssetsCr: 147.7,
    liabilitiesCr: 53.0,
    educationEn: 'Graduate',
    educationGu: 'ગ્રેજ્યુએટ',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 620049,
      runnerUpName: 'Advocate J. P. Maraviya',
      runnerUpParty: 'INC',
      marginVotes: 238008,
      turnoutPercent: 0,
    },
    termHistory: [
      { term: '2024–2029', roleEn: 'MP, Jamnagar', roleGu: 'સાંસદ, જામનગર', party: 'BJP' },
      { term: '2019–2024', roleEn: 'MP, Jamnagar', roleGu: 'સાંસદ, જામનગર', party: 'BJP' },
      { term: '2014–2019', roleEn: 'MP, Jamnagar', roleGu: 'સાંસદ, જામનગર', party: 'BJP' },
    ],
  }),
  Junagadh: buildMpProfile({
    seatKey: 'Junagadh',
    nameEn: 'Rajeshbhai Naranbhai Chudasama',
    nameGu: 'રાજેશભાઈ નારણભાઈ ચુડાસમા',
    party: 'BJP',
    netAssetsCr: 3.35,
    liabilitiesCr: 0,
    educationEn: '12th Pass',
    educationGu: 'ધોરણ ૧૨ પાસ',
    criminalCasesDeclared: 1,
    criminalCaseNoteEn:
      '1 pending case declared in the 2024 Lok Sabha affidavit (per MyNeta/ADR summary). Allegations remain subject to judicial proceedings.',
    criminalCaseNoteGu:
      '૨૦૨૪ લોકસભા સોગંદનામામાં ૧ પડતર કેસ જાહેર (MyNeta/ADR સારાંશ મુજબ).',
    criminalCases: [
      {
        id: 'chudasama-ls-1',
        timeframe: 'current',
        status: 'Pending',
        sections: ['IPC 306', 'IPC 114'],
        summaryEn:
          'Sections relating to abetment of suicide (IPC 306) and abettor present when offence is committed (IPC 114) declared in the 2024 Lok Sabha affidavit.',
        summaryGu:
          '૨૦૨૪ લોકસભા સોગંદનામામાં IPC 306 અને IPC 114 હેઠળ જાહેર કરાયેલ પડતર કેસ.',
        caseYear: 'Declared 2024',
        sourceUrl: buildMyNetaSearchUrl('Rajeshbhai Naranbhai Chudasama'),
      },
    ],
    electionResult: {
      electionYear: 2024,
      winnerVotes: 584049,
      runnerUpName: 'Jotva Hirabhai Arjanbhai',
      runnerUpParty: 'INC',
      marginVotes: 135494,
      turnoutPercent: 0,
    },
    termHistory: [
      { term: '2024–2029', roleEn: 'MP, Junagadh', roleGu: 'સાંસદ, જૂનાગઢ', party: 'BJP' },
      { term: '2019–2024', roleEn: 'MP, Junagadh', roleGu: 'સાંસદ, જૂનાગઢ', party: 'BJP' },
      { term: '2014–2019', roleEn: 'MP, Junagadh', roleGu: 'સાંસદ, જૂનાગઢ', party: 'BJP' },
    ],
  }),
  Amreli: buildMpProfile({
    seatKey: 'Amreli',
    nameEn: 'Bharatbhai Manubhai Sutariya',
    nameGu: 'ભરતભાઈ મનુભાઈ સુતરિયા',
    party: 'BJP',
    netAssetsCr: 0.84,
    liabilitiesCr: 0,
    educationEn: '10th Pass',
    educationGu: 'ધોરણ ૧૦ પાસ',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 580872,
      runnerUpName: 'Jenny Thummar',
      runnerUpParty: 'INC',
      marginVotes: 321068,
      turnoutPercent: 0,
    },
  }),
  Bhavnagar: buildMpProfile({
    seatKey: 'Bhavnagar',
    nameEn: 'Nimuben Jayantibhai Bambhaniya',
    nameGu: 'નીમુબેન જયંતીભાઈ બાંભણિયા',
    party: 'BJP',
    roleNoteEn: 'Union Minister of State (Consumer Affairs, Food & Public Distribution)',
    roleNoteGu: 'કેન્દ્રીય રાજ્ય મંત્રી',
    netAssetsCr: 2.61,
    liabilitiesCr: 0.58,
    educationEn: 'Graduate Professional',
    educationGu: 'ગ્રેજ્યુએટ પ્રોફેશનલ',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 716883,
      runnerUpName: 'Umeshbhai Naranbhai Makwana',
      runnerUpParty: 'AAP',
      marginVotes: 455289,
      turnoutPercent: 0,
    },
  }),
  Anand: buildMpProfile({
    seatKey: 'Anand',
    nameEn: 'Mitesh Patel (Bakabhai)',
    nameGu: 'મિતેશ પટેલ (બકાભાઈ)',
    party: 'BJP',
    netAssetsCr: 11.04,
    liabilitiesCr: 1.29,
    educationEn: 'Others (Diploma)',
    educationGu: 'અન્ય (ડિપ્લોમા)',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 612484,
      runnerUpName: 'Amit Chavda',
      runnerUpParty: 'INC',
      marginVotes: 89939,
      turnoutPercent: 0,
    },
    termHistory: [
      { term: '2024–2029', roleEn: 'MP, Anand', roleGu: 'સાંસદ, આણંદ', party: 'BJP' },
      { term: '2019–2024', roleEn: 'MP, Anand', roleGu: 'સાંસદ, આણંદ', party: 'BJP' },
    ],
  }),
  Kheda: buildMpProfile({
    seatKey: 'Kheda',
    nameEn: 'Devusinh Chauhan',
    nameGu: 'દેવુસિંહ ચૌહાણ',
    party: 'BJP',
    netAssetsCr: 3.5,
    liabilitiesCr: 0.5,
    educationEn: 'Graduate Professional (Diploma Engg., B.Voc Journalism)',
    educationGu: 'ગ્રેજ્યુએટ પ્રોફેશનલ (ડિપ્લોમા એન્જિનિયરિંગ, B.Voc)',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 744435,
      runnerUpName: 'Kalusinh Dabhi',
      runnerUpParty: 'INC',
      marginVotes: 357758,
      turnoutPercent: 0,
    },
    termHistory: [
      { term: '2024–2029', roleEn: 'MP, Kheda', roleGu: 'સાંસદ, ખેડા', party: 'BJP' },
      { term: '2019–2024', roleEn: 'MP, Kheda & Union MoS', roleGu: 'સાંસદ, ખેડા અને કેન્દ્રીય રાજ્ય મંત્રી', party: 'BJP' },
      { term: '2014–2019', roleEn: 'MP, Kheda', roleGu: 'સાંસદ, ખેડા', party: 'BJP' },
    ],
  }),
  Panchmahal: buildMpProfile({
    seatKey: 'Panchmahal',
    nameEn: 'Rajpalsinh Mahendrasinh Jadav',
    nameGu: 'રાજપાલસિંહ મહેન્દ્રસિંહ જાદવ',
    party: 'BJP',
    netAssetsCr: 2.2,
    liabilitiesCr: 0.04,
    educationEn: '12th Pass / Graduate (B.A. pursuing)',
    educationGu: 'ધોરણ ૧૨ પાસ / ગ્રેજ્યુએટ (B.A.)',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 794579,
      runnerUpName: 'Gulabsinh Somsinh Chauhan',
      runnerUpParty: 'INC',
      marginVotes: 509342,
      turnoutPercent: 0,
    },
  }),
  Dahod: buildMpProfile({
    seatKey: 'Dahod',
    nameEn: 'Jaswantsinh Sumanbhai Bhabhor',
    nameGu: 'જસવંતસિંહ સુમનભાઈ ભાભોર',
    party: 'BJP',
    netAssetsCr: 4.84,
    liabilitiesCr: 0.63,
    educationEn: 'Graduate Professional (B.A., B.Ed.)',
    educationGu: 'ગ્રેજ્યુએટ પ્રોફેશનલ (B.A., B.Ed.)',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 688715,
      runnerUpName: 'Dr. Prabhaben Kishorsinh Taviyad',
      runnerUpParty: 'INC',
      marginVotes: 333677,
      turnoutPercent: 0,
    },
    termHistory: [
      { term: '2024–2029', roleEn: 'MP, Dahod (ST)', roleGu: 'સાંસદ, દાહોદ (ST)', party: 'BJP' },
      { term: '2019–2024', roleEn: 'MP, Dahod (ST)', roleGu: 'સાંસદ, દાહોદ (ST)', party: 'BJP' },
      { term: '2014–2019', roleEn: 'MP, Dahod (ST)', roleGu: 'સાંસદ, દાહોદ (ST)', party: 'BJP' },
    ],
  }),
  Vadodara: buildMpProfile({
    seatKey: 'Vadodara',
    nameEn: 'Dr. Hemang Joshi',
    nameGu: 'ડૉ. હેમાંગ જોશી',
    party: 'BJP',
    netAssetsCr: 1.04,
    liabilitiesCr: 0.32,
    educationEn: 'Post Graduate / Doctorate',
    educationGu: 'પોસ્ટ ગ્રેજ્યુએટ / ડોક્ટરેટ',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 873189,
      runnerUpName: 'Jashpalsinh Padhiyar',
      runnerUpParty: 'INC',
      marginVotes: 582126,
      turnoutPercent: 0,
    },
  }),
  'Chhota Udaipur': buildMpProfile({
    seatKey: 'Chhota Udaipur',
    nameEn: 'Jashubhai Bhilubhai Rathva',
    nameGu: 'જશુભાઈ ભીલુભાઈ રાઠવા',
    party: 'BJP',
    netAssetsCr: 1.66,
    liabilitiesCr: 0.19,
    educationEn: 'Graduate',
    educationGu: 'ગ્રેજ્યુએટ',
    criminalCasesDeclared: 1,
    criminalCaseNoteEn:
      '1 pending case declared in the 2024 Lok Sabha affidavit (Case No. 5139/2023, Ahmedabad).',
    criminalCaseNoteGu:
      '૨૦૨૪ લોકસભા સોગંદનામામાં ૧ પડતર કેસ જાહેર (કેસ નં. 5139/2023, અમદાવાદ).',
    criminalCases: [
      {
        id: 'rathva-ls-1',
        timeframe: 'current',
        status: 'Pending',
        sections: ['IPC 507', 'IPC 294(b)', 'IPC 114'],
        summaryEn:
          'Criminal intimidation by anonymous communication, obscene acts/words, and abetment sections declared pending in the 2024 affidavit.',
        summaryGu:
          '૨૦૨૪ સોગંદનામામાં IPC 507, IPC 294(b) અને IPC 114 હેઠળ જાહેર કરાયેલ પડતર કેસ.',
        courtOrStation: '4th Additional Chief Judicial Magistrate Court, Ahmedabad',
        caseYear: 'Case No. 5139/2023',
        sourceUrl: buildMyNetaSearchUrl('Jashubhai Bhilubhai Rathva'),
      },
    ],
    electionResult: {
      electionYear: 2024,
      winnerVotes: 796589,
      runnerUpName: 'Sukhrambhai Hariyabhai Rathwa',
      runnerUpParty: 'INC',
      marginVotes: 398777,
      turnoutPercent: 0,
    },
  }),
  Bharuch: buildMpProfile({
    seatKey: 'Bharuch',
    nameEn: 'Mansukhbhai Dhanjibhai Vasava',
    nameGu: 'મનસુખભાઈ ધનજીભાઈ વસાવા',
    party: 'BJP',
    netAssetsCr: 2.55,
    liabilitiesCr: 0.11,
    educationEn: 'Post Graduate (M.S.W.)',
    educationGu: 'પોસ્ટ ગ્રેજ્યુએટ (M.S.W.)',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 608157,
      runnerUpName: 'Chaitarbhai Damjibhai Vasava',
      runnerUpParty: 'AAP',
      marginVotes: 85696,
      turnoutPercent: 0,
    },
    termHistory: [
      { term: '2024–2029', roleEn: 'MP, Bharuch (7th term)', roleGu: 'સાંસદ, ભરૂચ (૭મી મુદત)', party: 'BJP' },
      { term: '1998–2024', roleEn: 'MP, Bharuch (6 consecutive terms)', roleGu: 'સાંસદ, ભરૂચ (સતત ૬ મુદત)', party: 'BJP' },
    ],
  }),
  Bardoli: buildMpProfile({
    seatKey: 'Bardoli',
    nameEn: 'Parbhubhai Nagarbhai Vasava',
    nameGu: 'પ્રભુભાઈ નાગરભાઈ વસાવા',
    party: 'BJP',
    netAssetsCr: 4.7,
    liabilitiesCr: 0.85,
    educationEn: 'Others (Diploma in Mechanical Engineering)',
    educationGu: 'અન્ય (મિકેનિકલ એન્જિનિયરિંગ ડિપ્લોમા)',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 763950,
      runnerUpName: 'Chaudhary Siddharth Amarsinh',
      runnerUpParty: 'INC',
      marginVotes: 230253,
      turnoutPercent: 0,
    },
    termHistory: [
      { term: '2024–2029', roleEn: 'MP, Bardoli (ST)', roleGu: 'સાંસદ, બારડોલી (ST)', party: 'BJP' },
      { term: '2019–2024', roleEn: 'MP, Bardoli (ST)', roleGu: 'સાંસદ, બારડોલી (ST)', party: 'BJP' },
      { term: '2014–2019', roleEn: 'MP, Bardoli (ST)', roleGu: 'સાંસદ, બારડોલી (ST)', party: 'BJP' },
    ],
  }),
  Surat: buildMpProfile({
    seatKey: 'Surat',
    nameEn: 'Mukeshkumar Dalal',
    nameGu: 'મુકેશકુમાર દલાલ',
    party: 'BJP',
    roleNoteEn: 'Elected unopposed in the 2024 Lok Sabha election',
    roleNoteGu: '૨૦૨૪ લોકસભા ચૂંટણીમાં બિનહરીફ વિજેતા',
    netAssetsCr: 17.8,
    liabilitiesCr: 1.8,
    educationEn: 'Graduate Professional / MBA (B.Com, LLB)',
    educationGu: 'ગ્રેજ્યુએટ પ્રોફેશનલ / MBA (B.Com, LLB)',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      runnerUpName: 'Unopposed (rival nominations rejected/withdrawn)',
      runnerUpParty: '—',
      marginVotes: 0,
      turnoutPercent: 0,
    },
    termHistory: [
      { term: '2024–2029', roleEn: 'MP, Surat (elected unopposed)', roleGu: 'સાંસદ, સુરત (બિનહરીફ)', party: 'BJP' },
    ],
  }),
  Navsari: buildMpProfile({
    seatKey: 'Navsari',
    nameEn: 'C. R. Patil',
    nameGu: 'સી. આર. પાટીલ',
    party: 'BJP',
    roleNoteEn: 'Union Minister of Jal Shakti · Covers Majura, Limbayat, Udhna segments in Surat district',
    roleNoteGu: 'કેન્દ્રીય જળશક્તિ મંત્રી · સુરતની મજુરા, લિંબાયત અને ઉધના બેઠકોનો સમાવેશ',
    netAssetsCr: 39.49,
    previousNetAssetsCr: 44.6,
    liabilitiesCr: 2.76,
    educationEn: 'Others (Turner Course, ITI Surat, 1974)',
    educationGu: 'અન્ય (ટર્નર કોર્સ, ITI સુરત, ૧૯૭૪)',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 1031065,
      runnerUpName: 'Naishadhbhai Bhupatbhai Desai',
      runnerUpParty: 'INC',
      marginVotes: 773551,
      turnoutPercent: 0,
    },
    termHistory: [
      { term: '2024–2029', roleEn: 'MP, Navsari & Union Minister', roleGu: 'સાંસદ, નવસારી અને કેન્દ્રીય મંત્રી', party: 'BJP' },
      { term: '2019–2024', roleEn: 'MP, Navsari', roleGu: 'સાંસદ, નવસારી', party: 'BJP' },
      { term: '2014–2019', roleEn: 'MP, Navsari', roleGu: 'સાંસદ, નવસારી', party: 'BJP' },
      { term: '2009–2014', roleEn: 'MP, Navsari', roleGu: 'સાંસદ, નવસારી', party: 'BJP' },
    ],
  }),
  Valsad: buildMpProfile({
    seatKey: 'Valsad',
    nameEn: 'Dhaval Laxmanbhai Patel',
    nameGu: 'ધવલ લક્ષ્મણભાઈ પટેલ',
    party: 'BJP',
    netAssetsCr: 6.79,
    liabilitiesCr: 0,
    educationEn: 'Post Graduate (B.Tech, MBA — Symbiosis Pune)',
    educationGu: 'પોસ્ટ ગ્રેજ્યુએટ (B.Tech, MBA)',
    criminalCasesDeclared: 0,
    electionResult: {
      electionYear: 2024,
      winnerVotes: 764226,
      runnerUpName: 'Anantbhai Patel',
      runnerUpParty: 'INC',
      marginVotes: 210704,
      turnoutPercent: 0,
    },
  }),
};

// Keep ECI_RESULTS_URL referenced for documentation/exports if needed
export const LOK_SABHA_REFERENCE_URLS = {
  eciResults: ECI_RESULTS_URL,
  eciAffidavits: ECI_AFFIDAVIT_URL,
  prsMpTrack: PRS_MP_URL,
  mplads: MPLADS_PORTAL_URL,
  eCourts: ECOURTS_URL,
};
