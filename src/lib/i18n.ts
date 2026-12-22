/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Language } from '../types';

export interface TranslationDictionary {
  brandTitle: string;
  brandSubtitle: string;
  navLookup: string;
  navCompare: string;
  navRoles: string;
  navRti: string;
  navImport: string;
  langToggleLabel: string;
  heroKicker: string;
  heroTitle: string;
  heroDescription: string;
  searchPlaceholder: string;
  searchButton: string;
  searchNoResults: string;
  searchNoResultsHint: string;
  quickPicksHeading: string;
  quickPicksNote: string;
  allDistricts: string;
  allParties: string;
  allCategories: string;
  filterDetailedOnly: string;
  filterAll182: string;
  expandAll: string;
  collapseAll: string;
  seatsSuffix: string;
  statewideReferenceTitle: string;
  mlaAnnualFundLabel: string;
  mlaAnnualFundValue: string;
  mlaAnnualFundNote: string;
  mpAnnualFundLabel: string;
  mpAnnualFundValue: string;
  mpAnnualFundNote: string;
  assemblySittingsLabel: string;
  assemblySittingsValue: string;
  assemblySittingsNote: string;
  adrUnspentLabel: string;
  adrUnspentValue: string;
  adrUnspentNote: string;
  backToSearch: string;
  constituencySummaryPrefix: string;
  lokSabhaLabel: string;
  pinCodesLabel: string;
  submitRtiAction: string;
  compareThisSeat: string;
  stateMlaLabel: string;
  lokSabhaMpLabel: string;
  electionResultSection: string;
  marginLabel: string;
  runnerUpLabel: string;
  turnoutLabel: string;
  stateTurnoutAvg: string;
  voteShareLabel: string;
  attendanceSection: string;
  sessionAttendance: string;
  stateAverage: string;
  questionsAsked: string;
  debatesLabel: string;
  privateBillsLabel: string;
  pendingPortalImport: string;
  pendingAttendanceHint: string;
  fundsSection: string;
  allocatedLabel: string;
  recommendedLabel: string;
  releasedLabel: string;
  spentLabel: string;
  pendingFundHint: string;
  projectsHeading: string;
  filterAll: string;
  filterRoads: string;
  filterWater: string;
  filterCommunity: string;
  filterHealth: string;
  filterEducation: string;
  filterSanitation: string;
  statusAll: string;
  statusCompleted: string;
  statusInProgress: string;
  statusPending: string;
  noProjectsTitle: string;
  noProjectsDesc: string;
  affidavitSection: string;
  declaredAssetsLabel: string;
  previousAssetsLabel: string;
  assetChangeLabel: string;
  liabilitiesLabel: string;
  incomeLabel: string;
  professionLabel: string;
  educationLabel: string;
  campaignSpendingLabel: string;
  eciLimitLabel: string;
  criminalCasesLabel: string;
  noCasesDeclared: string;
  casesDeclaredSuffix: string;
  pendingVerifyCount: string;
  viewCasesDropdown: string;
  hideCasesDropdown: string;
  currentChargesHeading: string;
  pastChargesHeading: string;
  noCurrentCasesListed: string;
  noPastCasesListed: string;
  presumptionNotice: string;
  viewMyNeta: string;
  viewEciPortal: string;
  viewECourts: string;
  termHistorySection: string;
  contactPortalsSection: string;
  sourceLabel: string;
  lastVerifiedLabel: string;
  compareHeading: string;
  compareDescription: string;
  seatALabel: string;
  seatBLabel: string;
  metricColumn: string;
  compareSectionMla: string;
  compareSectionMp: string;
  rolesHeading: string;
  rolesDescription: string;
  rolesTermLabel: string;
  rolesFundLabel: string;
  rolesDutiesLabel: string;
  rolesPortalLabel: string;
  rolesQuickExamplesTitle: string;
  rtiHeading: string;
  rtiDescription: string;
  signInToSubmit: string;
  signOut: string;
  signedInAs: string;
  newRtiUpdate: string;
  filterStatusAll: string;
  filterStatusSubmitted: string;
  filterStatusUnderReview: string;
  filterStatusVerified: string;
  filterStatusRejected: string;
  filterConstituencyAll: string;
  rtiLoading: string;
  rtiEmptyTitle: string;
  rtiEmptyDesc: string;
  rtiFormTitle: string;
  rtiFormConstituency: string;
  rtiFormRepType: string;
  rtiFormYear: string;
  rtiFormUpdateType: string;
  rtiFormProjectTitle: string;
  rtiFormCategory: string;
  rtiFormSanctioned: string;
  rtiFormSpent: string;
  rtiFormRefNumber: string;
  rtiFormSourceUrl: string;
  rtiFormSummary: string;
  rtiFormSubmit: string;
  rtiFormCancel: string;
  rtiModeratorNote: string;
  rtiApprove: string;
  rtiMarkReview: string;
  rtiReject: string;
  rtiDelete: string;
  rtiSubmittedToast: string;
  rtiVerifyPrompt: string;
  importHeading: string;
  importDescription: string;
  downloadCsvTemplate: string;
  downloadJsonTemplate: string;
  uploadPromptTitle: string;
  uploadPromptDesc: string;
  chooseFile: string;
  resetSeedData: string;
  importedCountLabel: string;
  validRowsLabel: string;
  skippedRowsLabel: string;
  applyImportButton: string;
  clearPreviewButton: string;
  schemaTitle: string;
  activeDirectoryTitle: string;
  footerNote: string;
  footerSourcesLabel: string;
  toastImported: string;
  toastReset: string;
  toastError: string;
  neutralityNote: string;
  rtiDataAttached: string;
  lakhsUnit: string;
  croreUnit: string;
}

