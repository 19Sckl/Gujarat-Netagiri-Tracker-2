/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type {
  CivicContactLink,
  ConstituencyRecord,
  CriminalCaseRecord,
  ElectionResultRecord,
  RepresentativeProfile,
  TermHistoryItem,
} from '../types';
import { ASSEMBLY_2022_RESULTS } from './gujaratAssemblyResults2022';
import { GUJARAT_LOK_SABHA_MPS } from './gujaratLokSabha';
import { PRS_GUJARAT_MLA_TERM15, PRS_MLA_DATA_PERIOD } from './gujaratMlaAttendancePrs';
import {
  EXCLUDED_BY_ELECTION_ACS,
  MLA_2022_RESEARCH_BY_AC,
  MLA_CRIMINAL_CASES_BY_AC,
  RE_ELECTED_PARTY_SWITCH_ACS,
} from './gujaratResearchBundle';
import {
  GUJARAT_MLALAD_STATE_AUDIT,
  getDocumentedWorksForSeat,
} from './gujaratDevelopmentData';

const PRS_MLA_URL = 'https://prsindia.org/mlatrack?state=Gujarat';
const PRS_MP_URL = 'https://prsindia.org/mptrack';
const ECI_AFFIDAVIT_URL = 'https://affidavit.eci.gov.in/';
const ECI_RESULTS_URL = 'https://results.eci.gov.in/';
const ECOURTS_URL = 'https://services.ecourts.gov.in/';
const MPLADS_PORTAL_URL = 'https://mplads.gov.in/';
const MYNETA_GJ22 = 'https://www.myneta.info/Gujarat2022/';
const MYNETA_GJ17 = 'https://www.myneta.info/gujarat2017/';

const GUJARAT_STATE_TURNOUT_2022 = 64.33;

function buildMyNetaSearchUrl(name: string): string {
  const cleanName = name.replace(/\([^)]*\)/g, '').replace(/^Dr\.\s*/i, '').trim();
  return `https://www.myneta.info/search_myneta.php?q=${encodeURIComponent(cleanName)}`;
}

function buildAssemblyWikiUrl(nameEn: string): string {
  const base = nameEn.replace(/\s*\((SC|ST)\)\s*/gi, '').trim().replace(/\s+/g, '_');
  const wikiOverrides: Record<string, string> = {
    'Mandvi_(Kachchh)': 'Mandvi,_Kachchh_Assembly_constituency',
    'Mandvi_(Surat)': 'Mandvi,_Surat_Assembly_constituency',
    'Mangrol_(Junagadh)': 'Mangrol,_Junagadh_Assembly_constituency',
    'Mangrol': 'Mangrol,_Surat_Assembly_constituency',
    'Mahuva_(Bhavnagar)': 'Mahuva,_Bhavnagar_Assembly_constituency',
    'Mahuva_(Surat)': 'Mahuva,_Surat_Assembly_constituency',
    'Jetpur_(Rajkot)': 'Jetpur,_Rajkot_Assembly_constituency',
    'Jetpur_(Chhota_Udaipur)': 'Jetpur,_Chhota_Udaipur_Assembly_constituency',
    'Kalol_(Gandhinagar)': 'Kalol,_Gandhinagar_Assembly_constituency',
    'Kalol_(Panchmahal)': 'Kalol,_Panchmahal_Assembly_constituency',
    'Becharaji': 'Bechraji_Assembly_constituency',
    'Thakkarbapa_Nagar': 'Thakkarbapa_Nagar_Assembly_constituency',
    'Dangs': 'Dangs_Assembly_constituency',
    'Khambhaliya': 'Khambhalia_Assembly_constituency',
    'Umargam': 'Umbergaon_Assembly_constituency',
  };
  const pageTitle = wikiOverrides[base] ?? `${base}_Assembly_constituency`;
  return `https://en.wikipedia.org/wiki/${encodeURIComponent(pageTitle)}`;
}

const DISTRICT_GU: Record<string, string> = {
  Ahmedabad: 'અમદાવાદ',
  Amreli: 'અમરેલી',
  Anand: 'આણંદ',
  Aravalli: 'અરવલ્લી',
  Banaskantha: 'બનાસકાંઠા',
  Bharuch: 'ભરૂચ',
  Bhavnagar: 'ભાવનગર',
  Botad: 'બોટાદ',
  'Chhota Udaipur': 'છોટા ઉદેપુર',
  Dahod: 'દાહોદ',
  'Devbhoomi Dwarka': 'દેવભૂમિ દ્વારકા',
  Gandhinagar: 'ગાંધીનગર',
  'Gir Somnath': 'ગીર સોમનાથ',
  Jamnagar: 'જામનગર',
  Junagadh: 'જૂનાગઢ',
  Kachchh: 'કચ્છ',
  Kheda: 'ખેડા',
  Mahisagar: 'મહીસાગર',
  Mahesana: 'મહેસાણા',
  Morbi: 'મોરબી',
  Narmada: 'નર્મદા',
  Navsari: 'નવસારી',
  Panchmahal: 'પંચમહાલ',
  Patan: 'પાટણ',
  Porbandar: 'પોરબંદર',
  Rajkot: 'રાજકોટ',
  Sabarkantha: 'સાબરકાંઠા',
  Surat: 'સુરત',
  Surendranagar: 'સુરેન્દ્રનગર',
  Tapi: 'તાપી',
  'The Dangs': 'ડાંગ',
  Vadodara: 'વડોદરા',
  Valsad: 'વલસાડ',
  'Vav-Tharad': 'વાવ-થરાદ',
};

const LOK_SABHA_GU: Record<string, string> = {
  Kachchh: 'કચ્છ',
  Banaskantha: 'બનાસકાંઠા',
  Patan: 'પાટણ',
  Mahesana: 'મહેસાણા',
  Sabarkantha: 'સાબરકાંઠા',
  Gandhinagar: 'ગાંધીનગર',
  'Ahmedabad East': 'અમદાવાદ પૂર્વ',
  'Ahmedabad West': 'અમદાવાદ પશ્ચિમ (SC)',
  Surendranagar: 'સુરેન્દ્રનગર',
  Rajkot: 'રાજકોટ',
  Porbandar: 'પોરબંદર',
  Jamnagar: 'જામનગર',
  Junagadh: 'જૂનાગઢ',
  Amreli: 'અમરેલી',
  Bhavnagar: 'ભાવનગર',
  Anand: 'આણંદ',
  Kheda: 'ખેડા',
  Panchmahal: 'પંચમહાલ',
  Dahod: 'દાહોદ',
  Vadodara: 'વડોદરા',
  'Chhota Udaipur': 'છોટા ઉદેપુર',
  Bharuch: 'ભરૂચ',
  Bardoli: 'બારડોલી',
  Surat: 'સુરત',
  Navsari: 'નવસારી',
  Valsad: 'વલસાડ',
};

const DISTRICT_PRIMARY_PIN: Record<string, string[]> = {
  Ahmedabad: ['380001'],
  Amreli: ['365601'],
  Anand: ['388001'],
  Aravalli: ['383315'],
  Banaskantha: ['385001'],
  Bharuch: ['392001'],
  Bhavnagar: ['364001'],
  Botad: ['364710'],
  'Chhota Udaipur': ['391165'],
  Dahod: ['389151'],
  'Devbhoomi Dwarka': ['361305'],
  Gandhinagar: ['382010'],
  'Gir Somnath': ['362265'],
  Jamnagar: ['361001'],
  Junagadh: ['362001'],
  Kachchh: ['370001'],
  Kheda: ['387001'],
  Mahisagar: ['389230'],
  Mahesana: ['384001'],
  Morbi: ['363641'],
  Narmada: ['393145'],
  Navsari: ['396445'],
  Panchmahal: ['389001'],
  Patan: ['384265'],
  Porbandar: ['360575'],
  Rajkot: ['360001'],
  Sabarkantha: ['383001'],
  Surat: ['395001'],
  Surendranagar: ['363001'],
  Tapi: ['394650'],
  'The Dangs': ['394710'],
  Vadodara: ['390001'],
  Valsad: ['396001'],
  'Vav-Tharad': ['385565'],
};

function getDistrictCivicLinks(district: string): CivicContactLink[] {
  const base: CivicContactLink[] = [
    {
      labelEn: 'SWAGAT Gujarat Grievance Portal',
      labelGu: 'સ્વાગત ગુજરાત ફરિયાદ પોર્ટલ',
      url: 'https://swagat.gujarat.gov.in/',
      category: 'Grievance',
    },
    {
      labelEn: 'Gujarat Legislative Assembly',
      labelGu: 'ગુજરાત વિધાનસભા પોર્ટલ',
      url: 'https://gujaratassembly.gov.in/',
      category: 'Legislature',
    },
    {
      labelEn: 'RTI Online Gujarat',
      labelGu: 'RTI ઓનલાઇન ગુજરાત',
      url: 'https://rtionline.gujarat.gov.in/',
      category: 'Records',
    },
  ];
  const municipalMap: Record<string, CivicContactLink> = {
    Ahmedabad: {
      labelEn: 'Ahmedabad Municipal Corp (AMC)',
      labelGu: 'અમદાવાદ મ્યુનિસિપલ કોર્પોરેશન (AMC)',
      url: 'https://ahmedabadcity.gov.in/',
      category: 'Municipal',
    },
    Surat: {
      labelEn: 'Surat Municipal Corp (SMC)',
      labelGu: 'સુરત મહાનગરપાલિકા (SMC)',
      url: 'https://www.suratmunicipal.gov.in/',
      category: 'Municipal',
    },
    Vadodara: {
      labelEn: 'Vadodara Municipal Corp (VMC)',
      labelGu: 'વડોદરા મહાનગરપાલિકા (VMC)',
      url: 'https://vmc.gov.in/',
      category: 'Municipal',
    },
    Rajkot: {
      labelEn: 'Rajkot Municipal Corp (RMC)',
      labelGu: 'રાજકોટ મહાનગરપાલિકા (RMC)',
      url: 'https://www.rmc.gov.in/',
      category: 'Municipal',
    },
    Gandhinagar: {
      labelEn: 'Gandhinagar Municipal Corp (GMC)',
      labelGu: 'ગાંધીનગર મહાનગરપાલિકા (GMC)',
      url: 'https://gandhinagarmunicipal.com/',
      category: 'Municipal',
    },
    Bhavnagar: {
      labelEn: 'Bhavnagar Municipal Corp (BMC)',
      labelGu: 'ભાવનગર મહાનગરપાલિકા (BMC)',
      url: 'https://www.bmcgujarat.com/',
      category: 'Municipal',
    },
    Jamnagar: {
      labelEn: 'Jamnagar Municipal Corp (JMC)',
      labelGu: 'જામનગર મહાનગરપાલિકા (JMC)',
      url: 'https://www.mcjamnagar.com/',
      category: 'Municipal',
    },
    Junagadh: {
      labelEn: 'Junagadh Municipal Corp (JMC)',
      labelGu: 'જૂનાગઢ મહાનગરપાલિકા (JMC)',
      url: 'https://junagadhmunicipal.org/',
      category: 'Municipal',
    },
  };
  return municipalMap[district] ? [municipalMap[district], ...base] : base;
}

type RawSeatTuple = [
  acNumber: number,
  nameEn: string,
  nameGu: string,
  district: string,
  reserved: 'General' | 'SC' | 'ST',
  lokSabha: string,
  mlaName: string,
  party: string,
];

