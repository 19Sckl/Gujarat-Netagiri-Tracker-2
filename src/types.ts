/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Language = 'en' | 'gu';

export type ViewMode = 'lookup' | 'compare' | 'roles' | 'rti' | 'import';

export type RepresentativeKind = 'MLA' | 'MP';

export type ProjectCategory =
  | 'Roads'
  | 'Water'
  | 'Community'
  | 'Health'
  | 'Education'
  | 'Sanitation'
  | 'General';

export type ProjectStatus = 'Completed' | 'In Progress' | 'Pending';

export type RtiStatus = 'submitted' | 'under_review' | 'verified' | 'rejected';

export type RtiUpdateType =
  | 'Fund Figure'
  | 'Project Status'
  | 'Attendance Record'
  | 'Development Work'
  | 'Criminal Case Record';

export interface ProjectRecord {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'General'>;
  amountLakhs: number;
  status: ProjectStatus;
  year: string;
  sourceType: 'Official' | 'RTI Verified' | 'Imported' | 'Public Record';
  schemeTag?: 'MPLADS' | 'MLALAD' | 'State / Municipal Work';
  scopeLabel?: 'local' | 'municipal_share' | 'district_share';
  sourceUrl?: string;
}

export interface CriminalCaseRecord {
  id: string;
  timeframe: 'current' | 'past';
  status:
    | 'Pending'
    | 'Charges Framed'
    | 'Disposed - Acquitted'
    | 'Disposed - Convicted'
    | 'Disposed - Quashed'
    | 'Disposed - Dismissed';
  sections: string[];
  summaryEn: string;
  summaryGu: string;
  courtOrStation?: string;
  caseYear?: string;
  outcomeNoteEn?: string;
  outcomeNoteGu?: string;
  sourceUrl: string;
}

export interface ElectionResultRecord {
  electionYear: number;
  winnerVotes?: number;
  runnerUpName: string;
  runnerUpParty: string;
  marginVotes: number;
  voteSharePercent?: number;
  runnerUpVoteSharePercent?: number;
  turnoutPercent: number;
  stateAverageTurnoutPercent: number;
  sourceName: string;
  sourceUrl: string;
}

export interface TermHistoryItem {
  term: string;
  roleEn: string;
  roleGu: string;
  party: string;
  noteEn?: string;
  noteGu?: string;
}

export interface CivicContactLink {
  labelEn: string;
  labelGu: string;
  url: string;
  category: 'Grievance' | 'Municipal' | 'Legislature' | 'Records';
}

export interface AttendanceRecord {
  sessionsAttended: number | null;
  totalSessions: number | null;
  percent: number | null;
  stateAveragePercent: number | null;
  questionsAsked: number | null;
  debatesParticipated: number | null;
  privateMemberBills: number | null;
  benchmarkNoteEn: string;
  benchmarkNoteGu: string;
  freshnessNoteEn?: string;
  freshnessNoteGu?: string;
  statusKind?: 'reported' | 'exempt' | 'post_cutoff' | 'ls_single_day' | 'pending';
  divisionNo?: number;
  singleDaySigned?: boolean;
  sourceName: string;
  sourceUrl: string;
}

export interface FundRecord {
  scheme: 'MLALAD' | 'MPLADS';
  annualAllocationCr: number;
  totalAllocatedCr: number | null;
  recommendedCr: number | null;
  releasedCr: number | null;
  spentCr: number | null;
  worksRecommended?: number | null;
  worksSanctioned?: number | null;
  worksCompleted?: number | null;
  mirrorSourceName?: string;
  sourceSyncedAt?: string;
  sourceScopeNoteEn?: string;
  sourceScopeNoteGu?: string;
  utilizationNoteEn: string;
  utilizationNoteGu: string;
  stateBenchmarkPercent: number | null;
  stateBenchmarkLabelEn: string;
  stateBenchmarkLabelGu: string;
  sourceName: string;
  sourceUrl: string;
  projects: ProjectRecord[];
}

export interface AffidavitRecord {
  electionYear: number;
  previousElectionYear: number | null;
  netAssetsCr: number | null;
  previousNetAssetsCr: number | null;
  liabilitiesCr: number | null;
  annualIncomeLakhs?: number | null;
  educationEn: string;
  educationGu: string;
  professionEn?: string;
  professionGu?: string;
  campaignSpendingLakhs?: number | null;
  spendingLimitLakhs: number;
  criminalCasesDeclared: number | null;
  criminalCaseNoteEn?: string;
  criminalCaseNoteGu?: string;
  criminalCases?: CriminalCaseRecord[];
  sourceName: string;
  sourceUrl: string;
  previousSourceUrl?: string;
  eciPortalUrl: string;
  eCourtsUrl: string;
}

export interface RepresentativeProfile {
  kind: RepresentativeKind;
  nameEn: string;
  nameGu: string;
  party: string;
  term: string;
  roleNoteEn?: string;
  roleNoteGu?: string;
  electionResult?: ElectionResultRecord;
  attendance: AttendanceRecord;
  funds: FundRecord;
  affidavit: AffidavitRecord;
  termHistory?: TermHistoryItem[];
  contactLinks?: CivicContactLink[];
  lastVerified: string;
}

export interface ConstituencyRecord {
  id: string;
  acNumber: number;
  nameEn: string;
  nameGu: string;
  city: string;
  cityGu: string;
  district: string;
  districtGu: string;
  reservedCategory: 'General' | 'SC' | 'ST';
  pinCodes: string[];
  lokSabhaNameEn: string;
  lokSabhaNameGu: string;
  civicLinks?: CivicContactLink[];
  mla: RepresentativeProfile;
  mp: RepresentativeProfile;
  dataOrigin: 'verified_detailed' | 'verified_directory' | 'imported';
}

export interface RtiUpdateRecord {
  id: string;
  constituencyId: string;
  constituencyName: string;
  representativeType: RepresentativeKind;
  financialYear: string;
  updateType: RtiUpdateType;
  projectTitle: string;
  projectCategory: ProjectCategory;
  sanctionedAmountLakhs: number;
  spentAmountLakhs: number;
  summary: string;
  sourceUrl: string;
  rtiReferenceNumber: string;
  status: RtiStatus;
  submittedByUid: string;
  submitterDisplayName: string;
  reviewerNote: string;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  updatedAt?: { seconds: number; nanoseconds: number } | null;
}

/**
 * Validation constants mirrored verbatim from firebase-blueprint.json
 * and enforced identically in firestore.rules.
 */
export const RTI_VALIDATION = {
  constituencyIdPattern: /^[a-z0-9-]+$/,
  constituencyIdMin: 2,
  constituencyIdMax: 64,
  constituencyNameMin: 2,
  constituencyNameMax: 100,
  financialYearPattern: /^[0-9]{4}(-[0-9]{2,4})?$/,
  financialYearMin: 4,
  financialYearMax: 16,
  projectTitleMax: 140,
  summaryMin: 10,
  summaryMax: 800,
  sourceUrlPattern: /^https?:\/\/.+/,
  sourceUrlMin: 10,
  sourceUrlMax: 300,
  rtiReferenceMax: 80,
  submitterDisplayNameMax: 80,
  reviewerNoteMax: 300,
  amountMin: 0,
  amountMax: 50000,
} as const;