const en: TranslationDictionary = {
  brandTitle: 'Gujarat Netagiri Tracker',
  brandSubtitle: 'Public Legislative & Fund Record',
  navLookup: 'Lookup',
  navCompare: 'Compare',
  navRoles: 'Role Guide',
  navRti: 'RTI Updates',
  navImport: 'Data Import',
  langToggleLabel: 'ગુજરાતી',
  heroKicker: 'All 182 Assembly Seats · 26 Lok Sabha Seats · 34 Districts · Updated Dec 22, 2026',
  heroTitle: 'Public records for every Gujarat MLA and MP, cited to official sources.',
  heroDescription:
    'Browse all 182 Gujarat Assembly constituencies across 34 districts (including Vav-Tharad) or search by PIN code, AC number, city, or representative to review election mandates, by-elections through 2026, affidavit assets, criminal cases, development works, and civic grievance portals.',
  searchPlaceholder: 'Search PIN (380009), AC number (41), city, district, MLA, MP, or seat',
  searchButton: 'View Record',
  searchNoResults: 'No matching constituency found.',
  searchNoResultsHint:
    'Try searching by AC number (1–182), district name (e.g., Kachchh, Vav-Tharad, Surat, Rajkot), or representative name.',
  quickPicksHeading: 'All 182 constituencies by district',
  quickPicksNote: 'Select any of Gujarat’s 34 districts to inspect its Assembly seats, by-election updates, and Lok Sabha MP',
  allDistricts: 'All 34 Districts',
  allParties: 'All Parties',
  allCategories: 'All Seats',
  filterDetailedOnly: 'Affidavit + Case Profiles ({count})',
  filterAll182: 'All 182 Seats',
  expandAll: 'Expand all',
  collapseAll: 'Collapse all',
  seatsSuffix: 'seats',
  statewideReferenceTitle: 'Official Gujarat reference benchmarks (as of Dec 22, 2026)',
  mlaAnnualFundLabel: 'MLALAD annual allocation',
  mlaAnnualFundValue: '₹2.50 Cr',
  mlaAnnualFundNote: 'Increased from ₹1.50 Cr effective April 2025 (FY 2025–26); ₹50L earmarked for water conservation.',
  mpAnnualFundLabel: 'MPLADS annual entitlement',
  mpAnnualFundValue: '₹5.00 Cr',
  mpAnnualFundNote: 'Per Lok Sabha MP annually under MoSPI eSAKSHI guidelines.',
  assemblySittingsLabel: 'Gujarat Assembly turnout (2022)',
  assemblySittingsValue: '64.33%',
  assemblySittingsNote: 'Official ECI final statewide voter turnout across 182 constituencies.',
  adrUnspentLabel: 'ADR 2017–22 MLALAD spent',
  adrUnspentValue: '67% spent',
  adrUnspentNote: 'Of ₹1,004 Cr sanctioned statewide; ~32% (₹325+ Cr) remained unspent (ADR/MAGP).',
  backToSearch: 'All 182 constituencies',
  constituencySummaryPrefix: 'AC',
  lokSabhaLabel: 'Lok Sabha',
  pinCodesLabel: 'PIN codes',
  submitRtiAction: 'Submit RTI Update',
  compareThisSeat: 'Compare Seat',
  stateMlaLabel: 'State MLA · 15th Gujarat Assembly',
  lokSabhaMpLabel: 'Lok Sabha MP · 18th Parliament',
  electionResultSection: 'Election result & mandate',
  marginLabel: 'Winning margin',
  runnerUpLabel: 'Runner-up',
  turnoutLabel: 'Voter turnout',
  stateTurnoutAvg: 'State avg',
  voteShareLabel: 'Vote share',
  attendanceSection: 'Attendance & participation',
  sessionAttendance: 'Session attendance',
  stateAverage: 'Reference average',
  questionsAsked: 'Questions asked',
  debatesLabel: 'Debates',
  privateBillsLabel: 'Private bills',
  pendingPortalImport: 'Pending official portal import',
  pendingAttendanceHint:
    'Attendance and question totals remain blank until imported via PRS CSV/JSON or a cited RTI update, preventing unverified figures for real representatives.',
  fundsSection: 'Local development works & funds',
  allocatedLabel: 'Allocated',
  recommendedLabel: 'Recommended',
  releasedLabel: 'Released',
  spentLabel: 'Actual expenditure',
  pendingFundHint:
    'Constituency-level fund totals are pending official portal import. Use the official links below or submit a District Planning Board RTI reply.',
  projectsHeading: 'Development works list',
  filterAll: 'All',
  filterRoads: 'Roads',
  filterWater: 'Water',
  filterCommunity: 'Community',
  filterHealth: 'Health',
  filterEducation: 'Education',
  filterSanitation: 'Sanitation',
  statusAll: 'All statuses',
  statusCompleted: 'Completed',
  statusInProgress: 'In Progress',
  statusPending: 'Pending',
  noProjectsTitle: 'No project entries recorded yet',
  noProjectsDesc:
    'Verified RTI development works and CSV/JSON imports for this seat appear here automatically.',
  affidavitSection: 'Sworn affidavit & criminal record',
  declaredAssetsLabel: 'Declared assets',
  previousAssetsLabel: 'Previous election',
  assetChangeLabel: 'Change',
  liabilitiesLabel: 'Liabilities',
  incomeLabel: 'Annual income (ITR)',
  professionLabel: 'Declared profession',
  educationLabel: 'Education',
  campaignSpendingLabel: 'Campaign spending',
  eciLimitLabel: 'ECI limit',
  criminalCasesLabel: 'Declared criminal cases',
  noCasesDeclared: '0 cases declared',
  casesDeclaredSuffix: 'declared',
  pendingVerifyCount: 'Affidavit archive',
  viewCasesDropdown: 'View charges',
  hideCasesDropdown: 'Hide charges',
  currentChargesHeading: 'Current / pending charges',
  pastChargesHeading: 'Past / disposed cases & outcomes',
  noCurrentCasesListed:
    'No itemized pending charges attached in this summary. Official filings are linked below.',
  noPastCasesListed:
    'No past disposed cases recorded in this summary.',
  presumptionNotice:
    'Legal note: Pending criminal cases declared in ECI affidavits represent allegations or ongoing court proceedings. Individuals are presumed innocent unless proven guilty by a court of law.',
  viewMyNeta: 'MyNeta record',
  viewEciPortal: 'ECI Affidavit',
  viewECourts: 'eCourts India',
  termHistorySection: 'Term history & party timeline',
  contactPortalsSection: 'Public contact & grievance portals',
  sourceLabel: 'Source',
  lastVerifiedLabel: 'Checked',
  compareHeading: 'Compare any two constituencies',
  compareDescription:
    'Select any two of the 182 Gujarat constituencies to inspect verified election margins, affidavits, declared criminal cases, spending limits, and fund figures side-by-side.',
  seatALabel: 'Constituency A',
  seatBLabel: 'Constituency B',
  metricColumn: 'Metric',
  compareSectionMla: 'State MLA comparison',
  compareSectionMp: 'Lok Sabha MP comparison',
  rolesHeading: 'Who handles what? Civic role guide',
  rolesDescription:
    'Before holding an elected official accountable for a local issue, check which tier of government is legally responsible for it and which official portal handles complaints.',
  rolesTermLabel: 'Term',
  rolesFundLabel: 'Discretionary fund',
  rolesDutiesLabel: 'Core responsibilities',
  rolesPortalLabel: 'Official portal',
  rolesQuickExamplesTitle: 'Everyday examples across Gujarat',
  rtiHeading: 'Citizen RTI & MLALAD updates',
  rtiDescription:
    'Help close Gujarat’s public data gap. Authenticated citizens may contribute source-cited MLALAD figures, local development works, attendance records, or verified court case outcomes.',
  signInToSubmit: 'Sign in with Google to submit',
  signOut: 'Sign out',
  signedInAs: 'Signed in as',
  newRtiUpdate: 'New RTI Update',
  filterStatusAll: 'All',
  filterStatusSubmitted: 'Submitted',
  filterStatusUnderReview: 'Under Review',
  filterStatusVerified: 'Verified',
  filterStatusRejected: 'Rejected',
  filterConstituencyAll: 'All 182 constituencies',
  rtiLoading: 'Loading citizen RTI ledger...',
  rtiEmptyTitle: 'No RTI updates match this filter',
  rtiEmptyDesc:
    'Be the first to share a sourced District Planning Board reply, MPLADS work, or court case update.',
  rtiFormTitle: 'Submit a source-cited public record update',
  rtiFormConstituency: 'Constituency',
  rtiFormRepType: 'Representative',
  rtiFormYear: 'Financial / case year (e.g., 2024-25)',
  rtiFormUpdateType: 'Record category',
  rtiFormProjectTitle: 'Project or case title (optional)',
  rtiFormCategory: 'Sector',
  rtiFormSanctioned: 'Sanctioned amount (₹ Lakhs)',
  rtiFormSpent: 'Actual spent (₹ Lakhs)',
  rtiFormRefNumber: 'RTI / FIR / memo ref (optional)',
  rtiFormSourceUrl: 'Official source URL (https://)',
  rtiFormSummary: 'Neutral factual summary',
  rtiFormSubmit: 'Submit for Review',
  rtiFormCancel: 'Cancel',
  rtiModeratorNote: 'Reviewer note',
  rtiApprove: 'Mark Verified',
  rtiMarkReview: 'Under Review',
  rtiReject: 'Reject',
  rtiDelete: 'Delete',
  rtiSubmittedToast: 'RTI update submitted to the shared database for review.',
  rtiVerifyPrompt: 'Verified email via Google Sign-In is required to submit updates.',
  importHeading: 'Dataset directory & CSV / JSON import',
  importDescription:
    'All 182 Gujarat Assembly constituencies are pre-loaded with official names, districts, Lok Sabha mappings, and winning MLAs/MPs. Upload a CSV or JSON file anytime to overlay detailed attendance, funds, projects, or affidavit records.',
  downloadCsvTemplate: 'Download CSV Template',
  downloadJsonTemplate: 'Download JSON Template',
  uploadPromptTitle: 'Upload detailed constituency records',
  uploadPromptDesc: 'Accepts UTF-8 .csv or .json files matching the expanded 182-seat schema.',
  chooseFile: 'Choose File',
  resetSeedData: 'Clear Imported Overlay',
  importedCountLabel: 'Active seats loaded',
  validRowsLabel: 'Valid rows parsed',
  skippedRowsLabel: 'Rows skipped',
  applyImportButton: 'Apply Imported Data',
  clearPreviewButton: 'Discard Preview',
  schemaTitle: 'Core import columns',
  activeDirectoryTitle: 'Loaded constituency directory',
  footerNote:
    'Gujarat Netagiri Tracker presents raw public data attributed strictly to official portals without assigning partisan grades, rankings, or subjective scores.',
  footerSourcesLabel: 'Primary public sources',
  toastImported: 'Constituency dataset updated locally.',
  toastReset: 'Imported overlay cleared; showing verified default directory.',
  toastError: 'Action could not be completed. Please check the inputs and try again.',
  neutralityNote:
    'Every figure is attributed strictly to official ECI filings (via MyNeta/ADR), PRS India, MoSPI MPLADS, and cited public reports. Pending fields remain blank until verified or imported.',
  rtiDataAttached: 'Community RTI entries linked',
  lakhsUnit: 'L',
  croreUnit: 'Cr',
};