const ALL_182_RAW_SEATS: RawSeatTuple[] = [
  // Kachchh (1-6)
  [1, 'Abdasa', 'અબડાસા', 'Kachchh', 'General', 'Kachchh', 'Pradhyumansinh Jadeja', 'BJP'],
  [2, 'Mandvi (Kachchh)', 'માંડવી (કચ્છ)', 'Kachchh', 'General', 'Kachchh', 'Aniruddh Dave', 'BJP'],
  [3, 'Bhuj', 'ભુજ', 'Kachchh', 'General', 'Kachchh', 'Keshubhai Patel', 'BJP'],
  [4, 'Anjar', 'અંજાર', 'Kachchh', 'General', 'Kachchh', 'Trikambhai Chhanga', 'BJP'],
  [5, 'Gandhidham (SC)', 'ગાંધીધામ (SC)', 'Kachchh', 'SC', 'Kachchh', 'Maltiben Maheshwari', 'BJP'],
  [6, 'Rapar', 'રાપર', 'Kachchh', 'General', 'Kachchh', 'Virendrasinh Jadeja', 'BJP'],
  // Vav-Tharad (34th district, eff. Oct 2, 2025) & Banaskantha (7-15)
  [7, 'Vav', 'વાવ', 'Vav-Tharad', 'General', 'Banaskantha', 'Swarupji Thakor', 'BJP'],
  [8, 'Tharad', 'થરાદ', 'Vav-Tharad', 'General', 'Banaskantha', 'Shankarbhai Chaudhary', 'BJP'],
  [9, 'Dhanera', 'ધાનેરા', 'Banaskantha', 'General', 'Banaskantha', 'Mavjibhai Desai', 'IND'],
  [10, 'Danta (ST)', 'દાંતા (ST)', 'Banaskantha', 'ST', 'Banaskantha', 'Kantibhai Kharadi', 'INC'],
  [11, 'Vadgam (SC)', 'વડગામ (SC)', 'Banaskantha', 'SC', 'Patan', 'Jignesh Mevani', 'INC'],
  [12, 'Palanpur', 'પાલનપુર', 'Banaskantha', 'General', 'Banaskantha', 'Aniket Thaker', 'BJP'],
  [13, 'Deesa', 'ડીસા', 'Banaskantha', 'General', 'Banaskantha', 'Pravinkumar Mali', 'BJP'],
  [14, 'Deodar', 'દિયોદર', 'Vav-Tharad', 'General', 'Banaskantha', 'Keshaji Chauhan', 'BJP'],
  [15, 'Kankrej', 'કાંકરેજ', 'Banaskantha', 'General', 'Patan', 'Amrutji Thakor', 'INC'],
  // Patan (16-19)
  [16, 'Radhanpur', 'રાધનપુર', 'Patan', 'General', 'Patan', 'Lavingji Solanki', 'BJP'],
  [17, 'Chanasma', 'ચાણસ્મા', 'Patan', 'General', 'Patan', 'Dineshbhai Thakor', 'INC'],
  [18, 'Patan', 'પાટણ', 'Patan', 'General', 'Patan', 'Dr. Kiritkumar Patel', 'INC'],
  [19, 'Sidhpur', 'સિદ્ધપુર', 'Patan', 'General', 'Patan', 'Balvantsinh Rajput', 'BJP'],
  // Mahesana (20-26)
  [20, 'Kheralu', 'ખેરાલુ', 'Mahesana', 'General', 'Patan', 'Sardarbhai Chaudhary', 'BJP'],
  [21, 'Unjha', 'ઊંઝા', 'Mahesana', 'General', 'Mahesana', 'Kiritkumar Patel (K.K. Patel)', 'BJP'],
  [22, 'Visnagar', 'વિસનગર', 'Mahesana', 'General', 'Mahesana', 'Rushikesh Patel', 'BJP'],
  [23, 'Becharaji', 'બેચરાજી', 'Mahesana', 'General', 'Mahesana', 'Sukhaji Thakor', 'BJP'],
  [24, 'Kadi (SC)', 'કડી (SC)', 'Mahesana', 'SC', 'Mahesana', 'Rajendra Chavda', 'BJP'],
  [25, 'Mahesana', 'મહેસાણા', 'Mahesana', 'General', 'Mahesana', 'Mukeshkumar Patel', 'BJP'],
  [26, 'Vijapur', 'વિજાપુર', 'Mahesana', 'General', 'Mahesana', 'Dr. C. J. Chavda', 'BJP'],
  // Sabarkantha (27-29, 33) & Aravalli (30-32)
  [27, 'Himatnagar', 'હિંમતનગર', 'Sabarkantha', 'General', 'Sabarkantha', 'Vinendrasinh Zala', 'BJP'],
  [28, 'Idar (SC)', 'ઈડર (SC)', 'Sabarkantha', 'SC', 'Sabarkantha', 'Ramanlal Vora', 'BJP'],
  [29, 'Khedbrahma (ST)', 'ખેડબ્રહ્મા (ST)', 'Sabarkantha', 'ST', 'Sabarkantha', 'Dr. Tushar Chaudhary', 'INC'],
  [30, 'Bhiloda (ST)', 'ભિલોડા (ST)', 'Aravalli', 'ST', 'Sabarkantha', 'P. C. Baranda', 'BJP'],
  [31, 'Modasa', 'મોડાસા', 'Aravalli', 'General', 'Sabarkantha', 'Bhikhusinhji Parmar', 'BJP'],
  [32, 'Bayad', 'બાયડ', 'Aravalli', 'General', 'Sabarkantha', 'Dhavalsinh Zala', 'IND'],
  [33, 'Prantij', 'પ્રાંતિજ', 'Sabarkantha', 'General', 'Sabarkantha', 'Gajendrasinh Parmar', 'BJP'],
  // Gandhinagar (34-38)
  [34, 'Dahegam', 'દહેગામ', 'Gandhinagar', 'General', 'Ahmedabad East', 'Balrajsinh Chauhan', 'BJP'],
  [35, 'Gandhinagar South', 'ગાંધીનગર દક્ષિણ', 'Gandhinagar', 'General', 'Gandhinagar', 'Alpesh Thakor', 'BJP'],
  [36, 'Gandhinagar North', 'ગાંધીનગર ઉત્તર', 'Gandhinagar', 'General', 'Gandhinagar', 'Ritaben Patel', 'BJP'],
  [37, 'Mansa', 'માણસા', 'Gandhinagar', 'General', 'Gandhinagar', 'Jayantibhai Patel (J. S. Patel)', 'BJP'],
  [38, 'Kalol (Gandhinagar)', 'કલોલ (ગાંધીનગર)', 'Gandhinagar', 'General', 'Gandhinagar', 'Laxmanji Thakor', 'BJP'],
  // Ahmedabad (39-59)
  [39, 'Viramgam', 'વિરમગામ', 'Ahmedabad', 'General', 'Surendranagar', 'Hardik Patel', 'BJP'],
  [40, 'Sanand', 'સાણંદ', 'Ahmedabad', 'General', 'Gandhinagar', 'Kanubhai Patel', 'BJP'],
  [41, 'Ghatlodia', 'ઘાટલોડિયા', 'Ahmedabad', 'General', 'Gandhinagar', 'Bhupendrabhai Patel', 'BJP'],
  [42, 'Vejalpur', 'વેજલપુર', 'Ahmedabad', 'General', 'Gandhinagar', 'Amit Thaker', 'BJP'],
  [43, 'Vatva', 'વટવા', 'Ahmedabad', 'General', 'Ahmedabad East', 'Babusinh Jadav', 'BJP'],
  [44, 'Ellisbridge', 'એલિસબ્રિજ', 'Ahmedabad', 'General', 'Ahmedabad West', 'Amit Popatlal Shah', 'BJP'],
  [45, 'Naranpura', 'નારણપુરા', 'Ahmedabad', 'General', 'Gandhinagar', 'Jitendrabhai Patel (Jitu Bhagat)', 'BJP'],
  [46, 'Nikol', 'નિકોલ', 'Ahmedabad', 'General', 'Ahmedabad East', 'Jagdish Vishwakarma', 'BJP'],
  [47, 'Naroda', 'નરોડા', 'Ahmedabad', 'General', 'Ahmedabad East', 'Dr. Payalben Kukrani', 'BJP'],
  [48, 'Thakkarbapa Nagar', 'ઠક્કરબાપાનગર', 'Ahmedabad', 'General', 'Ahmedabad East', 'Kanchanben Radadiya', 'BJP'],
  [49, 'Bapunagar', 'બાપુનગર', 'Ahmedabad', 'General', 'Ahmedabad East', 'Dineshsinh Kushwaha', 'BJP'],
  [50, 'Amraiwadi', 'અમરાઈવાડી', 'Ahmedabad', 'General', 'Ahmedabad West', 'Dr. Hasmukh Patel', 'BJP'],
  [51, 'Dariapur', 'દરિયાપુર', 'Ahmedabad', 'General', 'Ahmedabad West', 'Kaushikbhai Jain', 'BJP'],
  [52, 'Jamalpur-Khadia', 'જમાલપુર-ખાડિયા', 'Ahmedabad', 'General', 'Ahmedabad West', 'Imran Khedawala', 'INC'],
  [53, 'Maninagar', 'મણિનગર', 'Ahmedabad', 'General', 'Ahmedabad West', 'Amul Bhatt', 'BJP'],
  [54, 'Danilimda (SC)', 'દાણીલીમડા (SC)', 'Ahmedabad', 'SC', 'Ahmedabad West', 'Shailesh Parmar', 'INC'],
  [55, 'Sabarmati', 'સાબરમતી', 'Ahmedabad', 'General', 'Gandhinagar', 'Dr. Harshadbhai Patel', 'BJP'],
  [56, 'Asarwa (SC)', 'અસારવા (SC)', 'Ahmedabad', 'SC', 'Ahmedabad West', 'Darshnaben Vaghela', 'BJP'],
  [57, 'Daskroi', 'દસક્રોઈ', 'Ahmedabad', 'General', 'Kheda', 'Babubhai Jamnadas Patel', 'BJP'],
  [58, 'Dholka', 'ધોળકા', 'Ahmedabad', 'General', 'Kheda', 'Kiritsinh Dabhi', 'BJP'],
  [59, 'Dhandhuka', 'ધંધુકા', 'Ahmedabad', 'General', 'Surendranagar', 'Kalubhai Dabhi', 'BJP'],
  // Surendranagar (60-64)
  [60, 'Dasada (SC)', 'દસાડા (SC)', 'Surendranagar', 'SC', 'Surendranagar', 'P. K. Parmar', 'BJP'],
  [61, 'Limbdi', 'લીંબડી', 'Surendranagar', 'General', 'Surendranagar', 'Kiritsinh Rana', 'BJP'],
  [62, 'Wadhwan', 'વઢવાણ', 'Surendranagar', 'General', 'Surendranagar', 'Jagdishbhai Makwana', 'BJP'],
  [63, 'Chotila', 'ચોટીલા', 'Surendranagar', 'General', 'Surendranagar', 'Shamjibhai Chauhan', 'BJP'],
  [64, 'Dhrangadhra', 'ધ્રાંગધ્રા', 'Surendranagar', 'General', 'Surendranagar', 'Prakashbhai Varmora', 'BJP'],
  // Morbi (65-67)
  [65, 'Morbi', 'મોરબી', 'Morbi', 'General', 'Kachchh', 'Kantilal Amrutiya', 'BJP'],
  [66, 'Tankara', 'ટંકારા', 'Morbi', 'General', 'Rajkot', 'Durlabhjibhai Dethariya', 'BJP'],
  [67, 'Wankaner', 'વાંકાનેર', 'Morbi', 'General', 'Rajkot', 'Jitendrabhai Somani', 'BJP'],
  // Rajkot (68-75)
  [68, 'Rajkot East', 'રાજકોટ પૂર્વ', 'Rajkot', 'General', 'Rajkot', 'Uday Kangad', 'BJP'],
  [69, 'Rajkot West', 'રાજકોટ પશ્ચિમ', 'Rajkot', 'General', 'Rajkot', 'Dr. Darshita Shah', 'BJP'],
  [70, 'Rajkot South', 'રાજકોટ દક્ષિણ', 'Rajkot', 'General', 'Rajkot', 'Rameshbhai Tilara', 'BJP'],
  [71, 'Rajkot Rural (SC)', 'રાજકોટ ગ્રામ્ય (SC)', 'Rajkot', 'SC', 'Rajkot', 'Bhanuben Babariya', 'BJP'],
  [72, 'Jasdan', 'જસદણ', 'Rajkot', 'General', 'Rajkot', 'Kunvarjibhai Bavaliya', 'BJP'],
  [73, 'Gondal', 'ગોંડલ', 'Rajkot', 'General', 'Porbandar', 'Geetaben Jadeja', 'BJP'],
  [74, 'Jetpur (Rajkot)', 'જેતપુર (રાજકોટ)', 'Rajkot', 'General', 'Porbandar', 'Jayeshbhai Radadiya', 'BJP'],
  [75, 'Dhoraji', 'ધોરાજી', 'Rajkot', 'General', 'Porbandar', 'Dr. Mahendrabhai Padalia', 'BJP'],
  // Jamnagar (76-80) & Devbhoomi Dwarka (81-82)
  [76, 'Kalavad (SC)', 'કાલાવડ (SC)', 'Jamnagar', 'SC', 'Jamnagar', 'Meghjibhai Chavda', 'BJP'],
  [77, 'Jamnagar Rural', 'જામનગર ગ્રામ્ય', 'Jamnagar', 'General', 'Jamnagar', 'Raghavjibhai Patel', 'BJP'],
  [78, 'Jamnagar North', 'જામનગર ઉત્તર', 'Jamnagar', 'General', 'Jamnagar', 'Rivaba Jadeja', 'BJP'],
  [79, 'Jamnagar South', 'જામનગર દક્ષિણ', 'Jamnagar', 'General', 'Jamnagar', 'Divyeshbhai Akbari', 'BJP'],
  [80, 'Jamjodhpur', 'જામજોધપુર', 'Jamnagar', 'General', 'Jamnagar', 'Hemantbhai Ahir', 'AAP'],
  [81, 'Khambhaliya', 'ખંભાળિયા', 'Devbhoomi Dwarka', 'General', 'Jamnagar', 'Mulubhai Bera', 'BJP'],
  [82, 'Dwarka', 'દ્વારકા', 'Devbhoomi Dwarka', 'General', 'Jamnagar', 'Pabubha Manek', 'BJP'],
  // Porbandar (83-84)
  [83, 'Porbandar', 'પોરબંદર', 'Porbandar', 'General', 'Porbandar', 'Arjun Modhwadia', 'BJP'],
  [84, 'Kutiyana', 'કુતિયાણા', 'Porbandar', 'General', 'Porbandar', 'Kandhalbhai Jadeja', 'SP'],
  // Junagadh (85-89)
  [85, 'Manavadar', 'માણાવદર', 'Junagadh', 'General', 'Porbandar', 'Arvindbhai Ladani', 'BJP'],
  [86, 'Junagadh', 'જૂનાગઢ', 'Junagadh', 'General', 'Junagadh', 'Sanjay Koradia', 'BJP'],
  [87, 'Visavadar', 'વિસાવદર', 'Junagadh', 'General', 'Junagadh', 'Gopal Italia', 'AAP'],
  [88, 'Keshod', 'કેશોદ', 'Junagadh', 'General', 'Junagadh', 'Devabhai Malam', 'BJP'],
  [89, 'Mangrol (Junagadh)', 'માંગરોળ (જૂનાગઢ)', 'Junagadh', 'General', 'Junagadh', 'Bhagvanjibhai Kargatiya', 'BJP'],
  // Gir Somnath (90-93)
  [90, 'Somnath', 'સોમનાથ', 'Gir Somnath', 'General', 'Junagadh', 'Vimalbhai Chudasama', 'INC'],
  [91, 'Talala', 'તાલાલા', 'Gir Somnath', 'General', 'Junagadh', 'Bhagabhai Barad', 'BJP'],
  [92, 'Kodinar (SC)', 'કોડીનાર (SC)', 'Gir Somnath', 'SC', 'Junagadh', 'Dr. Pradyuman Vaja', 'BJP'],
  [93, 'Una', 'ઉના', 'Gir Somnath', 'General', 'Junagadh', 'Kalubhai Rathod', 'BJP'],
  // Amreli (94-98)
  [94, 'Dhari', 'ધારી', 'Amreli', 'General', 'Amreli', 'Jaysukhbhai Kakadiya', 'BJP'],
  [95, 'Amreli', 'અમરેલી', 'Amreli', 'General', 'Amreli', 'Kaushik Vekariya', 'BJP'],
  [96, 'Lathi', 'લાઠી', 'Amreli', 'General', 'Amreli', 'Janakbhai Talaviya', 'BJP'],
  [97, 'Savarkundla', 'સાવરકુંડલા', 'Amreli', 'General', 'Amreli', 'Mahesh Kaswala', 'BJP'],
  [98, 'Rajula', 'રાજુલા', 'Amreli', 'General', 'Amreli', 'Hirabhai Solanki', 'BJP'],
  // Bhavnagar (99-105) & Botad (106-107)
  [99, 'Mahuva (Bhavnagar)', 'મહુવા (ભાવનગર)', 'Bhavnagar', 'General', 'Amreli', 'Shivabhai Gohil', 'BJP'],
  [100, 'Talaja', 'તળાજા', 'Bhavnagar', 'General', 'Bhavnagar', 'Gautambhai Chauhan', 'BJP'],
  [101, 'Gariadhar', 'ગારિયાધાર', 'Bhavnagar', 'General', 'Amreli', 'Sudhir Vaghani', 'AAP'],
  [102, 'Palitana', 'પાલિતાણા', 'Bhavnagar', 'General', 'Bhavnagar', 'Bhikhabhai Baraiya', 'BJP'],
  [103, 'Bhavnagar Rural', 'ભાવનગર ગ્રામ્ય', 'Bhavnagar', 'General', 'Bhavnagar', 'Parshottambhai Solanki', 'BJP'],
  [104, 'Bhavnagar East', 'ભાવનગર પૂર્વ', 'Bhavnagar', 'General', 'Bhavnagar', 'Sejalben Pandya', 'BJP'],
  [105, 'Bhavnagar West', 'ભાવનગર પશ્ચિમ', 'Bhavnagar', 'General', 'Bhavnagar', 'Jitu Vaghani', 'BJP'],
  [106, 'Gadhada (SC)', 'ગઢડા (SC)', 'Botad', 'SC', 'Bhavnagar', 'Mahant Shambhunath Tundiya', 'BJP'],
  [107, 'Botad', 'બોટાદ', 'Botad', 'General', 'Bhavnagar', 'Umeshbhai Makwana', 'AAP'],
  // Anand (108-114)
  [108, 'Khambhat', 'ખંભાત', 'Anand', 'General', 'Anand', 'Chiragkumar Arvindbhai Patel', 'BJP'],
  [109, 'Borsad', 'બોરસદ', 'Anand', 'General', 'Anand', 'Ramanbhai Solanki', 'BJP'],
  [110, 'Anklav', 'આંકલાવ', 'Anand', 'General', 'Anand', 'Amit Chavda', 'INC'],
  [111, 'Umreth', 'ઉમરેઠ', 'Anand', 'General', 'Anand', 'Harshadbhai Govindbhai Parmar', 'BJP'],
  [112, 'Anand', 'આણંદ', 'Anand', 'General', 'Anand', 'Yogesh R. Patel (Bapji)', 'BJP'],
  [113, 'Petlad', 'પેટલાદ', 'Anand', 'General', 'Anand', 'Kamleshbhai Patel', 'BJP'],
  [114, 'Sojitra', 'સોજિત્રા', 'Anand', 'General', 'Anand', 'Vipulkumar Patel', 'BJP'],
  // Kheda (115-120) & Mahisagar (121-123)
  [115, 'Matar', 'માતર', 'Kheda', 'General', 'Kheda', 'Kalpeshbhai Parmar', 'BJP'],
  [116, 'Nadiad', 'નડિયાદ', 'Kheda', 'General', 'Kheda', 'Pankajkumar Desai', 'BJP'],
  [117, 'Mehmedabad', 'મહેમદાવાદ', 'Kheda', 'General', 'Kheda', 'Arjunsinh Chauhan', 'BJP'],
  [118, 'Mahudha', 'મહુધા', 'Kheda', 'General', 'Kheda', 'Sanjaysinh Mahida', 'BJP'],
  [119, 'Thasra', 'ઠાસરા', 'Kheda', 'General', 'Kheda', 'Yogendrasinh Parmar', 'BJP'],
  [120, 'Kapadvanj', 'કપડવંજ', 'Kheda', 'General', 'Kheda', 'Rajeshkumar Zala', 'BJP'],
  [121, 'Balasinor', 'બાલાસિનોર', 'Mahisagar', 'General', 'Panchmahal', 'Mansinh Chauhan', 'BJP'],
  [122, 'Lunawada', 'લુણાવાડા', 'Mahisagar', 'General', 'Panchmahal', 'Gulabsinh Chauhan', 'INC'],
  [123, 'Santrampur (ST)', 'સંતરામપુર (ST)', 'Mahisagar', 'ST', 'Dahod', 'Kuberbhai Dindor', 'BJP'],
  // Panchmahal (124-128)
  [124, 'Shehra', 'શહેરા', 'Panchmahal', 'General', 'Panchmahal', 'Jethabhai Ahir (Bharwad)', 'BJP'],
  [125, 'Morva Hadaf (ST)', 'મોરવા હડફ (ST)', 'Panchmahal', 'ST', 'Panchmahal', 'Nimishaben Suthar', 'BJP'],
  [126, 'Godhra', 'ગોધરા', 'Panchmahal', 'General', 'Panchmahal', 'C. K. Raulji', 'BJP'],
  [127, 'Kalol (Panchmahal)', 'કાલોલ (પંચમહાલ)', 'Panchmahal', 'General', 'Panchmahal', 'Fatehsinh Chauhan', 'BJP'],
  [128, 'Halol', 'હાલોલ', 'Panchmahal', 'General', 'Chhota Udaipur', 'Jayadrathsinhji Parmar', 'BJP'],
  // Dahod (129-134)
  [129, 'Fatepura (ST)', 'ફતેપુરા (ST)', 'Dahod', 'ST', 'Dahod', 'Rameshbhai Katara', 'BJP'],
  [130, 'Jhalod (ST)', 'ઝાલોદ (ST)', 'Dahod', 'ST', 'Dahod', 'Maheshsinh Bhuriya', 'BJP'],
  [131, 'Limkheda (ST)', 'લીમખેડા (ST)', 'Dahod', 'ST', 'Dahod', 'Shaileshbhai Bhabhor', 'BJP'],
  [132, 'Dahod (ST)', 'દાહોદ (ST)', 'Dahod', 'ST', 'Dahod', 'Kanaiyalal Kishori', 'BJP'],
  [133, 'Garbada (ST)', 'ગરબાડા (ST)', 'Dahod', 'ST', 'Dahod', 'Mahendrabhai Bhabhor', 'BJP'],
  [134, 'Devgadhbaria', 'દેવગઢબારિયા', 'Dahod', 'General', 'Dahod', 'Bachubhai Khabad', 'BJP'],
  // Vadodara (135-136, 140-147) & Chhota Udaipur (137-139)
  [135, 'Savli', 'સાવલી', 'Vadodara', 'General', 'Vadodara', 'Ketanbhai Inamdar', 'BJP'],
  [136, 'Vaghodia', 'વાઘોડિયા', 'Vadodara', 'General', 'Vadodara', 'Dharmendrasinh Vaghela', 'BJP'],
  [137, 'Chhota Udaipur (ST)', 'છોટા ઉદેપુર (ST)', 'Chhota Udaipur', 'ST', 'Chhota Udaipur', 'Rajendrasinh Rathva', 'BJP'],
  [138, 'Jetpur (Chhota Udaipur) (ST)', 'જેતપુર (છોટા ઉદેપુર) (ST)', 'Chhota Udaipur', 'ST', 'Chhota Udaipur', 'Jayantibhai Rathva', 'BJP'],
  [139, 'Sankheda (ST)', 'સંખેડા (ST)', 'Chhota Udaipur', 'ST', 'Chhota Udaipur', 'Abhesinh Tadvi', 'BJP'],
  [140, 'Dabhoi', 'ડભોઈ', 'Vadodara', 'General', 'Chhota Udaipur', 'Shaileshbhai Mehta', 'BJP'],
  [141, 'Vadodara City (SC)', 'વડોદરા શહેર (SC)', 'Vadodara', 'SC', 'Vadodara', 'Manisha Vakil', 'BJP'],
  [142, 'Sayajigunj', 'સયાજીગંજ', 'Vadodara', 'General', 'Vadodara', 'Keyur Rokadia', 'BJP'],
  [143, 'Akota', 'અકોટા', 'Vadodara', 'General', 'Vadodara', 'Chaitanya Desai', 'BJP'],
  [144, 'Raopura', 'રાવપુરા', 'Vadodara', 'General', 'Vadodara', 'Balkrushna Shukla', 'BJP'],
  [145, 'Manjalpur', 'માંજલપુર', 'Vadodara', 'General', 'Vadodara', 'Satendrabhai (Satish) Patel', 'BJP'],
  [146, 'Padra', 'પાદરા', 'Vadodara', 'General', 'Chhota Udaipur', 'Chaitanyasinh Zala', 'BJP'],
  [147, 'Karjan', 'કરજણ', 'Vadodara', 'General', 'Bharuch', 'Akshaykumar Patel', 'BJP'],
  // Narmada (148-149)
  [148, 'Nandod (ST)', 'નાંદોદ (ST)', 'Narmada', 'ST', 'Chhota Udaipur', 'Dr. Darshna Deshmukh', 'BJP'],
  [149, 'Dediapada (ST)', 'ડેડિયાપાડા (ST)', 'Narmada', 'ST', 'Bharuch', 'Chaitarbhai Vasava', 'AAP'],
  // Bharuch (150-154)
  [150, 'Jambusar', 'જંબુસર', 'Bharuch', 'General', 'Bharuch', 'Devkishordasji Swami', 'BJP'],
  [151, 'Vagra', 'વાગરા', 'Bharuch', 'General', 'Bharuch', 'Arunsinh Rana', 'BJP'],
  [152, 'Jhagadia (ST)', 'ઝઘડિયા (ST)', 'Bharuch', 'ST', 'Bharuch', 'Ritesh Vasava', 'BJP'],
  [153, 'Bharuch', 'ભરૂચ', 'Bharuch', 'General', 'Bharuch', 'Rameshbhai Mistry', 'BJP'],
  [154, 'Ankleshwar', 'અંકલેશ્વર', 'Bharuch', 'General', 'Bharuch', 'Ishwarsinh Patel', 'BJP'],
  // Surat (155-170)
  [155, 'Olpad', 'ઓલપાડ', 'Surat', 'General', 'Surat', 'Mukeshbhai Patel', 'BJP'],
  [156, 'Mangrol (ST)', 'માંગરોળ (ST)', 'Surat', 'ST', 'Bardoli', 'Ganpatbhai Vasava', 'BJP'],
  [157, 'Mandvi (Surat) (ST)', 'માંડવી (સુરત) (ST)', 'Surat', 'ST', 'Bardoli', 'Kunvarji Halpati', 'BJP'],
  [158, 'Kamrej', 'કામરેજ', 'Surat', 'General', 'Bardoli', 'Prafulbhai Panseriya', 'BJP'],
  [159, 'Surat East', 'સુરત પૂર્વ', 'Surat', 'General', 'Surat', 'Arvindbhai Rana', 'BJP'],
  [160, 'Surat North', 'સુરત ઉત્તર', 'Surat', 'General', 'Surat', 'Kantibhai Ballar', 'BJP'],
  [161, 'Varachha Road', 'વરાછા રોડ', 'Surat', 'General', 'Surat', 'Kishorbhai Kanani', 'BJP'],
  [162, 'Karanj', 'કરંજ', 'Surat', 'General', 'Surat', 'Pravinbhai Ghoghari', 'BJP'],
  [163, 'Limbayat', 'લિંબાયત', 'Surat', 'General', 'Navsari', 'Sangitaben Patil', 'BJP'],
  [164, 'Udhna', 'ઉધના', 'Surat', 'General', 'Navsari', 'Manubhai M. Patel (Fogwa)', 'BJP'],
  [165, 'Majura', 'મજુરા', 'Surat', 'General', 'Navsari', 'Harsh Sanghavi', 'BJP'],
  [166, 'Katargam', 'કતારગામ', 'Surat', 'General', 'Surat', 'Vinodbhai Moradiya', 'BJP'],
  [167, 'Surat West', 'સુરત પશ્ચિમ', 'Surat', 'General', 'Surat', 'Purnesh Modi', 'BJP'],
  [168, 'Choryasi', 'ચોર્યાસી', 'Surat', 'General', 'Surat', 'Sandip Desai', 'BJP'],
  [169, 'Bardoli (SC)', 'બારડોલી (SC)', 'Surat', 'SC', 'Bardoli', 'Ishwarbhai Parmar', 'BJP'],
  [170, 'Mahuva (Surat) (ST)', 'મહુવા (સુરત) (ST)', 'Surat', 'ST', 'Bardoli', 'Mohanbhai Dhodiya', 'BJP'],
  // Tapi (171-172) & The Dangs (173)
  [171, 'Vyara (ST)', 'વ્યારા (ST)', 'Tapi', 'ST', 'Bardoli', 'Mohanbhai Kokani', 'BJP'],
  [172, 'Nizar (ST)', 'નિઝર (ST)', 'Tapi', 'ST', 'Bardoli', 'Dr. Jayrambhai Gamit', 'BJP'],
  [173, 'Dangs (ST)', 'ડાંગ (ST)', 'The Dangs', 'ST', 'Valsad', 'Vijaybhai Patel', 'BJP'],
  // Navsari (174-177)
  [174, 'Jalalpore', 'જલાલપોર', 'Navsari', 'General', 'Navsari', 'R. C. Patel', 'BJP'],
  [175, 'Navsari', 'નવસારી', 'Navsari', 'General', 'Navsari', 'Rakeshbhai Desai', 'BJP'],
  [176, 'Gandevi (ST)', 'ગણદેવી (ST)', 'Navsari', 'ST', 'Navsari', 'Nareshbhai Patel', 'BJP'],
  [177, 'Vansda (ST)', 'વાંસદા (ST)', 'Navsari', 'ST', 'Valsad', 'Anantkumar Patel', 'INC'],
  // Valsad (178-182)
  [178, 'Dharampur (ST)', 'ધરમપુર (ST)', 'Valsad', 'ST', 'Valsad', 'Arvindbhai Patel', 'BJP'],
  [179, 'Valsad', 'વલસાડ', 'Valsad', 'General', 'Valsad', 'Bharatbhai Patel', 'BJP'],
  [180, 'Pardi', 'પારડી', 'Valsad', 'General', 'Valsad', 'Kanubhai Desai', 'BJP'],
  [181, 'Kaprada (ST)', 'કપરાડા (ST)', 'Valsad', 'ST', 'Valsad', 'Jitubhai Chaudhary', 'BJP'],
  [182, 'Umargam (ST)', 'ઉમરગામ (ST)', 'Valsad', 'ST', 'Valsad', 'Ramanlal Patkar', 'BJP'],
];

