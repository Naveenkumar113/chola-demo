export type LeadStatus = 'New' | 'Checked / In Review' | 'Contacted';

export interface LoanLead {
  id: string;
  referenceCode: string;
  fullName: string;
  /** Stored internally in INR Lakhs (50 = ₹50 Lakhs, 15000 = ₹150 Crores) */
  loanAmountLakhs: number;
  /** Stored internally in INR Lakhs */
  propertyValueLakhs: number;
  isPropertyBacked: boolean;
  businessType: string;
  contactNumber: string;
  whatsappNumber: string;
  district: string;
  locality?: string;
  notes?: string;
  status: LeadStatus;
  createdAt: string;
  updatedAt: string;
}

export interface LoanLeadInput {
  fullName: string;
  loanAmountLakhs: number;
  propertyValueLakhs: number;
  isPropertyBacked: boolean;
  businessType: string;
  contactNumber: string;
  whatsappNumber: string;
  district: string;
  locality?: string;
  notes?: string;
}

export const MIN_LOAN_LAKHS = 50; // ₹50 Lakhs
export const MAX_LOAN_LAKHS = 15000; // ₹150 Crores

export const TAMIL_NADU_DISTRICTS: readonly string[] = [
  'Ariyalur',
  'Chengalpattu',
  'Chennai',
  'Coimbatore',
  'Cuddalore',
  'Dharmapuri',
  'Dindigul',
  'Erode',
  'Kallakurichi',
  'Kanchipuram',
  'Kanniyakumari',
  'Karur',
  'Krishnagiri',
  'Madurai',
  'Mayiladuthurai',
  'Nagapattinam',
  'Namakkal',
  'Nilgiris',
  'Perambalur',
  'Pudukkottai',
  'Ramanathapuram',
  'Ranipet',
  'Salem',
  'Sivaganga',
  'Tenkasi',
  'Thanjavur',
  'Theni',
  'Thoothukudi',
  'Tiruchirappalli',
  'Tirunelveli',
  'Tirupathur',
  'Tiruppur',
  'Tiruvallur',
  'Tiruvannamalai',
  'Tiruvarur',
  'Vellore',
  'Viluppuram',
  'Virudhunagar',
];

export const BUSINESS_TYPE_OPTIONS: readonly string[] = [
  'Manufacturing & Industrial Unit',
  'Real Estate & Infrastructure Development',
  'Textile, Apparel & Spinning Mill',
  'Wholesale Trade & Distribution',
  'Hospitality, Hotels & Resorts',
  'Healthcare, Hospitals & Pharma',
  'Logistics, Warehousing & Cold Storage',
  'Educational Institution / Trust',
  'Retail Chain & Commercial Complex',
  'Agro-Processing & Food Industry',
  'Other Commercial Enterprise',
];

export const LOAN_PRESET_CHIPS: readonly { label: string; lakhs: number }[] = [
  { label: '₹50 Lakhs', lakhs: 50 },
  { label: '₹2 Crore', lakhs: 200 },
  { label: '₹5 Crore', lakhs: 500 },
  { label: '₹15 Crore', lakhs: 1500 },
  { label: '₹50 Crore', lakhs: 5000 },
  { label: '₹100 Crore', lakhs: 10000 },
  { label: '₹150 Crore', lakhs: 15000 },
];