const gu: TranslationDictionary = {
  brandTitle: 'ગુજરાત નેતાગીરી ટ્રેકર',
  brandSubtitle: 'જાહેર વિધાનસભા અને ફંડ રેકોર્ડ',
  navLookup: 'શોધો',
  navCompare: 'તુલના',
  navRoles: 'જવાબદારી માર્ગદર્શિકા',
  navRti: 'RTI અપડેટ્સ',
  navImport: 'ડેટા આયાત',
  langToggleLabel: 'English',
  heroKicker: 'તમામ ૧૮૨ વિધાનસભા બેઠકો · ૨૬ લોકસભા બેઠકો · ૩૪ જિલ્લાઓ · અપડેટ: ૨૨ ડિસેમ્બર ૨૦૨૬',
  heroTitle: 'ગુજરાતના દરેક ધારાસભ્ય અને સાંસદના સત્તાવાર સ્ત્રોત આધારિત જાહેર રેકોર્ડ.',
  heroDescription:
    'તમામ ૧૮૨ ગુજરાત વિધાનસભા મતવિસ્તારો ૩૪ જિલ્લાઓ (વાવ-થરાદ સહિત) મુજબ જુઓ અથવા પિન કોડ, બેઠક નંબર કે પ્રતિનિધિથી શોધીને ૨૦૨૬ સુધીની પેટા-ચૂંટણીઓ, સંપત્તિ, ફોજદારી કેસોની યાદી, વિકાસ કાર્યો અને ફરિયાદ પોર્ટલ તપાસો.',
  searchPlaceholder: 'પિન કોડ (380009), બેઠક નંબર (41), જિલ્લો, ધારાસભ્ય કે સાંસદ લખો',
  searchButton: 'રેકોર્ડ જુઓ',
  searchNoResults: 'કોઈ મેળ ખાતો મતવિસ્તાર મળ્યો નથી.',
  searchNoResultsHint:
    'બેઠક નંબર (1–182), જિલ્લાનું નામ (દા.ત. કચ્છ, વાવ-થરાદ, સુરત, રાજકોટ) અથવા પ્રતિનિધિના નામથી શોધી જુઓ.',
  quickPicksHeading: 'જિલ્લા મુજબ તમામ ૧૮૨ મતવિસ્તારો',
  quickPicksNote: 'ગુજરાતના ૩૪માંથી કોઈપણ જિલ્લો પસંદ કરી તેની વિધાનસભા બેઠકો, પેટા-ચૂંટણી અપડેટ્સ અને લોકસભા સાંસદ જુઓ',
  allDistricts: 'બધા ૩૪ જિલ્લાઓ',
  allParties: 'બધા પક્ષો',
  allCategories: 'બધી બેઠકો',
  filterDetailedOnly: 'સોગંદનામું + કેસ વિગત ({count})',
  filterAll182: 'તમામ ૧૮૨ બેઠકો',
  expandAll: 'બધું ખોલો',
  collapseAll: 'બધું બંધ કરો',
  seatsSuffix: 'બેઠકો',
  statewideReferenceTitle: 'ગુજરાત સત્તાવાર સંદર્ભ માપદંડો (૨૨ ડિસેમ્બર ૨૦૨૬ મુજબ)',
  mlaAnnualFundLabel: 'MLALAD વાર્ષિક ફાળવણી',
  mlaAnnualFundValue: '₹2.50 Cr',
  mlaAnnualFundNote: 'એપ્રિલ ૨૦૨૫થી ₹1.50 કરોડથી વધારી ₹2.50 કરોડ કરાઈ; વધારામાંથી ₹50 લાખ જળસંચય માટે ફરજિયાત.',
  mpAnnualFundLabel: 'MPLADS વાર્ષિક હક',
  mpAnnualFundValue: '₹5.00 Cr',
  mpAnnualFundNote: 'MoSPI eSAKSHI હેઠળ પ્રતિ લોકસભા સાંસદ વાર્ષિક.',
  assemblySittingsLabel: 'ગુજરાત મતદાન (૨૦૨૨)',
  assemblySittingsValue: '64.33%',
  assemblySittingsNote: 'ECI ના આખરી આંકડા મુજબ ૧૮૨ બેઠકો પર રાજ્યવ્યાપી સરેરાશ મતદાન.',
  adrUnspentLabel: 'ADR ૨૦૧૭–૨૨ ફંડ વપરાશ',
  adrUnspentValue: '67% વપરાશ',
  adrUnspentNote: 'મંજૂર ₹1,004 કરોડમાંથી અંદાજે ~32% (₹325+ કરોડ) વણવપરાયેલ રહ્યા (ADR/MAGP).',
  backToSearch: 'તમામ ૧૮૨ મતવિસ્તારો',
  constituencySummaryPrefix: 'બેઠક',
  lokSabhaLabel: 'લોકસભા',
  pinCodesLabel: 'પિન કોડ',
  submitRtiAction: 'RTI અપડેટ મોકલો',
  compareThisSeat: 'તુલના કરો',
  stateMlaLabel: 'રાજ્ય ધારાસભ્ય · ૧૫મી ગુજરાત વિધાનસભા',
  lokSabhaMpLabel: 'લોકસભા સાંસદ · ૧૮મી સંસદ',
  electionResultSection: 'ચૂંટણી પરિણામ અને જનાદેશ',
  marginLabel: 'જીતનું અંતર',
  runnerUpLabel: 'બીજા ક્રમના ઉમેદવાર',
  turnoutLabel: 'મતદાન ટકાવારી',
  stateTurnoutAvg: 'રાજ્ય સરેરાશ',
  voteShareLabel: 'મત હિસ્સો',
  attendanceSection: 'હાજરી અને સહભાગિતા',
  sessionAttendance: 'સત્ર હાજરી',
  stateAverage: 'સંદર્ભ સરેરાશ',
  questionsAsked: 'પૂછેલા પ્રશ્નો',
  debatesLabel: 'ચર્ચાઓ',
  privateBillsLabel: 'ખાનગી બિલ',
  pendingPortalImport: 'સત્તાવાર પોર્ટલ આયાત બાકી',
  pendingAttendanceHint:
    'PRS CSV/JSON આયાત અથવા સ્ત્રોત આધારિત RTI અપડેટ ન થાય ત્યાં સુધી હાજરી અને પ્રશ્નોના આંકડા ખાલી રાખ્યા છે.',
  fundsSection: 'સ્થાનિક વિકાસ કાર્યો અને ફંડ',
  allocatedLabel: 'ફાળવેલ',
  recommendedLabel: 'ભલામણ કરેલ',
  releasedLabel: 'જાહેર કરેલ',
  spentLabel: 'ખરેખર ખર્ચ',
  pendingFundHint:
    'મતવિસ્તાર મુજબના ફંડ આંકડા આયાત માટે બાકી છે. નીચે આપેલી સત્તાવાર લિંક જુઓ અથવા RTI અપડેટ મોકલો.',
  projectsHeading: 'વિકાસ કાર્યોની યાદી',
  filterAll: 'બધા',
  filterRoads: 'રસ્તા',
  filterWater: 'પાણી',
  filterCommunity: 'સમુદાય ભવન',
  filterHealth: 'આરોગ્ય',
  filterEducation: 'શિક્ષણ',
  filterSanitation: 'સ્વચ્છતા',
  statusAll: 'બધી સ્થિતિ',
  statusCompleted: 'પૂર્ણ',
  statusInProgress: 'પ્રગતિમાં',
  statusPending: 'બાકી',
  noProjectsTitle: 'હજુ કોઈ પ્રોજેક્ટ નોંધાયેલ નથી',
  noProjectsDesc:
    'આ બેઠક માટે મોકલેલા ચકાસાયેલા RTI વિકાસ કાર્યો અને CSV/JSON આયાત અહીં આપમેળે દેખાશે.',
  affidavitSection: 'સોગંદનામું અને ફોજદારી રેકોર્ડ',
  declaredAssetsLabel: 'જાહેર કરેલી સંપત્તિ',
  previousAssetsLabel: 'અગાઉની ચૂંટણી',
  assetChangeLabel: 'ફેરફાર',
  liabilitiesLabel: 'દેવું / જવાબદારી',
  incomeLabel: 'વાર્ષિક આવક (ITR)',
  professionLabel: 'જાહેર કરેલો વ્યવસાય',
  educationLabel: 'શિક્ષણ',
  campaignSpendingLabel: 'ચૂંટણી ખર્ચ',
  eciLimitLabel: 'ECI મર્યાદા',
  criminalCasesLabel: 'જાહેર કરેલા ફોજદારી કેસ',
  noCasesDeclared: '0 કેસ જાહેર',
  casesDeclaredSuffix: 'જાહેર',
  pendingVerifyCount: 'સોગંદનામા આર્કાઇવ',
  viewCasesDropdown: 'આરોપો જુઓ',
  hideCasesDropdown: 'આરોપો છુપાવો',
  currentChargesHeading: 'હાલના / પડતર આરોપો',
  pastChargesHeading: 'અગાઉના / નિકાલ થયેલા કેસો અને પરિણામો',
  noCurrentCasesListed:
    'આ સારાંશમાં વિગતવાર પડતર આરોપો નોંધાયેલા નથી. સત્તાવાર દસ્તાવેજો નીચે જોડેલા છે.',
  noPastCasesListed:
    'આ સારાંશમાં કોઈ અગાઉના નિકાલ થયેલા કેસ નોંધાયેલ નથી.',
  presumptionNotice:
    'કાનૂની નોંધ: ECI સોગંદનામામાં જાહેર પડતર ફોજદારી કેસો આરોપ અથવા ચાલુ કોર્ટ કાર્યવાહી છે. અદાલત દ્વારા દોષિત ઠેરવ્યા વગર દરેક વ્યક્તિ નિર્દોષ ગણાય છે.',
  viewMyNeta: 'MyNeta રેકોર્ડ',
  viewEciPortal: 'ECI સોગંદનામું',
  viewECourts: 'eCourts India',
  termHistorySection: 'કાર્યકાળ અને પક્ષ ઇતિહાસ',
  contactPortalsSection: 'જાહેર સંપર્ક અને ફરિયાદ પોર્ટલ',
  sourceLabel: 'સ્ત્રોત',
  lastVerifiedLabel: 'ચકાસણી',
  compareHeading: 'કોઈપણ બે મતવિસ્તારોની તુલના કરો',
  compareDescription:
    'તમામ ૧૮૨ ગુજરાત બેઠકોમાંથી કોઈપણ બે પસંદ કરી જીતનું અંતર, સંપત્તિ, ફોજદારી કેસો, ખર્ચ મર્યાદા અને ફંડના આંકડા બાજુ-બાજુ જુઓ.',
  seatALabel: 'મતવિસ્તાર A',
  seatBLabel: 'મતવિસ્તાર B',
  metricColumn: 'માપદંડ',
  compareSectionMla: 'રાજ્ય ધારાસભ્ય તુલના',
  compareSectionMp: 'લોકસભા સાંસદ તુલના',
  rolesHeading: 'કોની શું જવાબદારી? નાગરિક માર્ગદર્શિકા',
  rolesDescription:
    'કોઈપણ સ્થાનિક સમસ્યા માટે પ્રતિનિધિને જવાબદાર ઠેરવતા પહેલા તપાસો કે કયા સ્તરની સરકાર તે કામ માટે કાનૂની રીતે જવાબદાર છે.',
  rolesTermLabel: 'મુદત',
  rolesFundLabel: 'વિકાસ ફંડ',
  rolesDutiesLabel: 'મુખ્ય જવાબદારીઓ',
  rolesPortalLabel: 'સત્તાવાર પોર્ટલ',
  rolesQuickExamplesTitle: 'ગુજરાતના રોજિંદા ઉદાહરણો',
  rtiHeading: 'નાગરિક RTI અને MLALAD અપડેટ્સ',
  rtiDescription:
    'ગુજરાતની જાહેર માહિતીની ખોટ પૂરવામાં મદદ કરો. પ્રમાણિત નાગરિકો MLALAD આંકડા, વિકાસ કાર્યો, હાજરી અથવા ચકાસાયેલા કોર્ટ કેસ અપડેટ્સ શેર કરી શકે છે.',
  signInToSubmit: 'અપડેટ મોકલવા Google થી સાઇન ઇન કરો',
  signOut: 'સાઇન આઉટ',
  signedInAs: 'સાઇન ઇન ખાતું',
  newRtiUpdate: 'નવું RTI અપડેટ',
  filterStatusAll: 'બધા',
  filterStatusSubmitted: 'સબમિટ થયેલ',
  filterStatusUnderReview: 'સમીક્ષા હેઠળ',
  filterStatusVerified: 'ચકાસાયેલ',
  filterStatusRejected: 'નામંજૂર',
  filterConstituencyAll: 'તમામ ૧૮૨ મતવિસ્તારો',
  rtiLoading: 'નાગરિક RTI યાદી લોડ થઈ રહી છે...',
  rtiEmptyTitle: 'આ ફિલ્ટર માટે કોઈ RTI અપડેટ નથી',
  rtiEmptyDesc:
    'આ મતવિસ્તાર માટે જિલ્લા આયોજન બોર્ડનો જવાબ, MPLADS કાર્ય અથવા કેસ અપડેટ સૌપ્રથમ શેર કરો.',
  rtiFormTitle: 'સ્ત્રોત આધારિત જાહેર રેકોર્ડ અપડેટ મોકલો',
  rtiFormConstituency: 'મતવિસ્તાર',
  rtiFormRepType: 'પ્રતિનિધિ',
  rtiFormYear: 'નાણાકીય / કેસ વર્ષ (દા.ત. 2024-25)',
  rtiFormUpdateType: 'રેકોર્ડ પ્રકાર',
  rtiFormProjectTitle: 'પ્રોજેક્ટ અથવા કેસનું શીર્ષક (વૈકલ્પિક)',
  rtiFormCategory: 'ક્ષેત્ર',
  rtiFormSanctioned: 'મંજૂર રકમ (₹ લાખમાં)',
  rtiFormSpent: 'ખરેખર ખર્ચ (₹ લાખમાં)',
  rtiFormRefNumber: 'RTI / FIR / મેમો નંબર (વૈકલ્પિક)',
  rtiFormSourceUrl: 'સત્તાવાર સ્ત્રોત URL (https://)',
  rtiFormSummary: 'તટસ્થ હકીકત સારાંશ',
  rtiFormSubmit: 'સમીક્ષા માટે મોકલો',
  rtiFormCancel: 'રદ કરો',
  rtiModeratorNote: 'સમીક્ષકની નોંધ',
  rtiApprove: 'ચકાસાયેલ ગણો',
  rtiMarkReview: 'સમીક્ષા હેઠળ',
  rtiReject: 'નામંજૂર કરો',
  rtiDelete: 'કાઢી નાખો',
  rtiSubmittedToast: 'RTI અપડેટ સમીક્ષા માટે શેર કરેલા ડેટાબેઝમાં સાચવવામાં આવ્યું.',
  rtiVerifyPrompt: 'અપડેટ મોકલવા Google સાઇન-ઇન દ્વારા ચકાસાયેલ ઇમેઇલ જરૂરી છે.',
  importHeading: 'ડેટાસેટ યાદી અને CSV / JSON આયાત',
  importDescription:
    'તમામ ૧૮૨ ગુજરાત વિધાનસભા બેઠકો સત્તાવાર નામ, જિલ્લા, લોકસભા જોડાણ અને ધારાસભ્ય/સાંસદ સાથે સામેલ છે. વિગતવાર હાજરી, ફંડ, કાર્યો કે સોગંદનામા ઉમેરવા CSV અથવા JSON અપલોડ કરો.',
  downloadCsvTemplate: 'CSV નમૂનો ડાઉનલોડ કરો',
  downloadJsonTemplate: 'JSON નમૂનો ડાઉનલોડ કરો',
  uploadPromptTitle: 'વિગતવાર મતવિસ્તાર રેકોર્ડ અપલોડ કરો',
  uploadPromptDesc: '૧૮૨-બેઠકોના સ્કીમા મુજબ UTF-8 .csv અથવા .json ફાઇલ સ્વીકારે છે.',
  chooseFile: 'ફાઇલ પસંદ કરો',
  resetSeedData: 'આયાત કરેલો ડેટા હટાવો',
  importedCountLabel: 'સક્રિય બેઠકો લોડ',
  validRowsLabel: 'માન્ય હરોળો',
  skippedRowsLabel: 'છોડેલી હરોળો',
  applyImportButton: 'આયાત ડેટા લાગુ કરો',
  clearPreviewButton: 'પૂર્વાવલોકન રદ કરો',
  schemaTitle: 'મુખ્ય આયાત કૉલમ',
  activeDirectoryTitle: 'લોડ થયેલી મતવિસ્તાર યાદી',
  footerNote:
    'ગુજરાત નેતાગીરી ટ્રેકર કોઈપણ પક્ષપાતી ગ્રેડ, રેન્કિંગ અથવા ગુણ આપ્યા વગર સત્તાવાર પોર્ટલના આંકડા તટસ્થ રીતે રજૂ કરે છે.',
  footerSourcesLabel: 'મુખ્ય જાહેર સ્ત્રોતો',
  toastImported: 'મતવિસ્તાર ડેટાસેટ સ્થાનિક રીતે અપડેટ થયો.',
  toastReset: 'આયાત કરેલો ડેટા હટાવી મૂળ યાદી દર્શાવી.',
  toastError: 'ક્રિયા પૂર્ણ થઈ શકી નથી. કૃપા કરીને વિગતો તપાસી ફરી પ્રયત્ન કરો.',
  neutralityNote:
    'તમામ આંકડા ECI સોગંદનામા (MyNeta/ADR દ્વારા), PRS India અને ટાંકેલા જાહેર અહેવાલો પર આધારિત છે.',
  rtiDataAttached: 'નાગરિક RTI નોંધો જોડાયેલ',
  lakhsUnit: 'લાખ',
  croreUnit: 'કરોડ',
};

export const translations: Record<Language, TranslationDictionary> = { en, gu };

export function translateCategory(category: string, lang: Language): string {
  const t = translations[lang];
  switch (category) {
    case 'Roads':
      return t.filterRoads;
    case 'Water':
      return t.filterWater;
    case 'Community':
      return t.filterCommunity;
    case 'Health':
      return t.filterHealth;
    case 'Education':
      return t.filterEducation;
    case 'Sanitation':
      return t.filterSanitation;
    default:
      return lang === 'gu' ? 'સામાન્ય' : 'General';
  }
}

export function translateProjectStatus(status: string, lang: Language): string {
  const t = translations[lang];
  switch (status) {
    case 'Completed':
      return t.statusCompleted;
    case 'In Progress':
      return t.statusInProgress;
    case 'Pending':
      return t.statusPending;
    default:
      return status;
  }
}

export function translateRtiStatus(status: string, lang: Language): string {
  const t = translations[lang];
  switch (status) {
    case 'submitted':
      return t.filterStatusSubmitted;
    case 'under_review':
      return t.filterStatusUnderReview;
    case 'verified':
      return t.filterStatusVerified;
    case 'rejected':
      return t.filterStatusRejected;
    default:
      return status;
  }
}