interface DetailedMlaOverride {
  pinCodes: string[];
  nameGu: string;
  roleNoteEn?: string;
  roleNoteGu?: string;
  electionResult: ElectionResultRecord;
  netAssetsCr: number;
  previousNetAssetsCr: number | null;
  liabilitiesCr: number;
  educationEn: string;
  educationGu: string;
  professionEn?: string;
  professionGu?: string;
  criminalCasesDeclared: number;
  criminalCaseNoteEn?: string;
  criminalCaseNoteGu?: string;
  criminalCases?: CriminalCaseRecord[];
  termHistory?: TermHistoryItem[];
}

const DETAILED_MLA_OVERRIDES: Record<number, DetailedMlaOverride> = {
  41: {
    pinCodes: ['380061', '380054', '380059'],
    nameGu: 'ભૂપેન્દ્રભાઈ પટેલ',
    roleNoteEn: 'Chief Minister of Gujarat (retained following Oct 2025 cabinet reshuffle)',
    roleNoteGu: 'ગુજરાતના મુખ્યમંત્રી (ઓક્ટોબર ૨૦૨૫ મંત્રીમંડળ ફેરબદલ પછી યથાવત્)',
    electionResult: {
      electionYear: 2022,
      winnerVotes: 213530,
      runnerUpName: 'Dr. Amee Yajnik',
      runnerUpParty: 'INC',
      marginVotes: 192263,
      voteSharePercent: 83.0,
      runnerUpVoteSharePercent: 8.3,
      turnoutPercent: 60.1,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI 2022 Results',
      sourceUrl: ECI_RESULTS_URL,
    },
    netAssetsCr: 8.22,
    previousNetAssetsCr: 5.2,
    liabilitiesCr: 1.53,
    educationEn: 'Others (Diploma in Civil Engineering)',
    educationGu: 'અન્ય (સિવિલ એન્જિનિયરિંગ ડિપ્લોમા)',
    professionEn: 'Social Worker & Building/Infrastructure Background',
    professionGu: 'સામાજિક કાર્યકર',
    criminalCasesDeclared: 0,
    termHistory: [
      { term: '2022–2027', roleEn: 'MLA, Ghatlodia & Chief Minister', roleGu: 'ધારાસભ્ય, ઘાટલોડિયા અને મુખ્યમંત્રી', party: 'BJP' },
      { term: '2021–2022', roleEn: 'Chief Minister of Gujarat', roleGu: 'ગુજરાતના મુખ્યમંત્રી', party: 'BJP' },
      { term: '2017–2022', roleEn: 'MLA, Ghatlodia', roleGu: 'ધારાસભ્ય, ઘાટલોડિયા', party: 'BJP' },
    ],
  },
  42: {
    pinCodes: ['380051', '380015', '380055'],
    nameGu: 'અમિત ઠાકર',
    electionResult: {
      electionYear: 2022,
      runnerUpName: 'Rajendra Patel',
      runnerUpParty: 'INC',
      marginVotes: 59651,
      turnoutPercent: 58.6,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI 2022 Results',
      sourceUrl: ECI_RESULTS_URL,
    },
    netAssetsCr: 19.04,
    previousNetAssetsCr: null,
    liabilitiesCr: 11.41,
    educationEn: 'Post Graduate',
    educationGu: 'પોસ્ટ ગ્રેજ્યુએટ',
    criminalCasesDeclared: 1,
    criminalCaseNoteEn:
      '1 pending case declared in the 2022 Assembly affidavit. Open dropdown or MyNeta filing for complete case records.',
    criminalCaseNoteGu:
      '૨૦૨૨ વિધાનસભા સોગંદનામામાં ૧ કેસ જાહેર. સંપૂર્ણ વિગત માટે MyNeta / ECI દસ્તાવેજ જુઓ.',
    criminalCases: [
      {
        id: 'amit-thaker-1',
        timeframe: 'current',
        status: 'Pending',
        sections: ['See ECI/MyNeta Affidavit'],
        summaryEn:
          '1 criminal case declared in the 2022 Gujarat Assembly affidavit. Itemized FIR/court section details can be verified on the linked MyNeta or ECI affidavit.',
        summaryGu:
          '૨૦૨૨ ગુજરાત વિધાનસભા સોગંદનામામાં ૧ કેસ જાહેર. ચોક્કસ કલમો અને કોર્ટ વિગતો માટે MyNeta અથવા ECI સોગંદનામું જુઓ.',
        caseYear: 'Declared 2022',
        sourceUrl: MYNETA_GJ22,
      },
    ],
    termHistory: [
      { term: '2022–2027', roleEn: 'MLA, Vejalpur', roleGu: 'ધારાસભ્ય, વેજલપુર', party: 'BJP' },
    ],
  },
  44: {
    pinCodes: ['380009', '380006', '380007'],
    nameGu: 'અમિત પોપટલાલ શાહ',
    roleNoteEn: 'Former Mayor of Ahmedabad · Distinct from Gandhinagar MP Amit Shah',
    roleNoteGu: 'અમદાવાદના પૂર્વ મેયર · ગાંધીનગર સાંસદ અમિત શાહથી અલગ',
    electionResult: {
      electionYear: 2022,
      winnerVotes: 119323,
      runnerUpName: 'Bhikhubhai Hargovindbhai Dave',
      runnerUpParty: 'INC',
      marginVotes: 104796,
      voteSharePercent: 80.39,
      runnerUpVoteSharePercent: 9.79,
      turnoutPercent: 55.7,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI 2022 Results',
      sourceUrl: ECI_RESULTS_URL,
    },
    netAssetsCr: 3.15,
    previousNetAssetsCr: null,
    liabilitiesCr: 0,
    educationEn: 'Graduate Professional (LLB, Gujarat University)',
    educationGu: 'ગ્રેજ્યુએટ પ્રોફેશનલ (LLB, ગુજરાત યુનિવર્સિટી)',
    professionEn: 'Retired Bank Manager / Law Graduate',
    professionGu: 'નિવૃત્ત બેંક મેનેજર / કાયદા સ્નાતક',
    criminalCasesDeclared: 1,
    criminalCaseNoteEn:
      '1 pending case declared in the 2022 Assembly affidavit (IPC sections compiled from MyNeta/ADR summary).',
    criminalCaseNoteGu:
      '૨૦૨૨ વિધાનસભા સોગંદનામામાં ૧ પડતર કેસ જાહેર (MyNeta/ADR સારાંશ મુજબ).',
    criminalCases: [
      {
        id: 'amit-popatlal-shah-1',
        timeframe: 'current',
        status: 'Pending',
        sections: ['IPC 143', 'IPC 147', 'IPC 323', 'IPC 341', 'IPC 504', 'IPC 506', 'IPC 114'],
        summaryEn:
          'Unlawful assembly, rioting, hurt, wrongful restraint, and criminal intimidation sections listed in the 2022 affidavit declaration.',
        summaryGu:
          '૨૦૨૨ સોગંદનામામાં ગેરકાયદેસર મંડળી, તોફાન, ઈજા અને અવરોધ સંબંધિત IPC કલમો હેઠળ પડતર કેસ.',
        caseYear: 'Declared 2022',
        sourceUrl: MYNETA_GJ22,
      },
    ],
    termHistory: [
      { term: '2022–2027', roleEn: 'MLA, Ellisbridge', roleGu: 'ધારાસભ્ય, એલિસબ્રિજ', party: 'BJP' },
      { term: 'Earlier', roleEn: 'Mayor, Ahmedabad Municipal Corp', roleGu: 'મેયર, અમદાવાદ મ્યુનિસિપલ કોર્પોરેશન', party: 'BJP' },
    ],
  },
  52: {
    pinCodes: ['380001', '380022'],
    nameGu: 'ઈમરાન ખેડાવાલા',
    electionResult: {
      electionYear: 2022,
      winnerVotes: 58487,
      runnerUpName: 'Bhushan Ashok Bhatt',
      runnerUpParty: 'BJP',
      marginVotes: 13658,
      voteSharePercent: 45.88,
      runnerUpVoteSharePercent: 35.17,
      turnoutPercent: 58.5,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI 2022 Results',
      sourceUrl: ECI_RESULTS_URL,
    },
    netAssetsCr: 1.51,
    previousNetAssetsCr: 0.47,
    liabilitiesCr: 0,
    educationEn: '10th Pass',
    educationGu: 'ધોરણ ૧૦ પાસ',
    criminalCasesDeclared: 2,
    criminalCaseNoteEn:
      '2 pending cases in Metro Magistrate Courts, Ahmedabad declared in the 2022 affidavit (primarily protest/assembly sections).',
    criminalCaseNoteGu:
      '૨૦૨૨ સોગંદનામામાં અમદાવાદ મેટ્રો મેજિસ્ટ્રેટ કોર્ટમાં ૨ પડતર કેસ જાહેર (મુખ્યત્વે આંદોલન/જાહેર સભા સંબંધિત કલમો).',
    criminalCases: [
      {
        id: 'khedawala-1',
        timeframe: 'current',
        status: 'Pending',
        sections: ['IPC 143', 'IPC 147', 'IPC 149', 'IPC 186', 'IPC 188', 'IPC 290', 'IPC 341', 'GP Act 135', 'PDPP Act 3'],
        summaryEn:
          'Public protest / unlawful assembly, obstructing public servant, public nuisance, and property damage sections pending trial.',
        summaryGu:
          'જાહેર વિરોધ / ગેરકાયદેસર મંડળી, જાહેર સેવકના કામમાં અવરોધ અને PDPP એક્ટ હેઠળ પડતર કેસ.',
        courtOrStation: 'Metro Magistrate Court, Ahmedabad',
        caseYear: 'Declared 2022',
        sourceUrl: MYNETA_GJ22,
      },
      {
        id: 'khedawala-2',
        timeframe: 'current',
        status: 'Pending',
        sections: ['IPC 143', 'IPC 188'],
        summaryEn:
          'Unlawful assembly and disobedience to order duly promulgated by a public servant.',
        summaryGu:
          'ગેરકાયદેસર મંડળી અને જાહેર સેવકના આદેશના ભંગ સંબંધિત પડતર કેસ.',
        courtOrStation: 'Metro Magistrate Court, Ahmedabad',
        caseYear: 'Declared 2022',
        sourceUrl: MYNETA_GJ22,
      },
    ],
    termHistory: [
      { term: '2022–2027', roleEn: 'MLA, Jamalpur-Khadia', roleGu: 'ધારાસભ્ય, જમાલપુર-ખાડિયા', party: 'INC' },
      { term: '2017–2022', roleEn: 'MLA, Jamalpur-Khadia', roleGu: 'ધારાસભ્ય, જમાલપુર-ખાડિયા', party: 'INC' },
    ],
  },
  53: {
    pinCodes: ['380008', '380028', '380050'],
    nameGu: 'અમુલ ભટ્ટ',
    electionResult: {
      electionYear: 2022,
      winnerVotes: 113083,
      runnerUpName: 'C. M. Rajput',
      runnerUpParty: 'INC',
      marginVotes: 90728,
      voteSharePercent: 73.28,
      runnerUpVoteSharePercent: 14.49,
      turnoutPercent: 55.7,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI 2022 Results',
      sourceUrl: ECI_RESULTS_URL,
    },
    netAssetsCr: 6.91,
    previousNetAssetsCr: null,
    liabilitiesCr: 0.77,
    educationEn: 'Post Graduate',
    educationGu: 'પોસ્ટ ગ્રેજ્યુએટ',
    criminalCasesDeclared: 0,
    termHistory: [
      { term: '2022–2027', roleEn: 'MLA, Maninagar', roleGu: 'ધારાસભ્ય, મણિનગર', party: 'BJP' },
    ],
  },
  69: {
    pinCodes: ['360001', '360005', '360007'],
    nameGu: 'ડૉ. દર્શિતા શાહ',
    electionResult: {
      electionYear: 2022,
      runnerUpName: 'Mansukhbhai Kalariya',
      runnerUpParty: 'INC',
      marginVotes: 105975,
      turnoutPercent: 57.6,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI 2022 Results',
      sourceUrl: ECI_RESULTS_URL,
    },
    netAssetsCr: 10.05,
    previousNetAssetsCr: null,
    liabilitiesCr: 0.9,
    educationEn: 'Post Graduate / Doctorate (Pathology)',
    educationGu: 'પોસ્ટ ગ્રેજ્યુએટ / ડોક્ટરેટ (પેથોલોજી)',
    professionEn: 'Consultant Pathologist / Doctor',
    professionGu: 'કન્સલ્ટન્ટ પેથોલોજિસ્ટ / ડૉક્ટર',
    criminalCasesDeclared: 0,
    termHistory: [
      { term: '2022–2027', roleEn: 'MLA, Rajkot West', roleGu: 'ધારાસભ્ય, રાજકોટ પશ્ચિમ', party: 'BJP' },
    ],
  },
  141: {
    pinCodes: ['390001', '390006', '390018'],
    nameGu: 'મનીષા વકીલ',
    electionResult: {
      electionYear: 2022,
      runnerUpName: 'Gunvantray Parmar',
      runnerUpParty: 'INC',
      marginVotes: 98597,
      turnoutPercent: 60.4,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI 2022 Results',
      sourceUrl: ECI_RESULTS_URL,
    },
    netAssetsCr: 2.0,
    previousNetAssetsCr: 0.49,
    liabilitiesCr: 0.18,
    educationEn: 'Doctorate',
    educationGu: 'ડોક્ટરેટ',
    criminalCasesDeclared: 0,
    termHistory: [
      { term: '2022–2027', roleEn: 'MLA, Vadodara City (SC)', roleGu: 'ધારાસભ્ય, વડોદરા શહેર (SC)', party: 'BJP' },
      { term: '2017–2022', roleEn: 'MLA & Minister of State (Women & Child)', roleGu: 'ધારાસભ્ય અને રાજ્ય મંત્રી', party: 'BJP' },
      { term: '2012–2017', roleEn: 'MLA, Vadodara City (SC)', roleGu: 'ધારાસભ્ય, વડોદરા શહેર (SC)', party: 'BJP' },
    ],
  },
  142: {
    pinCodes: ['390005', '390020', '390002'],
    nameGu: 'કેયુર રોકડિયા',
    electionResult: {
      electionYear: 2022,
      runnerUpName: 'Ami Ravat',
      runnerUpParty: 'INC',
      marginVotes: 84013,
      turnoutPercent: 59.2,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI 2022 Results',
      sourceUrl: ECI_RESULTS_URL,
    },
    netAssetsCr: 10.77,
    previousNetAssetsCr: null,
    liabilitiesCr: 0,
    educationEn: 'Post Graduate (M.E. Civil Engineering, MSU)',
    educationGu: 'પોસ્ટ ગ્રેજ્યુએટ (M.E. સિવિલ, MSU)',
    criminalCasesDeclared: 0,
    termHistory: [
      { term: '2022–2027', roleEn: 'MLA, Sayajigunj', roleGu: 'ધારાસભ્ય, સયાજીગંજ', party: 'BJP' },
      { term: 'Earlier', roleEn: 'Mayor, Vadodara Municipal Corp', roleGu: 'મેયર, વડોદરા મહાનગરપાલિકા', party: 'BJP' },
    ],
  },
  165: {
    pinCodes: ['395007', '395002', '395001'],
    nameGu: 'હર્ષ સંઘવી',
    roleNoteEn: 'Deputy Chief Minister of Gujarat (Home, Law & Justice, Transport, Sports & Industries · since Oct 2025)',
    roleNoteGu: 'ગુજરાતના નાયબ મુખ્યમંત્રી (ગૃહ, કાયદો, પરિવહન, રમતગમત અને ઉદ્યોગ · ઓક્ટોબર ૨૦૨૫થી)',
    electionResult: {
      electionYear: 2022,
      winnerVotes: 133335,
      runnerUpName: 'P. V. S. Sarma',
      runnerUpParty: 'AAP',
      marginVotes: 116675,
      voteSharePercent: 81.97,
      runnerUpVoteSharePercent: 10.24,
      turnoutPercent: 58.3,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI 2022 Results',
      sourceUrl: ECI_RESULTS_URL,
    },
    netAssetsCr: 17.43,
    previousNetAssetsCr: 2.12,
    liabilitiesCr: 8.32,
    educationEn: '8th Pass',
    educationGu: 'ધોરણ ૮ પાસ',
    criminalCasesDeclared: 1,
    criminalCaseNoteEn:
      '1 pending case declared in the 2022 affidavit (IPC Section 188, Parliament Street PS, Delhi).',
    criminalCaseNoteGu:
      '૨૦૨૨ સોગંદનામામાં ૧ પડતર કેસ જાહેર (IPC કલમ ૧૮૮, પાર્લામેન્ટ સ્ટ્રીટ પોલીસ સ્ટેશન, દિલ્હી).',
    criminalCases: [
      {
        id: 'sanghavi-1',
        timeframe: 'current',
        status: 'Pending',
        sections: ['IPC 188'],
        summaryEn: 'Disobedience to order duly promulgated by a public servant.',
        summaryGu: 'જાહેર સેવક દ્વારા બહાર પાડવામાં આવેલા આદેશનો ભંગ.',
        courtOrStation: 'Parliament Street Police Station, Delhi',
        caseYear: 'Declared 2022',
        sourceUrl: MYNETA_GJ22,
      },
    ],
    termHistory: [
      { term: 'Oct 2025–Present', roleEn: 'Deputy Chief Minister of Gujarat & MLA, Majura', roleGu: 'નાયબ મુખ્યમંત્રી, ગુજરાત અને ધારાસભ્ય, મજુરા', party: 'BJP' },
      { term: '2022–Oct 2025', roleEn: 'MLA, Majura & MoS (Home)', roleGu: 'ધારાસભ્ય, મજુરા અને ગૃહ રાજ્ય મંત્રી', party: 'BJP' },
      { term: '2017–2022', roleEn: 'MLA, Majura', roleGu: 'ધારાસભ્ય, મજુરા', party: 'BJP' },
      { term: '2012–2017', roleEn: 'MLA, Majura', roleGu: 'ધારાસભ્ય, મજુરા', party: 'BJP' },
    ],
  },
  167: {
    pinCodes: ['395009', '395003', '395004'],
    nameGu: 'પૂર્ણેશ મોદી',
    electionResult: {
      electionYear: 2022,
      runnerUpName: 'Moxesh Sanghvi',
      runnerUpParty: 'AAP',
      marginVotes: 104312,
      turnoutPercent: 63.2,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI 2022 Results',
      sourceUrl: buildAssemblyWikiUrl('Surat West'),
    },
    netAssetsCr: 1.98,
    previousNetAssetsCr: 1.98,
    liabilitiesCr: 0.34,
    educationEn: 'Graduate Professional (LLB, South Gujarat University)',
    educationGu: 'ગ્રેજ્યુએટ પ્રોફેશનલ (LLB, દક્ષિણ ગુજરાત યુનિવર્સિટી)',
    professionEn: 'Advocate / Public Representative',
    professionGu: 'એડવોકેટ / જાહેર પ્રતિનિધિ',
    criminalCasesDeclared: 0,
    termHistory: [
      { term: '2022–2027', roleEn: 'MLA, Surat West', roleGu: 'ધારાસભ્ય, સુરત પશ્ચિમ', party: 'BJP' },
      { term: '2017–2022', roleEn: 'MLA & Cabinet Minister (R&B)', roleGu: 'ધારાસભ્ય અને કેબિનેટ મંત્રી', party: 'BJP' },
      { term: '2013–2017', roleEn: 'MLA, Surat West', roleGu: 'ધારાસભ્ય, સુરત પશ્ચિમ', party: 'BJP' },
    ],
  },
};

