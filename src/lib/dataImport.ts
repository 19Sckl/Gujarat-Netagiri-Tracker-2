/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ConstituencyRecord, ProjectCategory, ProjectRecord, ProjectStatus } from '../types';

const STORAGE_KEY = 'gujarat_netagiri_imported_seats_v1';

export const IMPORT_REQUIRED_COLUMNS = [
  'acNumber',
  'nameEn',
  'city',
  'district',
  'pinCodes',
  'lokSabhaNameEn',
  'mlaNameEn',
  'mlaParty',
  'mlaNetAssetsCr',
  'mlaLiabilitiesCr',
  'mlaEducation',
  'mlaCriminalCases',
  'mpNameEn',
  'mpParty',
  'mpNetAssetsCr',
  'mpLiabilitiesCr',
  'mpEducation',
  'mpCriminalCases',
];

export const CSV_TEMPLATE_CONTENT = [
  'acNumber,nameEn,nameGu,city,district,reservedCategory,pinCodes,lokSabhaNameEn,mlaNameEn,mlaParty,mlaAttendancePercent,mlaQuestionsAsked,mlaAllocatedCr,mlaSpentCr,mlaNetAssetsCr,mlaPrevAssetsCr,mlaLiabilitiesCr,mlaIncomeLakhs,mlaEducation,mlaProfession,mlaSpendingLakhs,mlaCriminalCases,mlaMarginVotes,mlaTurnoutPercent,mlaRunnerUp,mlaSourceUrl,mpNameEn,mpParty,mpAttendancePercent,mpQuestionsAsked,mpAllocatedCr,mpSpentCr,mpNetAssetsCr,mpPrevAssetsCr,mpLiabilitiesCr,mpIncomeLakhs,mpEducation,mpProfession,mpSpendingLakhs,mpCriminalCases,mpSourceUrl,projectTitle,projectCategory,projectAmountLakhs,projectStatus,projectYear',
  '145,Example Seat (Replace),નમૂના બેઠક,Gandhinagar,Gandhinagar,General,382010|382016,Gandhinagar,Sample MLA Name,IND,82,14,2.5,1.1,2.45,1.80,0.20,18.5,Graduate,Social Worker,22.4,0,14250,65.2,Runner Up Name,https://prsindia.org/mlatrack?state=Gujarat,Sample MP Name,IND,78,21,5.0,3.2,4.10,3.40,0.50,24.0,Post Graduate,Advocate,64.8,0,https://mplads.gov.in/,Primary School Drinking Water Unit,Water,12.5,Completed,2025-26',
].join('\n');

export function buildJsonTemplate(): string {
  return JSON.stringify(
    [
      {
        acNumber: 145,
        nameEn: 'Example Seat (Replace)',
        nameGu: 'નમૂના બેઠક',
        city: 'Gandhinagar',
        district: 'Gandhinagar',
        reservedCategory: 'General',
        pinCodes: ['382010', '382016'],
        lokSabhaNameEn: 'Gandhinagar',
        mlaNameEn: 'Sample MLA Name',
        mlaParty: 'IND',
        mlaAttendancePercent: 82,
        mlaQuestionsAsked: 14,
        mlaAllocatedCr: 2.5,
        mlaSpentCr: 1.1,
        mlaNetAssetsCr: 2.45,
        mlaPrevAssetsCr: 1.8,
        mlaLiabilitiesCr: 0.2,
        mlaIncomeLakhs: 18.5,
        mlaEducation: 'Graduate',
        mlaProfession: 'Social Worker',
        mlaSpendingLakhs: 22.4,
        mlaCriminalCases: 0,
        mlaMarginVotes: 14250,
        mlaTurnoutPercent: 65.2,
        mlaRunnerUp: 'Runner Up Name',
        mlaSourceUrl: 'https://prsindia.org/mlatrack?state=Gujarat',
        mpNameEn: 'Sample MP Name',
        mpParty: 'IND',
        mpAttendancePercent: 78,
        mpQuestionsAsked: 21,
        mpAllocatedCr: 5.0,
        mpSpentCr: 3.2,
        mpNetAssetsCr: 4.1,
        mpPrevAssetsCr: 3.4,
        mpLiabilitiesCr: 0.5,
        mpIncomeLakhs: 24.0,
        mpEducation: 'Post Graduate',
        mpProfession: 'Advocate',
        mpSpendingLakhs: 64.8,
        mpCriminalCases: 0,
        mpSourceUrl: 'https://mplads.gov.in/',
        projectTitle: 'Primary School Drinking Water Unit',
        projectCategory: 'Water',
        projectAmountLakhs: 12.5,
        projectStatus: 'Completed',
        projectYear: '2024-25',
      },
    ],
    null,
    2,
  );
}