interface SeatUpdate2026 {
  nameGu?: string;
  roleNoteEn?: string;
  roleNoteGu?: string;
  electionResult?: ElectionResultRecord;
  termHistory?: TermHistoryItem[];
  lastVerified?: string;
}

const SEAT_UPDATES_2026: Record<number, SeatUpdate2026> = {
  7: {
    nameGu: 'સ્વરૂપજી ઠાકોર',
    roleNoteEn: 'Won Nov 23, 2024 by-election (seat vacated after Geniben Thakor won Banaskantha LS) · Vav-Tharad district (eff. Oct 2, 2025)',
    roleNoteGu: '૨૩ નવેમ્બર ૨૦૨૪ પેટા-ચૂંટણી વિજેતા · વાવ-થરાદ જિલ્લો (ઓક્ટોબર ૨૦૨૫થી)',
    electionResult: {
      electionYear: 2024,
      winnerVotes: 92176,
      runnerUpName: 'Gulabsinh Rajput',
      runnerUpParty: 'INC',
      marginVotes: 2442,
      voteSharePercent: 42.02,
      turnoutPercent: 70.55,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI 2024 By-Election',
      sourceUrl: ECI_RESULTS_URL,
    },
    termHistory: [
      { term: 'Nov 2024–Present', roleEn: 'MLA, Vav (by-election winner)', roleGu: 'ધારાસભ્ય, વાવ (પેટા-ચૂંટણી વિજેતા)', party: 'BJP' },
      { term: '2022–Jun 2024', roleEn: 'Held by Geniben Thakor (elected LS MP)', roleGu: 'ગેનીબેન ઠાકોર (લોકસભા સાંસદ બન્યા)', party: 'INC' },
    ],
    lastVerified: 'Nov 2024 By-Election · Checked Dec 22, 2026',
  },
  22: {
    roleNoteEn: 'Cabinet Minister — Energy & Petrochemicals, Panchayat, Legislative Affairs (Oct 2025 reshuffle)',
    roleNoteGu: 'કેબિનેટ મંત્રી — ઊર્જા, પેટ્રોકેમિકલ્સ અને પંચાયત',
  },
  24: {
    nameGu: 'રાજેન્દ્ર ચાવડા',
    roleNoteEn: 'Won June 23, 2025 by-election following demise of Karsanbhai Solanki (BJP)',
    roleNoteGu: 'કરસનભાઈ સોલંકીના નિધન બાદ ૨૩ જૂન ૨૦૨૫ પેટા-ચૂંટણી વિજેતા',
    electionResult: {
      electionYear: 2025,
      winnerVotes: 99742,
      runnerUpName: 'Ramesh Chavda',
      runnerUpParty: 'INC',
      marginVotes: 39452,
      voteSharePercent: 59.39,
      turnoutPercent: 57.9,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI 2025 By-Election',
      sourceUrl: ECI_RESULTS_URL,
    },
    termHistory: [
      { term: 'Jun 2025–Present', roleEn: 'MLA, Kadi (SC) (by-election winner)', roleGu: 'ધારાસભ્ય, કડી (SC) (પેટા-ચૂંટણી)', party: 'BJP' },
      { term: '2022–2025', roleEn: 'Held by Karsanbhai Solanki', roleGu: 'કરસનભાઈ સોલંકી', party: 'BJP' },
    ],
    lastVerified: 'Jun 2025 By-Election · Checked Dec 22, 2026',
  },
  26: {
    nameGu: 'ડૉ. સી. જે. ચાવડા',
    roleNoteEn: 'Re-elected on BJP ticket in June 4, 2024 by-election after resigning from INC',
    roleNoteGu: 'INCમાંથી રાજીનામું આપ્યા બાદ ૪ જૂન ૨૦૨૪ પેટા-ચૂંટણીમાં BJPમાંથી વિજેતા',
    electionResult: {
      electionYear: 2024,
      winnerVotes: 74759,
      runnerUpName: 'Dinesh Patel',
      runnerUpParty: 'INC',
      marginVotes: 56228,
      turnoutPercent: 64.0,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI 2024 By-Election',
      sourceUrl: ECI_RESULTS_URL,
    },
    termHistory: [
      { term: 'Jun 2024–Present', roleEn: 'MLA, Vijapur (by-election winner)', roleGu: 'ધારાસભ્ય, વિજાપુર (પેટા-ચૂંટણી)', party: 'BJP' },
      { term: '2022–Jan 2024', roleEn: 'MLA, Vijapur (resigned)', roleGu: 'ધારાસભ્ય, વિજાપુર (રાજીનામું)', party: 'INC' },
    ],
    lastVerified: 'Jun 2024 By-Election · Checked Dec 22, 2026',
  },
  72: {
    roleNoteEn: 'Cabinet Minister — Labour, Skill Development & Rural Development (Oct 2025 reshuffle)',
    roleNoteGu: 'કેબિનેટ મંત્રી — શ્રમ, કૌશલ્ય વિકાસ અને ગ્રામ વિકાસ',
  },
  78: {
    roleNoteEn: 'Minister of State (inducted in Oct 2025 cabinet reshuffle)',
    roleNoteGu: 'રાજ્ય મંત્રી (ઓક્ટોબર ૨૦૨૫ મંત્રીમંડળ ફેરબદલમાં સમાવેશ)',
  },
  83: {
    nameGu: 'અર્જુન મોઢવાડિયા',
    roleNoteEn: 'Cabinet Minister (Oct 2025) · Re-elected BJP in June 2024 by-election after resigning from INC',
    roleNoteGu: 'કેબિનેટ મંત્રી (ઓક્ટોબર ૨૦૨૫) · જૂન ૨૦૨૪ પેટા-ચૂંટણી વિજેતા',
    electionResult: {
      electionYear: 2024,
      winnerVotes: 133163,
      runnerUpName: 'Odedara Raju Bhima',
      runnerUpParty: 'INC',
      marginVotes: 116808,
      turnoutPercent: 57.99,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI 2024 By-Election',
      sourceUrl: buildAssemblyWikiUrl('Porbandar'),
    },
    termHistory: [
      { term: 'Oct 2025–Present', roleEn: 'Cabinet Minister & MLA, Porbandar', roleGu: 'કેબિનેટ મંત્રી અને ધારાસભ્ય, પોરબંદર', party: 'BJP' },
      { term: 'Jun 2024–Present', roleEn: 'MLA, Porbandar (by-election winner)', roleGu: 'ધારાસભ્ય, પોરબંદર (પેટા-ચૂંટણી વિજેતા)', party: 'BJP' },
      { term: '2022–Mar 2024', roleEn: 'MLA, Porbandar (resigned)', roleGu: 'ધારાસભ્ય, પોરબંદર (રાજીનામું)', party: 'INC' },
    ],
    lastVerified: 'Jun 2024 By-Election · Checked Dec 22, 2026',
  },
  85: {
    nameGu: 'અરવિંદભાઈ લાડાણી',
    roleNoteEn: 'Re-elected on BJP ticket in June 4, 2024 by-election after resigning from INC',
    roleNoteGu: 'INCમાંથી રાજીનામું આપ્યા બાદ જૂન ૨૦૨૪ પેટા-ચૂંટણીમાં BJPમાંથી વિજેતા',
    electionResult: {
      electionYear: 2024,
      winnerVotes: 82017,
      runnerUpName: 'Haribhai Govindbhai Kansagara',
      runnerUpParty: 'INC',
      marginVotes: 31016,
      voteSharePercent: 60.03,
      turnoutPercent: 53.93,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI 2024 By-Election',
      sourceUrl: buildAssemblyWikiUrl('Manavadar'),
    },
    termHistory: [
      { term: 'Jun 2024–Present', roleEn: 'MLA, Manavadar (by-election winner)', roleGu: 'ધારાસભ્ય, માણાવદર (પેટા-ચૂંટણી વિજેતા)', party: 'BJP' },
      { term: '2022–Mar 2024', roleEn: 'MLA, Manavadar (resigned)', roleGu: 'ધારાસભ્ય, માણાવદર (રાજીનામું)', party: 'INC' },
    ],
    lastVerified: 'Jun 2024 By-Election · Checked Dec 22, 2026',
  },
  87: {
    nameGu: 'ગોપાલ ઈટાલિયા',
    roleNoteEn: 'Won June 23, 2025 by-election after Bhupendrabhai Bhayani (AAP) resigned',
    roleNoteGu: 'ભૂપેન્દ્રભાઈ ભાયાણીના રાજીનામા બાદ ૨૩ જૂન ૨૦૨૫ પેટા-ચૂંટણી વિજેતા',
    electionResult: {
      electionYear: 2025,
      winnerVotes: 75942,
      runnerUpName: 'Kirit Patel',
      runnerUpParty: 'BJP',
      marginVotes: 17554,
      turnoutPercent: 56.89,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI 2025 By-Election',
      sourceUrl: buildAssemblyWikiUrl('Visavadar'),
    },
    termHistory: [
      { term: 'Jun 2025–Present', roleEn: 'MLA, Visavadar (by-election winner)', roleGu: 'ધારાસભ્ય, વિસાવદર (પેટા-ચૂંટણી)', party: 'AAP' },
      { term: '2022–Dec 2023', roleEn: 'Held by Bhupendrabhai Bhayani (resigned)', roleGu: 'ભૂપેન્દ્રભાઈ ભાયાણી (રાજીનામું)', party: 'AAP' },
    ],
    lastVerified: 'Jun 2025 By-Election · Checked Dec 22, 2026',
  },
  92: {
    roleNoteEn: 'Cabinet Minister — Education sector (Oct 2025 cabinet reshuffle)',
    roleNoteGu: 'કેબિનેટ મંત્રી — શિક્ષણ વિભાગ (ઓક્ટોબર ૨૦૨૫)',
  },
  105: {
    roleNoteEn: 'Cabinet Minister — Agriculture, Cooperation & Fisheries (Oct 2025 reshuffle)',
    roleNoteGu: 'કેબિનેટ મંત્રી — કૃષિ, સહકાર અને મત્સ્યોદ્યોગ',
  },
  107: {
    roleNoteEn: 'Elected on AAP ticket (2022); resigned party posts and suspended by AAP for 5 years in June 2025',
    roleNoteGu: '૨૦૨૨માં AAPમાંથી વિજેતા; જૂન ૨૦૨૫માં AAPમાંથી ૫ વર્ષ માટે સસ્પેન્ડ',
    termHistory: [
      { term: 'Jun 2025–Present', roleEn: 'MLA, Botad (suspended from AAP)', roleGu: 'ધારાસભ્ય, બોટાદ (AAPમાંથી સસ્પેન્ડ)', party: 'AAP' },
      { term: '2022–Jun 2025', roleEn: 'MLA, Botad', roleGu: 'ધારાસભ્ય, બોટાદ', party: 'AAP' },
    ],
    lastVerified: 'Checked Dec 22, 2026',
  },
  108: {
    nameGu: 'ચિરાગકુમાર અરવિંદભાઈ પટેલ',
    roleNoteEn: 'Re-elected on BJP ticket in June 4, 2024 by-election after resigning from INC',
    roleNoteGu: 'INCમાંથી રાજીનામું આપ્યા બાદ જૂન ૨૦૨૪ પેટા-ચૂંટણીમાં BJPમાંથી વિજેતા',
    electionResult: {
      electionYear: 2024,
      winnerVotes: 88457,
      runnerUpName: 'Mahendrasinh Harisinh Parmar',
      runnerUpParty: 'INC',
      marginVotes: 38328,
      voteSharePercent: 56.3,
      turnoutPercent: 66.28,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI 2024 By-Election',
      sourceUrl: buildAssemblyWikiUrl('Khambhat'),
    },
    termHistory: [
      { term: 'Jun 2024–Present', roleEn: 'MLA, Khambhat (by-election winner)', roleGu: 'ધારાસભ્ય, ખંભાત (પેટા-ચૂંટણી વિજેતા)', party: 'BJP' },
      { term: '2022–Dec 2023', roleEn: 'MLA, Khambhat (resigned)', roleGu: 'ધારાસભ્ય, ખંભાત (રાજીનામું)', party: 'INC' },
    ],
    lastVerified: 'Jun 2024 By-Election · Checked Dec 22, 2026',
  },
  109: {
    roleNoteEn: 'Cabinet Minister (Oct 2025 cabinet reshuffle)',
    roleNoteGu: 'કેબિનેટ મંત્રી (ઓક્ટોબર ૨૦૨૫ ફેરબદલ)',
  },
  111: {
    nameGu: 'હર્ષદભાઈ ગોવિંદભાઈ પરમાર',
    roleNoteEn: 'Won May 4, 2026 by-election following demise of Govindbhai Parmar (March 6, 2026)',
    roleNoteGu: 'ગોવિંદભાઈ પરમારના નિધન બાદ ૪ મે ૨૦૨૬ પેટા-ચૂંટણી વિજેતા',
    electionResult: {
      electionYear: 2026,
      winnerVotes: 85500,
      runnerUpName: 'Bhrugurajsinh Chauhan',
      runnerUpParty: 'INC',
      marginVotes: 30743,
      voteSharePercent: 58.88,
      runnerUpVoteSharePercent: 37.71,
      turnoutPercent: 59.04,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI May 2026 By-Election',
      sourceUrl: buildAssemblyWikiUrl('Umreth'),
    },
    termHistory: [
      { term: 'May 2026–Present', roleEn: 'MLA, Umreth (by-election winner)', roleGu: 'ધારાસભ્ય, ઉમરેઠ (પેટા-ચૂંટણી)', party: 'BJP' },
      { term: '2022–Mar 2026', roleEn: 'Held by Govindbhai Parmar', roleGu: 'ગોવિંદભાઈ પરમાર', party: 'BJP' },
    ],
    lastVerified: 'May 2026 By-Election · Checked Dec 22, 2026',
  },
  136: {
    nameGu: 'ધર્મેન્દ્રસિંહ વાઘેલા',
    roleNoteEn: 'Re-elected on BJP ticket in June 4, 2024 by-election after resigning as Independent MLA',
    roleNoteGu: 'અપક્ષ તરીકે રાજીનામું આપ્યા બાદ જૂન ૨૦૨૪ પેટા-ચૂંટણીમાં BJPમાંથી વિજેતા',
    electionResult: {
      electionYear: 2024,
      winnerVotes: 127446,
      runnerUpName: 'Kanubhai Punjabhai Gohil',
      runnerUpParty: 'INC',
      marginVotes: 82108,
      voteSharePercent: 72.1,
      turnoutPercent: 70.2,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI 2024 By-Election',
      sourceUrl: buildAssemblyWikiUrl('Vaghodia'),
    },
    termHistory: [
      { term: 'Jun 2024–Present', roleEn: 'MLA, Vaghodia (by-election winner)', roleGu: 'ધારાસભ્ય, વાઘોડિયા (પેટા-ચૂંટણી વિજેતા)', party: 'BJP' },
      { term: '2022–Jan 2024', roleEn: 'MLA, Vaghodia (resigned)', roleGu: 'ધારાસભ્ય, વાઘોડિયા (રાજીનામું)', party: 'IND' },
    ],
    lastVerified: 'Jun 2024 By-Election · Checked Dec 22, 2026',
  },
  145: {
    nameGu: 'સતેન્દ્રભાઈ (સતીશ) ગોવિંદભાઈ પટેલ',
    roleNoteEn: 'Won Aug 3, 2026 by-election following demise of veteran MLA Yogesh Patel (June 2, 2026)',
    roleNoteGu: 'યોગેશ પટેલના નિધન બાદ ૩ ઓગસ્ટ ૨૦૨૬ પેટા-ચૂંટણી વિજેતા',
    electionResult: {
      electionYear: 2026,
      winnerVotes: 55481,
      runnerUpName: 'Bhikhabhai Rabari',
      runnerUpParty: 'INC',
      marginVotes: 30630,
      voteSharePercent: 67.19,
      runnerUpVoteSharePercent: 30.09,
      turnoutPercent: 37.5,
      stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
      sourceName: 'ECI Aug 2026 By-Election',
      sourceUrl: ECI_RESULTS_URL,
    },
    termHistory: [
      { term: 'Aug 2026–Present', roleEn: 'MLA, Manjalpur (by-election winner)', roleGu: 'ધારાસભ્ય, માંજલપુર (પેટા-ચૂંટણી)', party: 'BJP' },
      { term: '2022–Jun 2026', roleEn: 'Held by Yogeshbhai Patel', roleGu: 'યોગેશભાઈ પટેલ', party: 'BJP' },
    ],
    lastVerified: 'Aug 2026 By-Election · Checked Dec 22, 2026',
  },
  176: {
    roleNoteEn: 'Cabinet Minister — Tribal Development & Cottage Industries (Oct 2025 reshuffle)',
    roleNoteGu: 'કેબિનેટ મંત્રી — આદિજાતિ વિકાસ અને કુટીર ઉદ્યોગ',
  },
  180: {
    roleNoteEn: 'Cabinet Minister — Finance, Urban Development & Urban Housing (Oct 2025 reshuffle)',
    roleNoteGu: 'કેબિનેટ મંત્રી — નાણાં અને શહેરી વિકાસ',
  },
};

function slugifySeat(name: string, acNumber: number): string {
  const cleaned = name
    .toLowerCase()
    .replace(/\(sc\)|\(st\)/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || `ac-${acNumber}`;
}

// Verified office updates through Dec 22, 2026 (Oct 17, 2025 cabinet reshuffle,
// Dec 25, 2025 Deputy Speaker resignation, Feb 16, 2026 Deputy Speaker election, Oct 2, 2025 Vav-Tharad district).
const DEC2026_ROLE_AUDIT: Record<number, { roleEn: string; roleGu: string; attNoteEn?: string; attNoteGu?: string }> = {
  4: {
    roleEn: 'Minister of State (inducted Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'રાજ્ય મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં સમાવેશ)',
    attNoteEn: 'Latest PRS CSV reflects pre-ministerial period (Dec 2022–Mar 2025), before Oct 2025 induction as Minister of State.',
    attNoteGu: 'તાજેતરની PRS CSV ઓક્ટોબર ૨૦૨૫માં મંત્રી બનતા પહેલાના સમયગાળાની (ડિસે ૨૦૨૨–માર્ચ ૨૦૨૫) છે.',
  },
  7: {
    roleEn: 'Minister of State (Oct 17, 2025) · Vav-Tharad district (notified Sep 24, 2025; effective Oct 2, 2025)',
    roleGu: 'રાજ્ય મંત્રી (ઓક્ટો ૨૦૨૫) · વાવ-થરાદ જિલ્લો (અમલ: ૨ ઓક્ટો ૨૦૨૫)',
    attNoteEn: 'Latest PRS CSV reflects pre-ministerial period through Mar 2025, before Oct 2025 induction as MoS.',
    attNoteGu: 'તાજેતરની PRS CSV ઓક્ટોબર ૨૦૨૫માં મંત્રી બનતા પહેલાના સમયગાળાની (માર્ચ ૨૦૨૫ સુધી) છે.',
  },
  8: {
    roleEn: 'Speaker, 15th Gujarat Legislative Assembly (since Dec 2022) · HQ of Vav-Tharad district (effective Oct 2, 2025)',
    roleGu: 'અધ્યક્ષ, ૧૫મી ગુજરાત વિધાનસભા · વાવ-થરાદ જિલ્લાનું મુખ્ય મથક (અમલ: ૨ ઓક્ટો ૨૦૨૫)',
  },
  13: {
    roleEn: 'Minister of State (inducted Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'રાજ્ય મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં સમાવેશ)',
    attNoteEn: 'Latest PRS CSV reflects pre-ministerial period (Dec 2022–Mar 2025), before Oct 2025 induction as MoS.',
    attNoteGu: 'તાજેતરની PRS CSV ઓક્ટોબર ૨૦૨૫માં મંત્રી બનતા પહેલાના સમયગાળાની છે.',
  },
  14: {
    roleEn: 'Part of Vav-Tharad district (34th district; notified Sep 24, 2025, effective Oct 2, 2025)',
    roleGu: 'વાવ-થરાદ જિલ્લાનો ભાગ (૩૪મો જિલ્લો; અમલ: ૨ ઓક્ટો ૨૦૨૫)',
  },
  19: {
    roleEn: 'Former Cabinet Minister (stepped down in Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'પૂર્વ કેબિનેટ મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં પદ છોડ્યું)',
    attNoteEn: 'PRS CSV (Dec 2022–Mar 2025) omits attendance because this MLA served as a Minister during that reporting window; post-Oct 2025 sitting data is not yet published.',
    attNoteGu: 'ડિસે ૨૦૨૨–માર્ચ ૨૦૨૫ દરમિયાન મંત્રી હોવાથી PRS CSVમાં હાજરી નથી; ઓક્ટો ૨૦૨૫ પછીનો ડેટા હજુ પ્રકાશિત નથી.',
  },
  22: {
    roleEn: 'Cabinet Minister — Energy, Petrochemicals, Panchayat & Parliamentary Affairs (retained Oct 17, 2025)',
    roleGu: 'કેબિનેટ મંત્રી — ઊર્જા, પેટ્રોકેમિકલ્સ, પંચાયત અને સંસદીય બાબતો',
  },
  30: {
    roleEn: 'Minister of State (inducted Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'રાજ્ય મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં સમાવેશ)',
    attNoteEn: 'Latest PRS CSV reflects pre-ministerial period (Dec 2022–Mar 2025), before Oct 2025 induction as MoS.',
    attNoteGu: 'તાજેતરની PRS CSV ઓક્ટોબર ૨૦૨૫માં મંત્રી બનતા પહેલાના સમયગાળાની છે.',
  },
  31: {
    roleEn: 'Former Minister of State (stepped down in Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'પૂર્વ રાજ્ય મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં પદ છોડ્યું)',
    attNoteEn: 'PRS CSV (Dec 2022–Mar 2025) omits attendance because this MLA served as a Minister during that reporting window; post-Oct 2025 data is not yet published.',
    attNoteGu: 'ડિસે ૨૦૨૨–માર્ચ ૨૦૨૫ દરમિયાન મંત્રી હોવાથી PRS CSVમાં હાજરી નથી; ઓક્ટો ૨૦૨૫ પછીનો ડેટા હજુ પ્રકાશિત નથી.',
  },
  46: {
    roleEn: 'Former Minister of State (stepped down in Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'પૂર્વ રાજ્ય મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં પદ છોડ્યું)',
    attNoteEn: 'PRS CSV (Dec 2022–Mar 2025) omits attendance because this MLA served as a Minister during that reporting window; post-Oct 2025 data is not yet published.',
    attNoteGu: 'ડિસે ૨૦૨૨–માર્ચ ૨૦૨૫ દરમિયાન મંત્રી હોવાથી PRS CSVમાં હાજરી નથી; ઓક્ટો ૨૦૨૫ પછીનો ડેટા હજુ પ્રકાશિત નથી.',
  },
  56: {
    roleEn: 'Minister of State (inducted Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'રાજ્ય મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં સમાવેશ)',
    attNoteEn: 'Latest PRS CSV reflects pre-ministerial period (Dec 2022–Mar 2025), before Oct 2025 induction as MoS.',
    attNoteGu: 'તાજેતરની PRS CSV ઓક્ટોબર ૨૦૨૫માં મંત્રી બનતા પહેલાના સમયગાળાની છે.',
  },
  65: {
    roleEn: 'Minister of State (inducted Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'રાજ્ય મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં સમાવેશ)',
    attNoteEn: 'Latest PRS CSV reflects pre-ministerial period (Dec 2022–Mar 2025), before Oct 2025 induction as MoS.',
    attNoteGu: 'તાજેતરની PRS CSV ઓક્ટોબર ૨૦૨૫માં મંત્રી બનતા પહેલાના સમયગાળાની છે.',
  },
  71: {
    roleEn: 'Former Cabinet Minister (stepped down in Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'પૂર્વ કેબિનેટ મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં પદ છોડ્યું)',
    attNoteEn: 'PRS CSV (Dec 2022–Mar 2025) omits attendance because this MLA served as a Minister during that reporting window; post-Oct 2025 data is not yet published.',
    attNoteGu: 'ડિસે ૨૦૨૨–માર્ચ ૨૦૨૫ દરમિયાન મંત્રી હોવાથી PRS CSVમાં હાજરી નથી; ઓક્ટો ૨૦૨૫ પછીનો ડેટા હજુ પ્રકાશિત નથી.',
  },
  77: {
    roleEn: 'Former Cabinet Minister (stepped down in Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'પૂર્વ કેબિનેટ મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં પદ છોડ્યું)',
    attNoteEn: 'PRS CSV (Dec 2022–Mar 2025) omits attendance because this MLA served as a Minister during that reporting window; post-Oct 2025 data is not yet published.',
    attNoteGu: 'ડિસે ૨૦૨૨–માર્ચ ૨૦૨૫ દરમિયાન મંત્રી હોવાથી PRS CSVમાં હાજરી નથી; ઓક્ટો ૨૦૨૫ પછીનો ડેટા હજુ પ્રકાશિત નથી.',
  },
  78: {
    roleEn: 'Minister of State — Education sector (inducted Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'રાજ્ય મંત્રી — શિક્ષણ (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં સમાવેશ)',
    attNoteEn: 'Latest PRS CSV reflects pre-ministerial period (Dec 2022–Mar 2025), before Oct 2025 induction as MoS.',
    attNoteGu: 'તાજેતરની PRS CSV ઓક્ટોબર ૨૦૨૫માં મંત્રી બનતા પહેલાના સમયગાળાની છે.',
  },
  81: {
    roleEn: 'Former Cabinet Minister (stepped down in Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'પૂર્વ કેબિનેટ મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં પદ છોડ્યું)',
    attNoteEn: 'PRS CSV (Dec 2022–Mar 2025) omits attendance because this MLA served as a Minister during that reporting window; post-Oct 2025 data is not yet published.',
    attNoteGu: 'ડિસે ૨૦૨૨–માર્ચ ૨૦૨૫ દરમિયાન મંત્રી હોવાથી PRS CSVમાં હાજરી નથી; ઓક્ટો ૨૦૨૫ પછીનો ડેટા હજુ પ્રકાશિત નથી.',
  },
  83: {
    roleEn: 'Cabinet Minister — Forest, Environment & Science (Oct 17, 2025) · Re-elected BJP in Jun 2024 by-election',
    roleGu: 'કેબિનેટ મંત્રી — વન, પર્યાવરણ અને વિજ્ઞાન (ઓક્ટો ૨૦૨૫) · જૂન ૨૦૨૪ પેટા-ચૂંટણી વિજેતા',
    attNoteEn: 'Latest PRS CSV reflects pre-ministerial period (Dec 2022–Mar 2025, listed under 2022 INC entry before Jun 2024 BJP re-election & Oct 2025 Cabinet induction).',
    attNoteGu: 'તાજેતરની PRS CSV ઓક્ટોબર ૨૦૨૫માં મંત્રી બનતા પહેલાના સમયગાળાની છે (જૂન ૨૦૨૪માં BJPમાંથી પુનઃ ચૂંટાયા પહેલાંની INC નોંધ સહિત).',
  },
  92: {
    roleEn: 'Cabinet Minister (inducted Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'કેબિનેટ મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં સમાવેશ)',
    attNoteEn: 'Latest PRS CSV reflects pre-ministerial period (Dec 2022–Mar 2025), before Oct 2025 induction as Cabinet Minister.',
    attNoteGu: 'તાજેતરની PRS CSV ઓક્ટોબર ૨૦૨૫માં મંત્રી બનતા પહેલાના સમયગાળાની છે.',
  },
  95: {
    roleEn: 'Minister of State (inducted Oct 17, 2025; formerly Deputy Chief Whip)',
    roleGu: 'રાજ્ય મંત્રી (૧૭ ઓક્ટો ૨૦૨૫; અગાઉ નાયબ મુખ્ય દંડક)',
    attNoteEn: 'PRS CSV (Dec 2022–Mar 2025) omits attendance because this MLA served as Deputy Chief Whip during that period and became MoS in Oct 2025.',
    attNoteGu: 'ડિસે ૨૦૨૨–માર્ચ ૨૦૨૫ દરમિયાન નાયબ મુખ્ય દંડક હોવાથી PRS CSVમાં હાજરી નથી; ઓક્ટો ૨૦૨૫માં રાજ્ય મંત્રી બન્યા.',
  },
  103: {
    roleEn: 'Minister of State (Independent Charge · retained Oct 17, 2025)',
    roleGu: 'રાજ્ય મંત્રી (સ્વતંત્ર હવાલો · ઓક્ટો ૨૦૨૫માં યથાવત્)',
  },
  105: {
    roleEn: 'Cabinet Minister — Agriculture, Cooperation & Fisheries (inducted Oct 17, 2025)',
    roleGu: 'કેબિનેટ મંત્રી — કૃષિ, સહકાર અને મત્સ્યોદ્યોગ (ઓક્ટો ૨૦૨૫)',
    attNoteEn: 'Latest PRS CSV reflects pre-ministerial period (Dec 2022–Mar 2025), before Oct 2025 induction as Cabinet Minister.',
    attNoteGu: 'તાજેતરની PRS CSV ઓક્ટોબર ૨૦૨૫માં મંત્રી બનતા પહેલાના સમયગાળાની છે.',
  },
  109: {
    roleEn: 'Cabinet Minister (inducted Oct 17, 2025; formerly Deputy Chief Whip)',
    roleGu: 'કેબિનેટ મંત્રી (ઓક્ટો ૨૦૨૫; અગાઉ નાયબ મુખ્ય દંડક)',
    attNoteEn: 'PRS CSV (Dec 2022–Mar 2025) omits attendance because this MLA served as Deputy Chief Whip during that window and became Cabinet Minister in Oct 2025.',
    attNoteGu: 'ડિસે ૨૦૨૨–માર્ચ ૨૦૨૫ દરમિયાન નાયબ મુખ્ય દંડક હોવાથી PRS CSVમાં હાજરી નથી; ઓક્ટો ૨૦૨૫માં કેબિનેટ મંત્રી બન્યા.',
  },
  113: {
    roleEn: 'Minister of State (inducted Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'રાજ્ય મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં સમાવેશ)',
    attNoteEn: 'Latest PRS CSV reflects pre-ministerial period (Dec 2022–Mar 2025), before Oct 2025 induction as MoS.',
    attNoteGu: 'તાજેતરની PRS CSV ઓક્ટોબર ૨૦૨૫માં મંત્રી બનતા પહેલાના સમયગાળાની છે.',
  },
  118: {
    roleEn: 'Minister of State (inducted Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'રાજ્ય મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં સમાવેશ)',
    attNoteEn: 'Latest PRS CSV reflects pre-ministerial period (Dec 2022–Mar 2025), before Oct 2025 induction as MoS.',
    attNoteGu: 'તાજેતરની PRS CSV ઓક્ટોબર ૨૦૨૫માં મંત્રી બનતા પહેલાના સમયગાળાની છે.',
  },
  123: {
    roleEn: 'Former Cabinet Minister (stepped down in Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'પૂર્વ કેબિનેટ મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં પદ છોડ્યું)',
    attNoteEn: 'PRS CSV (Dec 2022–Mar 2025) omits attendance because this MLA served as a Minister during that reporting window; post-Oct 2025 data is not yet published.',
    attNoteGu: 'ડિસે ૨૦૨૨–માર્ચ ૨૦૨૫ દરમિયાન મંત્રી હોવાથી PRS CSVમાં હાજરી નથી; ઓક્ટો ૨૦૨૫ પછીનો ડેટા હજુ પ્રકાશિત નથી.',
  },
  124: {
    roleEn: 'Former Deputy Speaker (resigned post Dec 25, 2025; replaced by Purnesh Modi on Feb 16, 2026)',
    roleGu: 'પૂર્વ ઉપાધ્યક્ષ (૨૫ ડિસે ૨૦૨૫ના રોજ રાજીનામું; પૂર્ણેશ મોદી નવા ઉપાધ્યક્ષ)',
    attNoteEn: 'PRS CSV (Dec 2022–Mar 2025) still labels him Deputy Speaker and omits attendance because he held that post during that period; post-Dec 2025 sitting data is not yet published.',
    attNoteGu: 'ડિસે ૨૦૨૨–માર્ચ ૨૦૨૫ દરમિયાન ઉપાધ્યક્ષ હોવાથી PRS CSVમાં હાજરી નથી; ૨૫ ડિસે ૨૦૨૫ પછીનો ડેટા હજુ પ્રકાશિત નથી.',
  },
  129: {
    roleEn: 'Minister of State (inducted Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'રાજ્ય મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં સમાવેશ)',
    attNoteEn: 'Latest PRS CSV reflects pre-ministerial period (Dec 2022–Mar 2025), before Oct 2025 induction as MoS.',
    attNoteGu: 'તાજેતરની PRS CSV ઓક્ટોબર ૨૦૨૫માં મંત્રી બનતા પહેલાના સમયગાળાની છે.',
  },
  134: {
    roleEn: 'Former Minister of State (stepped down in Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'પૂર્વ રાજ્ય મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં પદ છોડ્યું)',
    attNoteEn: 'PRS CSV (Dec 2022–Mar 2025) omits attendance because this MLA served as a Minister during that reporting window; post-Oct 2025 data is not yet published.',
    attNoteGu: 'ડિસે ૨૦૨૨–માર્ચ ૨૦૨૫ દરમિયાન મંત્રી હોવાથી PRS CSVમાં હાજરી નથી; ઓક્ટો ૨૦૨૫ પછીનો ડેટા હજુ પ્રકાશિત નથી.',
  },
  141: {
    roleEn: 'Minister of State — Independent Charge (inducted Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'રાજ્ય મંત્રી — સ્વતંત્ર હવાલો (ઓક્ટો ૨૦૨૫)',
    attNoteEn: 'Latest PRS CSV reflects pre-ministerial period (Dec 2022–Mar 2025), before Oct 2025 induction as MoS (IC).',
    attNoteGu: 'તાજેતરની PRS CSV ઓક્ટોબર ૨૦૨૫માં મંત્રી બનતા પહેલાના સમયગાળાની છે.',
  },
  154: {
    roleEn: 'Minister of State — Independent Charge (inducted Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'રાજ્ય મંત્રી — સ્વતંત્ર હવાલો (ઓક્ટો ૨૦૨૫)',
    attNoteEn: 'Latest PRS CSV reflects pre-ministerial period (Dec 2022–Mar 2025), before Oct 2025 induction as MoS (IC).',
    attNoteGu: 'તાજેતરની PRS CSV ઓક્ટોબર ૨૦૨૫માં મંત્રી બનતા પહેલાના સમયગાળાની છે.',
  },
  155: {
    roleEn: 'Former Minister of State (stepped down in Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'પૂર્વ રાજ્ય મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં પદ છોડ્યું)',
    attNoteEn: 'PRS CSV (Dec 2022–Mar 2025) omits attendance because this MLA served as a Minister during that reporting window; post-Oct 2025 data is not yet published.',
    attNoteGu: 'ડિસે ૨૦૨૨–માર્ચ ૨૦૨૫ દરમિયાન મંત્રી હોવાથી PRS CSVમાં હાજરી નથી; ઓક્ટો ૨૦૨૫ પછીનો ડેટા હજુ પ્રકાશિત નથી.',
  },
  157: {
    roleEn: 'Former Minister of State (stepped down in Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'પૂર્વ રાજ્ય મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં પદ છોડ્યું)',
    attNoteEn: 'PRS CSV (Dec 2022–Mar 2025) omits attendance because this MLA served as a Minister during that reporting window; post-Oct 2025 data is not yet published.',
    attNoteGu: 'ડિસે ૨૦૨૨–માર્ચ ૨૦૨૫ દરમિયાન મંત્રી હોવાથી PRS CSVમાં હાજરી નથી; ઓક્ટો ૨૦૨૫ પછીનો ડેટા હજુ પ્રકાશિત નથી.',
  },
  158: {
    roleEn: 'Minister of State — Independent Charge (retained Oct 17, 2025 reshuffle)',
    roleGu: 'રાજ્ય મંત્રી — સ્વતંત્ર હવાલો (ઓક્ટો ૨૦૨૫માં યથાવત્)',
  },
  167: {
    roleEn: 'Deputy Speaker, 15th Gujarat Legislative Assembly (elected Feb 16, 2026; succeeded Jethabhai Ahir)',
    roleGu: 'ઉપાધ્યક્ષ, ૧૫મી ગુજરાત વિધાનસભા (૧૬ ફેબ્રુ ૨૦૨૬ના રોજ ચૂંટાયા)',
    attNoteEn: 'Latest PRS CSV reflects period before Feb 16, 2026 election as Deputy Speaker (Dec 2022–Mar 2025).',
    attNoteGu: 'તાજેતરની PRS CSV ૧૬ ફેબ્રુ ૨૦૨૬ના રોજ ઉપાધ્યક્ષ બનતા પહેલાના સમયગાળાની છે.',
  },
  172: {
    roleEn: 'Minister of State (inducted Oct 17, 2025 cabinet reshuffle)',
    roleGu: 'રાજ્ય મંત્રી (૧૭ ઓક્ટોબર ૨૦૨૫ ફેરબદલમાં સમાવેશ)',
    attNoteEn: 'Latest PRS CSV reflects pre-ministerial period (Dec 2022–Mar 2025), before Oct 2025 induction as MoS.',
    attNoteGu: 'તાજેતરની PRS CSV ઓક્ટોબર ૨૦૨૫માં મંત્રી બનતા પહેલાના સમયગાળાની છે.',
  },
  176: {
    roleEn: 'Cabinet Minister — Tribal Development & Cottage Industries (Oct 17, 2025 reshuffle)',
    roleGu: 'કેબિનેટ મંત્રી — આદિજાતિ વિકાસ અને કુટીર ઉદ્યોગ (ઓક્ટો ૨૦૨૫)',
    attNoteEn: 'Latest PRS CSV reflects pre-ministerial period (Dec 2022–Mar 2025), before Oct 2025 induction as Cabinet Minister.',
    attNoteGu: 'તાજેતરની PRS CSV ઓક્ટોબર ૨૦૨૫માં મંત્રી બનતા પહેલાના સમયગાળાની છે.',
  },
};