export interface ImportParseResult {
  validRecords: ConstituencyRecord[];
  errors: string[];
}

function slugifyId(name: string, acNumber: number): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 52);
  return slug || `ac-${acNumber}`;
}

function parseOptionalNumber(val: unknown): number | null {
  if (val === undefined || val === null || val === '') return null;
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

function parseSafeUrl(val: unknown, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return /^https?:\/\/.+/.test(trimmed) ? trimmed : fallback;
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function rowToConstituency(raw: Record<string, unknown>, rowLabel: string): {
  record?: ConstituencyRecord;
  error?: string;
} {
  const acNumber = Number(raw.acNumber);
  const nameEn = String(raw.nameEn ?? '').trim();
  const city = String(raw.city ?? '').trim();
  const district = String(raw.district ?? city).trim();
  const lokSabhaNameEn = String(raw.lokSabhaNameEn ?? '').trim();
  const mlaNameEn = String(raw.mlaNameEn ?? '').trim();
  const mpNameEn = String(raw.mpNameEn ?? '').trim();

  if (!Number.isFinite(acNumber) || acNumber <= 0 || acNumber > 500) {
    return { error: `${rowLabel}: Invalid or missing acNumber (expected 1–500).` };
  }
  if (!nameEn || !city || !lokSabhaNameEn || !mlaNameEn || !mpNameEn) {
    return {
      error: `${rowLabel}: Missing required text fields (nameEn, city, lokSabhaNameEn, mlaNameEn, mpNameEn).`,
    };
  }

  const pinRaw = Array.isArray(raw.pinCodes)
    ? raw.pinCodes.join('|')
    : String(raw.pinCodes ?? '');
  const pinCodes = pinRaw
    .split(/[|;,\s]+/)
    .map((p) => p.trim())
    .filter((p) => /^\d{6}$/.test(p));

  if (pinCodes.length === 0) {
    return { error: `${rowLabel}: Provide at least one valid 6-digit PIN code in pinCodes.` };
  }

  const reservedRaw = String(raw.reservedCategory ?? 'General').toUpperCase();
  const reservedCategory: 'General' | 'SC' | 'ST' =
    reservedRaw === 'SC' || reservedRaw === 'ST' ? reservedRaw : 'General';

  const mlaSourceUrl = parseSafeUrl(raw.mlaSourceUrl, 'https://prsindia.org/mlatrack?state=Gujarat');
  const mpSourceUrl = parseSafeUrl(raw.mpSourceUrl, 'https://mplads.gov.in/');

  const projectTitle = String(raw.projectTitle ?? '').trim();
  const projects: ProjectRecord[] = [];
  if (projectTitle) {
    const allowedCats: Exclude<ProjectCategory, 'General'>[] = [
      'Roads',
      'Water',
      'Community',
      'Health',
      'Education',
      'Sanitation',
    ];
    const cat = allowedCats.includes(raw.projectCategory as Exclude<ProjectCategory, 'General'>)
      ? (raw.projectCategory as Exclude<ProjectCategory, 'General'>)
      : 'Community';
    const allowedStatuses: ProjectStatus[] = ['Completed', 'In Progress', 'Pending'];
    const st = allowedStatuses.includes(raw.projectStatus as ProjectStatus)
      ? (raw.projectStatus as ProjectStatus)
      : 'Pending';
    projects.push({
      id: `imp-${acNumber}-1`,
      title: projectTitle.slice(0, 140),
      category: cat,
      amountLakhs: parseOptionalNumber(raw.projectAmountLakhs) ?? 0,
      status: st,
      year: String(raw.projectYear ?? '2024-25').slice(0, 16),
      sourceType: 'Imported',
      sourceUrl: mlaSourceUrl,
    });
  }

  const mlaMarginVotes = parseOptionalNumber(raw.mlaMarginVotes);
  const mlaTurnoutPercent = parseOptionalNumber(raw.mlaTurnoutPercent);
  const mlaRunnerUp = String(raw.mlaRunnerUp ?? '').trim();

  const record: ConstituencyRecord = {
    id: slugifyId(nameEn, acNumber),
    acNumber,
    nameEn,
    nameGu: String(raw.nameGu ?? nameEn).trim() || nameEn,
    city,
    cityGu: String(raw.cityGu ?? city).trim() || city,
    district,
    districtGu: String(raw.districtGu ?? district).trim() || district,
    reservedCategory,
    pinCodes,
    lokSabhaNameEn,
    lokSabhaNameGu: String(raw.lokSabhaNameGu ?? lokSabhaNameEn).trim() || lokSabhaNameEn,
    mla: {
      kind: 'MLA',
      nameEn: mlaNameEn,
      nameGu: String(raw.mlaNameGu ?? mlaNameEn).trim() || mlaNameEn,
      party: String(raw.mlaParty ?? 'IND').trim().slice(0, 16),
      term: '15th Gujarat Assembly (2022–2027)',
      electionResult:
        mlaMarginVotes !== null && mlaTurnoutPercent !== null && mlaRunnerUp
          ? {
              electionYear: 2022,
              runnerUpName: mlaRunnerUp,
              runnerUpParty: '—',
              marginVotes: Math.floor(mlaMarginVotes),
              turnoutPercent: mlaTurnoutPercent,
              stateAverageTurnoutPercent: 64.33,
              sourceName: 'Imported Record',
              sourceUrl: mlaSourceUrl,
            }
          : undefined,
      attendance: {
        sessionsAttended: null,
        totalSessions: null,
        percent: parseOptionalNumber(raw.mlaAttendancePercent),
        stateAveragePercent: null,
        questionsAsked: parseOptionalNumber(raw.mlaQuestionsAsked),
        debatesParticipated: null,
        privateMemberBills: null,
        benchmarkNoteEn: 'Loaded from user-imported dataset.',
        benchmarkNoteGu: 'વપરાશકર્તા દ્વારા આયાત કરેલ ડેટા.',
        sourceName: 'Imported Record',
        sourceUrl: mlaSourceUrl,
      },
      funds: {
        scheme: 'MLALAD',
        annualAllocationCr: parseOptionalNumber(raw.mlaAllocatedCr) ?? 2.5,
        totalAllocatedCr: parseOptionalNumber(raw.mlaAllocatedCr),
        recommendedCr: parseOptionalNumber(raw.mlaAllocatedCr),
        releasedCr: parseOptionalNumber(raw.mlaSpentCr),
        spentCr: parseOptionalNumber(raw.mlaSpentCr),
        utilizationNoteEn: 'Figures imported locally from user-provided file.',
        utilizationNoteGu: 'વપરાશકર્તાની ફાઇલમાંથી સ્થાનિક રીતે આયાત કરેલા આંકડા.',
        stateBenchmarkPercent: 67,
        stateBenchmarkLabelEn: 'ADR 2017–22 statewide spent share (67%)',
        stateBenchmarkLabelGu: 'ADR ૨૦૧૭–૨૨ રાજ્યવ્યાપી વપરાશ (67%)',
        sourceName: 'Imported Record',
        sourceUrl: mlaSourceUrl,
        projects,
      },
      affidavit: {
        electionYear: 2022,
        previousElectionYear: parseOptionalNumber(raw.mlaPrevAssetsCr) !== null ? 2017 : null,
        netAssetsCr: parseOptionalNumber(raw.mlaNetAssetsCr),
        previousNetAssetsCr: parseOptionalNumber(raw.mlaPrevAssetsCr),
        liabilitiesCr: parseOptionalNumber(raw.mlaLiabilitiesCr),
        annualIncomeLakhs: parseOptionalNumber(raw.mlaIncomeLakhs),
        educationEn: String(raw.mlaEducation ?? 'Not specified in import').trim(),
        educationGu: String(raw.mlaEducation ?? 'આયાતમાં ઉલ્લેખિત નથી').trim(),
        professionEn: String(raw.mlaProfession ?? '').trim() || undefined,
        professionGu: String(raw.mlaProfession ?? '').trim() || undefined,
        campaignSpendingLakhs: parseOptionalNumber(raw.mlaSpendingLakhs),
        spendingLimitLakhs: 40,
        criminalCasesDeclared:
          parseOptionalNumber(raw.mlaCriminalCases) !== null
            ? Math.floor(parseOptionalNumber(raw.mlaCriminalCases) as number)
            : null,
        criminalCases: [],
        sourceName: 'Imported Affidavit',
        sourceUrl: mlaSourceUrl,
        eciPortalUrl: 'https://affidavit.eci.gov.in/',
        eCourtsUrl: 'https://services.ecourts.gov.in/',
      },
      lastVerified: 'Imported CSV/JSON',
    },
    mp: {
      kind: 'MP',
      nameEn: mpNameEn,
      nameGu: String(raw.mpNameGu ?? mpNameEn).trim() || mpNameEn,
      party: String(raw.mpParty ?? 'IND').trim().slice(0, 16),
      term: '18th Lok Sabha (2024–2029)',
      attendance: {
        sessionsAttended: null,
        totalSessions: null,
        percent: parseOptionalNumber(raw.mpAttendancePercent),
        stateAveragePercent: null,
        questionsAsked: parseOptionalNumber(raw.mpQuestionsAsked),
        debatesParticipated: null,
        privateMemberBills: null,
        benchmarkNoteEn: 'Loaded from user-imported dataset.',
        benchmarkNoteGu: 'વપરાશકર્તા દ્વારા આયાત કરેલ ડેટા.',
        sourceName: 'Imported Record',
        sourceUrl: mpSourceUrl,
      },
      funds: {
        scheme: 'MPLADS',
        annualAllocationCr: parseOptionalNumber(raw.mpAllocatedCr) ?? 5,
        totalAllocatedCr: parseOptionalNumber(raw.mpAllocatedCr),
        recommendedCr: parseOptionalNumber(raw.mpAllocatedCr),
        releasedCr: parseOptionalNumber(raw.mpSpentCr),
        spentCr: parseOptionalNumber(raw.mpSpentCr),
        utilizationNoteEn: 'Figures imported locally from user-provided file.',
        utilizationNoteGu: 'વપરાશકર્તાની ફાઇલમાંથી સ્થાનિક રીતે આયાત કરેલા આંકડા.',
        stateBenchmarkPercent: null,
        stateBenchmarkLabelEn: 'MoSPI MPLADS portal',
        stateBenchmarkLabelGu: 'MoSPI MPLADS પોર્ટલ',
        sourceName: 'Imported Record',
        sourceUrl: mpSourceUrl,
        projects: [],
      },
      affidavit: {
        electionYear: 2024,
        previousElectionYear: parseOptionalNumber(raw.mpPrevAssetsCr) !== null ? 2019 : null,
        netAssetsCr: parseOptionalNumber(raw.mpNetAssetsCr),
        previousNetAssetsCr: parseOptionalNumber(raw.mpPrevAssetsCr),
        liabilitiesCr: parseOptionalNumber(raw.mpLiabilitiesCr),
        annualIncomeLakhs: parseOptionalNumber(raw.mpIncomeLakhs),
        educationEn: String(raw.mpEducation ?? 'Not specified in import').trim(),
        educationGu: String(raw.mpEducation ?? 'આયાતમાં ઉલ્લેખિત નથી').trim(),
        professionEn: String(raw.mpProfession ?? '').trim() || undefined,
        professionGu: String(raw.mpProfession ?? '').trim() || undefined,
        campaignSpendingLakhs: parseOptionalNumber(raw.mpSpendingLakhs),
        spendingLimitLakhs: 95,
        criminalCasesDeclared:
          parseOptionalNumber(raw.mpCriminalCases) !== null
            ? Math.floor(parseOptionalNumber(raw.mpCriminalCases) as number)
            : null,
        criminalCases: [],
        sourceName: 'Imported Affidavit',
        sourceUrl: mpSourceUrl,
        eciPortalUrl: 'https://affidavit.eci.gov.in/',
        eCourtsUrl: 'https://services.ecourts.gov.in/',
      },
      lastVerified: 'Imported CSV/JSON',
    },
    dataOrigin: 'imported',
  };

  return { record };
}

export function parseImportFileContent(fileName: string, content: string): ImportParseResult {
  const validRecords: ConstituencyRecord[] = [];
  const errors: string[] = [];
  const lower = fileName.toLowerCase();

  try {
    if (lower.endsWith('.json')) {
      const parsed: unknown = JSON.parse(content);
      const rows = Array.isArray(parsed) ? parsed : [parsed];
      rows.forEach((row, idx) => {
        if (typeof row !== 'object' || row === null) {
          errors.push(`Row ${idx + 1}: Expected a JSON object.`);
          return;
        }
        const result = rowToConstituency(row as Record<string, unknown>, `Row ${idx + 1}`);
        if (result.record) validRecords.push(result.record);
        else if (result.error) errors.push(result.error);
      });
    } else if (lower.endsWith('.csv')) {
      const lines = content
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0);
      if (lines.length < 2) {
        return { validRecords: [], errors: ['CSV file must contain a header row and at least one data row.'] };
      }
      const headers = parseCsvLine(lines[0]);
      for (let i = 1; i < lines.length; i += 1) {
        const cells = parseCsvLine(lines[i]);
        const raw: Record<string, unknown> = {};
        headers.forEach((h, colIdx) => {
          raw[h] = cells[colIdx] ?? '';
        });
        const result = rowToConstituency(raw, `Row ${i}`);
        if (result.record) validRecords.push(result.record);
        else if (result.error) errors.push(result.error);
      }
    } else {
      return { validRecords: [], errors: ['Unsupported file type. Please upload a .csv or .json file.'] };
    }
  } catch (err) {
    errors.push(
      `Could not parse file: ${err instanceof Error ? err.message : 'Invalid format.'}`,
    );
  }

  return { validRecords, errors };
}

export function loadImportedSeats(): ConstituencyRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveImportedSeats(seats: ConstituencyRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seats));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearImportedSeats(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function mergeConstituencies(
  seedSeats: ConstituencyRecord[],
  importedSeats: ConstituencyRecord[],
): ConstituencyRecord[] {
  const byId = new Map<string, ConstituencyRecord>();
  seedSeats.forEach((s) => byId.set(s.id, s));
  importedSeats.forEach((s) => byId.set(s.id, s));
  return Array.from(byId.values()).sort((a, b) => a.acNumber - b.acNumber);
}

export function triggerDownload(fileName: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