// Verified MyNeta / ADR 2022–2025 affidavit backfill for Cabinet Ministers, Assembly
// leadership, opposition leaders, by-election winners, and key urban/rural seats.
// Every figure below is strictly sourced from verified MyNeta/ECI search records;
// unverified sub-fields remain null/undefined and are hidden cleanly in the UI.
interface MlaAffidavitBackfill {
  professionEn?: string;
  professionGu?: string;
  educationEn?: string;
  educationGu?: string;
  netAssetsCr?: number;
  liabilitiesCr?: number;
  criminalCasesDeclared?: number;
  turnoutPercent?: number;
  sourceName?: string;
}

const VERIFIED_MLA_AFFIDAVIT_BACKFILL: Record<number, MlaAffidavitBackfill> = {
  // Complete professions for the 10 pre-existing detailed seats
  42: {
    professionEn: 'Legal Adviser & Charitable Trust Trustee',
    professionGu: 'કાનૂની સલાહકાર અને ટ્રસ્ટી (વર્ધમાન ચેરિટેબલ ટ્રસ્ટ)',
  },
  52: {
    professionEn: 'Family Cloth Business',
    professionGu: 'કૌટુંબિક કાપડનો વ્યવસાય',
  },
  53: {
    professionEn: 'Chemical Business',
    professionGu: 'કેમિકલ વ્યવસાય',
  },
  141: {
    professionEn: 'MLA / Social Service',
    professionGu: 'ધારાસભ્ય / સામાજિક સેવા',
  },
  142: {
    professionEn: 'Business',
    professionGu: 'વ્યવસાય',
  },
  165: {
    professionEn: 'Diamond Business',
    professionGu: 'હીરાનો વ્યવસાય',
  },
  // Verified Cabinet Ministers, Speaker, Former Ministers & Key Seats
  2: {
    professionEn: 'Advocate & Farming',
    professionGu: 'વકીલ અને ખેતી',
    netAssetsCr: 9.07,
    liabilitiesCr: 0.6,
    criminalCasesDeclared: 0,
    turnoutPercent: 65.77,
  },
  4: {
    netAssetsCr: 0.99,
    liabilitiesCr: 0.05,
    criminalCasesDeclared: 0,
  },
  7: {
    professionEn: 'Farming, Business & Social Work',
    professionGu: 'ખેતી, વ્યવસાય અને સામાજિક કાર્ય',
    netAssetsCr: 0.61,
    liabilitiesCr: 0.47,
    criminalCasesDeclared: 0,
    turnoutPercent: 75.0,
  },
  8: {
    professionEn: 'Social Service & Public Representative',
    professionGu: 'સામાજિક સેવા અને જાહેર પ્રતિનિધિ',
    netAssetsCr: 13.06,
    liabilitiesCr: 0.16,
    criminalCasesDeclared: 0,
    turnoutPercent: 85.2,
  },
  10: {
    professionEn: 'Agriculture & Social Work',
    professionGu: 'ખેતી અને સામાજિક કાર્ય',
    netAssetsCr: 1.13,
    liabilitiesCr: 0.15,
    criminalCasesDeclared: 0,
    turnoutPercent: 71.1,
  },
  13: {
    professionEn: 'Business & Agriculture',
    professionGu: 'વ્યવસાય અને ખેતી',
    netAssetsCr: 5.61,
    liabilitiesCr: 0.12,
    criminalCasesDeclared: 0,
  },
  19: {
    professionEn: 'Business & Farming',
    professionGu: 'વ્યવસાય અને ખેતી',
    netAssetsCr: 372.65,
    liabilitiesCr: 12.59,
    criminalCasesDeclared: 0,
    turnoutPercent: 67.9,
  },
  22: {
    professionEn: 'Business & Farming',
    professionGu: 'વ્યવસાય અને ખેતી',
    netAssetsCr: 15.74,
    liabilitiesCr: 2.5,
    criminalCasesDeclared: 1,
    turnoutPercent: 69.07,
  },
  24: {
    professionEn: 'Retired (Social Work)',
    professionGu: 'નિવૃત્ત (સામાજિક કાર્ય)',
    netAssetsCr: 0.34,
    liabilitiesCr: 0.005,
    criminalCasesDeclared: 0,
    sourceName: 'MyNeta / ECI (2025 By-Election)',
  },
  26: {
    professionEn: 'Builder & Land Business',
    professionGu: 'બિલ્ડર અને જમીન વ્યવસાય',
    netAssetsCr: 14.4,
    liabilitiesCr: 5.46,
    criminalCasesDeclared: 1,
    sourceName: 'MyNeta / ECI (2024 By-Election)',
  },
  28: {
    professionEn: 'Social Worker',
    professionGu: 'સામાજિક કાર્યકર',
    netAssetsCr: 2.29,
    liabilitiesCr: 0.15,
    criminalCasesDeclared: 0,
  },
  29: {
    professionEn: 'Medical Doctor',
    professionGu: 'ડૉક્ટર',
    netAssetsCr: 7.75,
    liabilitiesCr: 0.03,
    criminalCasesDeclared: 0,
  },
  31: {
    professionEn: 'Agriculture & Business',
    professionGu: 'ખેતી અને વ્યવસાય',
    netAssetsCr: 4.44,
    liabilitiesCr: 2.39,
    criminalCasesDeclared: 0,
    turnoutPercent: 68.2,
  },
  46: {
    professionEn: 'Textile Machinery Business & Infrastructure',
    professionGu: 'ટેક્સટાઇલ મશીનરી વ્યવસાય અને ઇન્ફ્રાસ્ટ્રક્ચર',
    netAssetsCr: 29.07,
    liabilitiesCr: 2.3,
    criminalCasesDeclared: 0,
  },
  47: {
    professionEn: 'Doctor',
    professionGu: 'ડૉક્ટર',
    netAssetsCr: 1.04,
    liabilitiesCr: 0.46,
    criminalCasesDeclared: 0,
  },
  51: {
    professionEn: 'Social Work & Business',
    professionGu: 'સામાજિક કાર્ય અને વ્યવસાય',
    netAssetsCr: 7.74,
    liabilitiesCr: 0,
    criminalCasesDeclared: 0,
  },
  54: {
    professionEn: 'Agriculture, Rental & Construction',
    professionGu: 'ખેતી, ભાડા આવક અને બાંધકામ',
    netAssetsCr: 32.64,
    liabilitiesCr: 0,
    criminalCasesDeclared: 2,
  },
  55: {
    professionEn: 'Retired School Principal',
    professionGu: 'નિવૃત્ત આચાર્ય',
    netAssetsCr: 8.62,
    liabilitiesCr: 0,
    criminalCasesDeclared: 0,
  },
  57: {
    professionEn: 'Social Worker',
    professionGu: 'સામાજિક કાર્યકર',
  },
  65: {
    professionEn: 'Farmer & Business',
    professionGu: 'ખેડૂત અને વ્યવસાય',
    netAssetsCr: 9.24,
    liabilitiesCr: 3.33,
    criminalCasesDeclared: 0,
    turnoutPercent: 50.57,
  },
  70: {
    professionEn: 'Business',
    professionGu: 'વ્યવસાય',
    netAssetsCr: 175.79,
    liabilitiesCr: 8.66,
    criminalCasesDeclared: 0,
  },
  71: {
    professionEn: 'Public Representative (Former Corporator)',
    professionGu: 'જાહેર પ્રતિનિધિ (પૂર્વ કોર્પોરેટર)',
    netAssetsCr: 2.8,
    liabilitiesCr: 0.16,
    criminalCasesDeclared: 0,
  },
  72: {
    professionEn: 'Farming',
    professionGu: 'ખેતી',
    netAssetsCr: 2.44,
    liabilitiesCr: 0,
    criminalCasesDeclared: 0,
    turnoutPercent: 59.18,
  },
  77: {
    professionEn: 'Agriculture & Business',
    professionGu: 'ખેતી અને વ્યવસાય',
    netAssetsCr: 4.0,
    liabilitiesCr: 0.25,
    criminalCasesDeclared: 1,
  },
  78: {
    professionEn: 'Business & Social Work',
    professionGu: 'વ્યવસાય અને સામાજિક કાર્ય',
    netAssetsCr: 97.36,
    liabilitiesCr: 0,
    criminalCasesDeclared: 0,
    turnoutPercent: 58.3,
  },
  80: {
    professionEn: 'Farmer & Business',
    professionGu: 'ખેડૂત અને વ્યવસાય',
    netAssetsCr: 2.63,
    liabilitiesCr: 0.15,
    criminalCasesDeclared: 0,
  },
  81: {
    professionEn: 'Farming & Business',
    professionGu: 'ખેતી અને વ્યવસાય',
    netAssetsCr: 5.94,
    criminalCasesDeclared: 0,
  },
  83: {
    professionEn: 'Engineer & Public Representative',
    professionGu: 'એન્જિનિયર અને જાહેર પ્રતિનિધિ',
    netAssetsCr: 3.97,
    liabilitiesCr: 0.07,
    criminalCasesDeclared: 1,
    turnoutPercent: 56.79,
  },
  84: {
    professionEn: 'Agriculture & Business',
    professionGu: 'ખેતી અને વ્યવસાય',
    netAssetsCr: 20.94,
    liabilitiesCr: 0.38,
    criminalCasesDeclared: 2,
    turnoutPercent: 51.93,
  },
  85: {
    professionEn: 'Agriculture & Social Activist',
    professionGu: 'ખેતી અને સામાજિક કાર્યકર',
    netAssetsCr: 0.99,
    liabilitiesCr: 0.04,
    criminalCasesDeclared: 0,
    sourceName: 'MyNeta / ECI (2024 By-Election)',
  },
  87: {
    professionEn: 'Social Activist & Advocate (Former Police Constable / Clerk)',
    professionGu: 'સામાજિક કાર્યકર અને વકીલ',
    netAssetsCr: 0.142,
    liabilitiesCr: 0,
    criminalCasesDeclared: 21,
    sourceName: 'Indian Express / ECI (2025 By-Election Affidavit)',
  },
  90: {
    professionEn: 'Farming & Business',
    professionGu: 'ખેતી અને વ્યવસાય',
    netAssetsCr: 2.21,
    liabilitiesCr: 0.13,
    criminalCasesDeclared: 1,
  },
  91: {
    netAssetsCr: 12.47,
    liabilitiesCr: 0.9,
    criminalCasesDeclared: 0,
  },
  92: {
    professionEn: 'Retired Medical Doctor',
    professionGu: 'નિવૃત્ત ડૉક્ટર',
    netAssetsCr: 5.63,
    liabilitiesCr: 0,
    criminalCasesDeclared: 0,
    turnoutPercent: 64.48,
  },
  94: {
    netAssetsCr: 3.75,
    liabilitiesCr: 1.16,
    criminalCasesDeclared: 0,
  },
  95: {
    netAssetsCr: 3.57,
    liabilitiesCr: 0,
    criminalCasesDeclared: 0,
  },
  101: {
    professionEn: 'Farmer',
    professionGu: 'ખેડૂત',
    netAssetsCr: 0.19,
    liabilitiesCr: 0,
    criminalCasesDeclared: 0,
  },
  105: {
    professionEn: 'Construction & LIC Agent',
    professionGu: 'બાંધકામ અને LIC એજન્ટ',
    netAssetsCr: 8.53,
    liabilitiesCr: 2.17,
    criminalCasesDeclared: 4,
    turnoutPercent: 61.07,
  },
  107: {
    criminalCasesDeclared: 0,
    turnoutPercent: 62.8,
  },
  108: {
    professionEn: 'Contractor & Agriculture',
    professionGu: 'કોન્ટ્રાક્ટર અને ખેતી',
    netAssetsCr: 7.19,
    liabilitiesCr: 0.03,
    criminalCasesDeclared: 0,
  },
  109: {
    professionEn: 'Teacher / Professor',
    professionGu: 'શિક્ષક / પ્રાધ્યાપક',
    criminalCasesDeclared: 0,
  },
  110: {
    professionEn: 'Farming & Chemical Engineer',
    professionGu: 'ખેતી અને કેમિકલ એન્જિનિયર',
    netAssetsCr: 2.42,
    liabilitiesCr: 0.15,
    criminalCasesDeclared: 0,
  },
  111: {
    professionEn: 'Farming & Animal Husbandry',
    professionGu: 'ખેતી અને પશુપાલન',
    educationEn: '5th Pass',
    educationGu: 'ધોરણ ૫ પાસ',
    sourceName: 'ECI 2026 By-Election / NetaSampark (ADR digitization pending)',
  },
  113: {
    netAssetsCr: 1.87,
    liabilitiesCr: 0,
    criminalCasesDeclared: 0,
  },
  118: {
    netAssetsCr: 4.83,
    liabilitiesCr: 0.74,
    criminalCasesDeclared: 0,
  },
  123: {
    professionEn: 'Professor / Education',
    professionGu: 'પ્રાધ્યાપક / શિક્ષણ',
    netAssetsCr: 2.27,
    criminalCasesDeclared: 0,
    turnoutPercent: 55.53,
  },
  124: {
    professionEn: 'Farming & Livestock Breeding',
    professionGu: 'ખેતી અને પશુપાલન',
    netAssetsCr: 18.59,
    liabilitiesCr: 5.17,
    criminalCasesDeclared: 1,
    turnoutPercent: 58.49,
  },
  134: {
    professionEn: 'Agriculture & Social Service',
    professionGu: 'ખેતી અને સામાજિક સેવા',
    criminalCasesDeclared: 0,
  },
  135: {
    professionEn: 'Business & Public Representative',
    professionGu: 'વ્યવસાય અને જાહેર પ્રતિનિધિ',
    netAssetsCr: 3.79,
    liabilitiesCr: 0.3,
    criminalCasesDeclared: 0,
  },
  136: {
    professionEn: 'Social Worker, Agriculture & Business',
    professionGu: 'સામાજિક કાર્યકર, ખેતી અને વ્યવસાય',
    netAssetsCr: 153.76,
    liabilitiesCr: 38.39,
    criminalCasesDeclared: 0,
    sourceName: 'MyNeta / ECI (2024 By-Election)',
  },
  144: {
    professionEn: 'Business',
    professionGu: 'વ્યવસાય',
    netAssetsCr: 3.89,
    liabilitiesCr: 0.3,
    criminalCasesDeclared: 0,
  },
  145: {
    professionEn: 'Farmer, Businessman & Social Worker',
    professionGu: 'ખેડૂત, વ્યવસાયી અને સામાજિક કાર્યકર',
    educationEn: '10th Pass (SSC, 1983)',
    educationGu: 'ધોરણ ૧૦ પાસ (SSC, ૧૯૮૩)',
    netAssetsCr: 51.52,
    liabilitiesCr: 0,
    criminalCasesDeclared: 0,
    sourceName: 'MyNeta / ECI (2026 By-Election Affidavit)',
  },
  149: {
    professionEn: 'Farming & Labour Contract',
    professionGu: 'ખેતી અને લેબર કોન્ટ્રાક્ટ',
    netAssetsCr: 0.61,
    liabilitiesCr: 0,
    criminalCasesDeclared: 8,
    turnoutPercent: 83.09,
  },
  154: {
    professionEn: 'Agriculture & Social Service',
    professionGu: 'ખેતી અને સામાજિક સેવા',
    netAssetsCr: 4.78,
    liabilitiesCr: 0.74,
    criminalCasesDeclared: 0,
  },
  155: {
    professionEn: 'Business & Agriculture',
    professionGu: 'વ્યવસાય અને ખેતી',
    netAssetsCr: 4.91,
    liabilitiesCr: 1.89,
    criminalCasesDeclared: 0,
    turnoutPercent: 52.16,
  },
  156: {
    professionEn: 'Agriculture, Business & Social Service',
    professionGu: 'ખેતી, વ્યવસાય અને સામાજિક સેવા',
    netAssetsCr: 8.45,
    liabilitiesCr: 4.18,
    criminalCasesDeclared: 0,
  },
  157: {
    professionEn: 'Farming, Social Service & Business',
    professionGu: 'ખેતી, સામાજિક સેવા અને વ્યવસાય',
    criminalCasesDeclared: 0,
    turnoutPercent: 74.08,
  },
  158: {
    professionEn: 'Business & Agriculture',
    professionGu: 'વ્યવસાય અને ખેતી',
    netAssetsCr: 19.69,
    liabilitiesCr: 2.1,
    criminalCasesDeclared: 0,
  },
  161: {
    netAssetsCr: 1.35,
    liabilitiesCr: 0.1,
    criminalCasesDeclared: 0,
  },
  162: {
    professionEn: 'Construction & Social Activity',
    professionGu: 'બાંધકામ અને સામાજિક કાર્ય',
    netAssetsCr: 2.23,
    liabilitiesCr: 0.54,
    criminalCasesDeclared: 1,
  },
  176: {
    professionEn: 'Farming & Business',
    professionGu: 'ખેતી અને વ્યવસાય',
    netAssetsCr: 3.81,
    liabilitiesCr: 0.37,
    criminalCasesDeclared: 0,
    turnoutPercent: 66.24,
  },
  180: {
    professionEn: 'Retired Employee & Farming',
    professionGu: 'નિવૃત્ત કર્મચારી અને ખેતી',
    netAssetsCr: 10.94,
    liabilitiesCr: 0,
    criminalCasesDeclared: 0,
    turnoutPercent: 63.72,
  },
};

export const VERIFIED_GUJARAT_CONSTITUENCIES: ConstituencyRecord[] = ALL_182_RAW_SEATS.map(
  ([acNumber, nameEn, nameGu, district, reservedCategory, lokSabha, mlaName, party]) => {
    const detailed = DETAILED_MLA_OVERRIDES[acNumber];
    const recent = SEAT_UPDATES_2026[acNumber];
    const roleAudit = DEC2026_ROLE_AUDIT[acNumber];
    const backfill = VERIFIED_MLA_AFFIDAVIT_BACKFILL[acNumber];
    const base2022 = ASSEMBLY_2022_RESULTS[acNumber];
    const isExcludedByElection = EXCLUDED_BY_ELECTION_ACS.has(acNumber);
    const isReElectedSwitch = RE_ELECTED_PARTY_SWITCH_ACS.has(acNumber);
    const research2022 = isExcludedByElection ? undefined : MLA_2022_RESEARCH_BY_AC[acNumber];
    const researchedCases = isExcludedByElection ? undefined : MLA_CRIMINAL_CASES_BY_AC[acNumber];
    const seatWikiUrl = buildAssemblyWikiUrl(nameEn);
    const mlaMyNetaUrl =
      !isReElectedSwitch && research2022?.sourceUrl
        ? research2022.sourceUrl
        : research2022?.sourceUrl ?? buildMyNetaSearchUrl(mlaName);
    const seatCivicLinks: CivicContactLink[] = [
      {
        labelEn: `Wikipedia: ${nameEn} Constituency`,
        labelGu: `વિકિપીડિયા: ${nameGu} બેઠક`,
        url: seatWikiUrl,
        category: 'Records',
      },
      {
        labelEn: research2022?.sourceUrl
          ? isReElectedSwitch
            ? `MyNeta 2022 Affidavit: ${mlaName}`
            : `MyNeta Affidavit: ${mlaName}`
          : `MyNeta Search: ${mlaName}`,
        labelGu: research2022?.sourceUrl
          ? `MyNeta સોગંદનામું: ${detailed?.nameGu ?? recent?.nameGu ?? nameGu}`
          : `MyNeta શોધ: ${detailed?.nameGu ?? recent?.nameGu ?? nameGu}`,
        url: mlaMyNetaUrl,
        category: 'Records',
      },
      ...(research2022?.expenseSourceUrl
        ? [
            {
              labelEn: isReElectedSwitch
                ? 'MyNeta 2022 Expense Filing'
                : 'MyNeta Election Expense Filing',
              labelGu: 'MyNeta ચૂંટણી ખર્ચ વિગત',
              url: research2022.expenseSourceUrl,
              category: 'Records' as const,
            },
          ]
        : []),
      ...getDistrictCivicLinks(district),
    ];
    const mp = GUJARAT_LOK_SABHA_MPS[lokSabha];

    const fallbackElectionResult: ElectionResultRecord | undefined = base2022
      ? {
          electionYear: 2022,
          winnerVotes: research2022?.winnerVotes ?? undefined,
          runnerUpName: base2022.runnerUpName,
          runnerUpParty: base2022.runnerUpParty,
          marginVotes: base2022.marginVotes,
          turnoutPercent: research2022?.turnoutPercent ?? backfill?.turnoutPercent ?? 0,
          stateAverageTurnoutPercent: GUJARAT_STATE_TURNOUT_2022,
          sourceName: research2022?.electionSourceUrl ? 'ECI 2022 Statistical Report' : 'ECI 2022 Record',
          sourceUrl: research2022?.electionSourceUrl ?? seatWikiUrl,
        }
      : undefined;

    const rawElectionResult =
      recent?.electionResult ??
      (detailed?.electionResult
        ? { ...detailed.electionResult, sourceUrl: research2022?.electionSourceUrl ?? seatWikiUrl }
        : fallbackElectionResult);
    const resolvedElectionResult =
      rawElectionResult && !isExcludedByElection && !isReElectedSwitch
        ? {
            ...rawElectionResult,
            turnoutPercent:
              rawElectionResult.turnoutPercent ||
              research2022?.turnoutPercent ||
              backfill?.turnoutPercent ||
              0,
            winnerVotes: rawElectionResult.winnerVotes ?? research2022?.winnerVotes ?? undefined,
          }
        : rawElectionResult && !rawElectionResult.turnoutPercent && backfill?.turnoutPercent
        ? { ...rawElectionResult, turnoutPercent: backfill.turnoutPercent }
        : rawElectionResult;

    const prs = PRS_GUJARAT_MLA_TERM15[acNumber];
    const priorSummaryEn = prs?.priorMember
      ? ` Prior member: ${prs.priorMember.name} (${prs.priorMember.party}, ended ${prs.priorMember.ended}) — ${
          prs.priorMember.attendancePercent !== null ? `${prs.priorMember.attendancePercent}% attendance` : 'no attendance reported'
        }${prs.priorMember.questionsAsked !== null ? `, ${prs.priorMember.questionsAsked} questions` : ''}${
          prs.priorMember.debatesParticipated !== null ? `, ${prs.priorMember.debatesParticipated} debates` : ''
        }.`
      : '';
    const priorSummaryGu = prs?.priorMember
      ? ` અગાઉના ધારાસભ્ય: ${prs.priorMember.name} (${prs.priorMember.party}, અંત: ${prs.priorMember.ended}) — ${
          prs.priorMember.attendancePercent !== null ? `${prs.priorMember.attendancePercent}% હાજરી` : 'હાજરી નોંધ નથી'
        }${prs.priorMember.questionsAsked !== null ? `, ${prs.priorMember.questionsAsked} પ્રશ્નો` : ''}${
          prs.priorMember.debatesParticipated !== null ? `, ${prs.priorMember.debatesParticipated} ચર્ચાઓ` : ''
        }.`
      : '';

    const prsEducationValid =
      prs?.educationEn && prs.educationEn !== 'Information not available';

    const mlaStatusKind: 'reported' | 'exempt' | 'post_cutoff' | 'pending' = !prs
      ? 'pending'
      : prs.attendancePercent !== null
      ? 'reported'
      : prs.isExemptRole
      ? 'exempt'
      : prs.isPostCutoff
      ? 'post_cutoff'
      : 'pending';

    const mlaProfile: RepresentativeProfile = {
      kind: 'MLA',
      nameEn: mlaName,
      nameGu: detailed?.nameGu ?? recent?.nameGu ?? mlaName,
      party,
      term: '15th Gujarat Assembly (2022–2027)',
      roleNoteEn: roleAudit?.roleEn ?? detailed?.roleNoteEn ?? recent?.roleNoteEn,
      roleNoteGu: roleAudit?.roleGu ?? detailed?.roleNoteGu ?? recent?.roleNoteGu,
      electionResult: resolvedElectionResult,
      attendance: {
        sessionsAttended: null,
        totalSessions: null,
        percent: prs ? prs.attendancePercent : null,
        stateAveragePercent: prs ? prs.stateAveragePercent : null,
        questionsAsked: prs ? prs.questionsAsked : null,
        debatesParticipated: prs ? prs.debatesParticipated : null,
        privateMemberBills: null,
        statusKind: mlaStatusKind,
        benchmarkNoteEn: roleAudit?.attNoteEn
          ? `${roleAudit.attNoteEn}${priorSummaryEn}`
          : prs
          ? `${prs.noteEn}${priorSummaryEn}`
          : `Import seat-level PRS MLA Track CSV to display individual attendance and questions (${PRS_MLA_DATA_PERIOD}).`,
        benchmarkNoteGu: roleAudit?.attNoteGu
          ? `${roleAudit.attNoteGu}${priorSummaryGu}`
          : prs
          ? `${prs.noteGu}${priorSummaryGu}`
          : 'વ્યક્તિગત હાજરી માટે PRS MLA Track CSV આયાત કરો.',
        freshnessNoteEn:
          'Latest published PRS Gujarat Assembly dataset covers 08-12-2022 to 28-03-2025; newer sittings are yet to be published. Office roles verified through Dec 22, 2026.',
        freshnessNoteGu:
          'તાજેતરનો પ્રકાશિત PRS ગુજરાત વિધાનસભા ડેટા ૦૮-૧૨-૨૦૨૨ થી ૨૮-૦૩-૨૦૨૫ સુધીનો છે; ત્યારબાદના સત્રોનો ડેટા હજુ પ્રકાશિત થવાનો બાકી છે. હોદ્દાઓ ૨૨ ડિસેમ્બર ૨૦૨૬ સુધી ચકાસેલા છે.',
        sourceName: 'PRS Gujarat MLA Track (Dec 2022–Mar 2025)',
        sourceUrl: PRS_MLA_URL,
      },
      funds: {
        scheme: 'MLALAD',
        annualAllocationCr: GUJARAT_MLALAD_STATE_AUDIT.annualCurrentCr,
        totalAllocatedCr: null,
        recommendedCr: null,
        releasedCr: null,
        spentCr: null,
        sourceSyncedAt: 'Dec 2026',
        utilizationNoteEn:
          `Statutory MLALAD limit rose from ₹${GUJARAT_MLALAD_STATE_AUDIT.annualOldCr.toFixed(2)} Cr to ₹${GUJARAT_MLALAD_STATE_AUDIT.annualCurrentCr.toFixed(2)} Cr/yr in ${GUJARAT_MLALAD_STATE_AUDIT.effectiveFrom} (₹${GUJARAT_MLALAD_STATE_AUDIT.waterMandatoryLakhs}L mandatory for water conservation). Statewide ${GUJARAT_MLALAD_STATE_AUDIT.period} ADR/MAGP audit: ₹${GUJARAT_MLALAD_STATE_AUDIT.spentCr.toFixed(2)} Cr spent of ₹${GUJARAT_MLALAD_STATE_AUDIT.sanctionedCr.toFixed(2)} Cr sanctioned (${GUJARAT_MLALAD_STATE_AUDIT.utilizationPct}%), ${GUJARAT_MLALAD_STATE_AUDIT.worksCompleted.toLocaleString('en-IN')} / ${GUJARAT_MLALAD_STATE_AUDIT.worksSanctioned.toLocaleString('en-IN')} works completed (${GUJARAT_MLALAD_STATE_AUDIT.worksNotStarted.toLocaleString('en-IN')} never started). No unified live seat-wise state MLALAD portal exists.`,
        utilizationNoteGu:
          `એપ્રિલ ૨૦૨૫થી MLALAD વાર્ષિક મર્યાદા ₹1.50 કરોડથી વધારી ₹2.50 કરોડ કરાઈ છે (₹50 લાખ જળસંચય માટે ફરજિયાત). ADR/MAGP ૨૦૧૭–૨૨ રાજ્યવ્યાપી ઓડિટ: ₹1,004.15 કરોડ મંજૂરમાંથી ₹677.50 કરોડ વપરાયા (${GUJARAT_MLALAD_STATE_AUDIT.utilizationPct}%), 53,029 માંથી 40,428 કામો પૂર્ણ (6,094 શરૂ જ ન થયા). બેઠક મુજબનું લાઈવ રાજ્ય MLALAD પોર્ટલ ઉપલબ્ધ નથી.`,
        stateBenchmarkPercent: 67.5,
        stateBenchmarkLabelEn: 'ADR 2017–22 statewide spent share (67.5%)',
        stateBenchmarkLabelGu: 'ADR ૨૦૧૭–૨૨ રાજ્યવ્યાપી વપરાશ (67.5%)',
        sourceName: GUJARAT_MLALAD_STATE_AUDIT.sourceName,
        sourceUrl: GUJARAT_MLALAD_STATE_AUDIT.sourceUrl,
        projects: getDocumentedWorksForSeat(acNumber, district),
      },
      affidavit: (() => {
        const resolvedPrevAssets =
          detailed?.previousNetAssetsCr ?? research2022?.previousNetAssetsCr ?? null;
        const resolvedAssets = isReElectedSwitch
          ? (detailed?.netAssetsCr ?? backfill?.netAssetsCr ?? research2022?.netAssetsCr ?? null)
          : (detailed?.netAssetsCr ?? backfill?.netAssetsCr ?? research2022?.netAssetsCr ?? null);
        const resolvedLiabilities = isReElectedSwitch
          ? (detailed?.liabilitiesCr ?? backfill?.liabilitiesCr ?? research2022?.liabilitiesCr ?? null)
          : (detailed?.liabilitiesCr ?? backfill?.liabilitiesCr ?? research2022?.liabilitiesCr ?? null);
        const resolvedCasesList =
          detailed?.criminalCases && detailed.criminalCases.length > 0
            ? detailed.criminalCases
            : (researchedCases ?? []);
        const resolvedCasesCount =
          detailed?.criminalCasesDeclared !== undefined
            ? detailed.criminalCasesDeclared
            : backfill?.criminalCasesDeclared !== undefined
            ? backfill.criminalCasesDeclared
            : research2022?.criminalCasesDeclared !== null &&
              research2022?.criminalCasesDeclared !== undefined
            ? research2022.criminalCasesDeclared
            : null;
        const shehraCaveatEn =
          acNumber === 124
            ? 'Note: Indexed MyNeta profile (direct endpoint returned 404). Liabilities use detailed summary figure (₹5.17 Cr vs headline ₹5.1741 Cr).'
            : undefined;
        const shehraCaveatGu =
          acNumber === 124
            ? 'નોંધ: અનુક્રમિત MyNeta પ્રોફાઇલ (સીધી લિંક હાલ 404). જવાબદારી વિગતવાર સારાંશ (₹5.17 કરોડ) મુજબ.'
            : undefined;
        const switchCaveatEn =
          isReElectedSwitch && research2022
            ? 'Prior assets, FY 2021–22 ITR, and 2022 campaign spending reflect this MLA’s 2022 general election filing prior to winning the 2024 by-election as BJP.'
            : undefined;
        const switchCaveatGu =
          isReElectedSwitch && research2022
            ? 'અગાઉની મિલકત, FY 2021–22 આવક અને ૨૦૨૨ ચૂંટણી ખર્ચ ૨૦૨૪ની પેટા-ચૂંટણી પહેલાંના ૨૦૨૨ના સોગંદનામા મુજબ છે.'
            : undefined;
        const combinedCaseNoteEn = [detailed?.criminalCaseNoteEn, shehraCaveatEn, switchCaveatEn]
          .filter(Boolean)
          .join(' ') || undefined;
        const combinedCaseNoteGu = [detailed?.criminalCaseNoteGu, shehraCaveatGu, switchCaveatGu]
          .filter(Boolean)
          .join(' ') || undefined;
        const resolvedEducationEn =
          detailed?.educationEn ??
          backfill?.educationEn ??
          (prsEducationValid
            ? prs.educationEn!
            : research2022?.educationEn ?? 'Not reported in PRS CSV');
        const resolvedEducationGu =
          detailed?.educationGu ??
          backfill?.educationGu ??
          (prsEducationValid
            ? (prs.educationGu ?? prs.educationEn!)
            : (research2022?.educationEn ?? 'PRS CSV માં ઉપલબ્ધ નથી'));

        return {
          electionYear: recent?.electionResult?.electionYear ?? 2022,
          previousElectionYear: resolvedPrevAssets != null ? 2017 : null,
          netAssetsCr: resolvedAssets,
          previousNetAssetsCr: resolvedPrevAssets,
          liabilitiesCr: resolvedLiabilities,
          annualIncomeLakhs: research2022?.annualIncomeLakhs ?? null,
          educationEn: resolvedEducationEn,
          educationGu: resolvedEducationGu,
          professionEn: detailed?.professionEn ?? backfill?.professionEn ?? research2022?.professionEn ?? undefined,
          professionGu: detailed?.professionGu ?? backfill?.professionGu ?? research2022?.professionEn ?? undefined,
          campaignSpendingLakhs: research2022?.campaignSpendingLakhs ?? null,
          spendingLimitLakhs: 40,
          criminalCasesDeclared: resolvedCasesCount,
          criminalCaseNoteEn: combinedCaseNoteEn,
          criminalCaseNoteGu: combinedCaseNoteGu,
          criminalCases: resolvedCasesList,
          sourceName: detailed
            ? 'MyNeta / ADR (Gujarat 2022)'
            : backfill?.sourceName ??
              (research2022?.netAssetsCr != null || research2022?.professionEn
                ? 'MyNeta / ADR (Gujarat 2022)'
                : 'MyNeta / ECI Affidavit Archive'),
          sourceUrl: mlaMyNetaUrl,
          previousSourceUrl: resolvedPrevAssets != null ? MYNETA_GJ17 : undefined,
          eciPortalUrl: ECI_AFFIDAVIT_URL,
          eCourtsUrl: ECOURTS_URL,
        };
      })(),
      termHistory: detailed?.termHistory ?? recent?.termHistory,
      contactLinks: seatCivicLinks,
      lastVerified:
        recent?.lastVerified ??
        (research2022
          ? 'PRS Dec 2022–Mar 2025 · 2022 Affidavit & Expense'
          : detailed
          ? 'PRS Dec 2022–Mar 2025 · 2022 Affidavit'
          : 'PRS Dec 2022–Mar 2025 · 2022 Result'),
    };

    return {
      id: slugifySeat(nameEn, acNumber),
      acNumber,
      nameEn,
      nameGu,
      city: district,
      cityGu: DISTRICT_GU[district] ?? district,
      district,
      districtGu: DISTRICT_GU[district] ?? district,
      reservedCategory,
      pinCodes: detailed?.pinCodes ?? DISTRICT_PRIMARY_PIN[district] ?? ['380001'],
      lokSabhaNameEn: lokSabha,
      lokSabhaNameGu: LOK_SABHA_GU[lokSabha] ?? lokSabha,
      civicLinks: seatCivicLinks,
      mla: mlaProfile,
      mp,
      dataOrigin: detailed ? 'verified_detailed' : 'verified_directory',
    };
  },
);

export const OFFICIAL_REFERENCE_LINKS = [
  {
    label: 'PRS Gujarat MLA Track',
    url: PRS_MLA_URL,
    note: 'Attendance & questions (15th Assembly)',
  },
  {
    label: 'PRS MP Track',
    url: PRS_MP_URL,
    note: 'Lok Sabha & Rajya Sabha participation',
  },
  {
    label: 'MyNeta / ADR Affidavits',
    url: MYNETA_GJ22,
    note: 'Gujarat 2022 assets, liabilities & cases',
  },
  {
    label: 'ECI Affidavit Portal',
    url: ECI_AFFIDAVIT_URL,
    note: 'Official Election Commission filings',
  },
  {
    label: 'eCourts India Services',
    url: ECOURTS_URL,
    note: 'Pending & disposed court case records',
  },
  {
    label: 'MoSPI MPLADS / eSAKSHI',
    url: MPLADS_PORTAL_URL,
    note: 'MP constituency development funds',
  },
];

export const GUJARAT_ROLE_GUIDE = [
  {
    tier: 'local',
    titleEn: 'Municipal Corporator / Sarpanch',
    titleGu: 'મ્યુનિસિપલ કોર્પોરેટર / સરપંચ',
    bodyEn: 'Municipal Corporation (AMC, SMC, VMC, RMC) / Gram Panchayat',
    bodyGu: 'મહાનગરપાલિકા (AMC, SMC, VMC, RMC) / ગ્રામ પંચાયત',
    termEn: '5-year local body term',
    termGu: '૫ વર્ષની સ્થાનિક સ્વરાજ્ય મુદત',
    fundEn: 'Ward / Panchayat annual budget',
    fundGu: 'વોર્ડ / પંચાયત વાર્ષિક બજેટ',
    dutiesEn: [
      'Local ward roads, potholes & streetlights',
      'Door-to-door garbage collection & sanitation',
      'Drinking water supply & neighborhood drainage',
      'Local gardens, birth/death certificates & property tax',
    ],
    dutiesGu: [
      'સ્થાનિક રસ્તા, ખાડા અને સ્ટ્રીટ લાઇટ',
      'કચરો એકત્રીકરણ અને સ્વચ્છતા',
      'પીવાનું પાણી અને ગટર વ્યવસ્થા',
      'સ્થાનિક બગીચા, જન્મ-મરણ પ્રમાણપત્ર અને મિલકત વેરો',
    ],
    portalLabel: 'SWAGAT / AMC / SMC / VMC / RMC',
    portalUrl: 'https://swagat.gujarat.gov.in/',
  },
  {
    tier: 'mla',
    titleEn: 'State MLA (Vidhan Sabha)',
    titleGu: 'રાજ્ય ધારાસભ્ય (વિધાનસભા)',
    bodyEn: '15th Gujarat Legislative Assembly (182 seats)',
    bodyGu: '૧૫મી ગુજરાત વિધાનસભા (૧૮૨ બેઠકો)',
    termEn: '5-year term (2022–2027)',
    termGu: '૫ વર્ષની મુદત (૨૦૨૨–૨૦૨૭)',
    fundEn: 'MLALAD (₹2.50 Cr/yr since Apr 2025; ₹50L for water conservation)',
    fundGu: 'MLALAD (એપ્રિલ ૨૦૨૫થી વાર્ષિક ₹2.50 કરોડ; ₹50 લાખ જળસંચય માટે)',
    dutiesEn: [
      'State laws, Gujarat state budget & oversight of ministries',
      'Police, law & order, state hospitals & public health',
      'State highways, irrigation canals & electricity boards',
      'Schools, state universities & agriculture support',
    ],
    dutiesGu: [
      'રાજ્યના કાયદા, ગુજરાત બજેટ અને મંત્રાલયોની દેખરેખ',
      'પોલીસ, કાયદો-વ્યવસ્થા, સરકારી હોસ્પિટલો અને આરોગ્ય',
      'રાજ્ય ધોરીમાર્ગો, સિંચાઈ નહેરો અને વીજળી વ્યવસ્થા',
      'શાળાઓ, રાજ્ય યુનિવર્સિટીઓ અને કૃષિ સહાય',
    ],
    portalLabel: 'Gujarat Legislative Assembly',
    portalUrl: 'https://gujaratassembly.gov.in/',
  },
  {
    tier: 'mp',
    titleEn: 'Lok Sabha MP (Parliament)',
    titleGu: 'લોકસભા સાંસદ (સંસદ)',
    bodyEn: '18th Lok Sabha (26 Gujarat seats)',
    bodyGu: '૧૮મી લોકસભા (ગુજરાતની ૨૬ બેઠકો)',
    termEn: '5-year term (2024–2029)',
    termGu: '૫ વર્ષની મુદત (૨૦૨૪–૨૦૨૯)',
    fundEn: 'MPLADS (₹5.00 Cr/yr via eSAKSHI)',
    fundGu: 'MPLADS (વાર્ષિક ₹5.00 કરોડ eSAKSHI દ્વારા)',
    dutiesEn: [
      'National laws, Union Budget & parliamentary debates',
      'Railways, national highways, airports & ports',
      'Defense, foreign affairs, GST Council & telecom',
      'Banking regulation, passports & central welfare schemes',
    ],
    dutiesGu: [
      'રાષ્ટ્રીય કાયદા, કેન્દ્રીય બજેટ અને સંસદીય ચર્ચાઓ',
      'રેલવે, રાષ્ટ્રીય ધોરીમાર્ગો, એરપોર્ટ અને બંદરો',
      'સંરક્ષણ, વિદેશ નીતિ, GST અને ટેલિકોમ',
      'બેંકિંગ નિયમો, પાસપોર્ટ અને કેન્દ્રીય યોજનાઓ',
    ],
    portalLabel: 'Digital Sansad & CPGRAMS',
    portalUrl: 'https://pgportal.gov.in/',
  },
];

export const STATEWIDE_STATS = {
  totalAssemblySeats: 182,
  totalLokSabhaSeats: 26,
  totalDistricts: 34,
  turnout2022: GUJARAT_STATE_TURNOUT_2022,
  mlaladAnnualCr: 2.5,
  lastUpdated: 'December 22, 2026',
  lastUpdatedGu: '૨૨ ડિસેમ્બર ૨૦૨૬',
};
