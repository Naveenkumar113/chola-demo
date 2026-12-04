import type { LeadStatus, LoanLead, LoanLeadInput } from '../types/lead';

const STORAGE_KEY = 'chola_finance_capital_leads_v2';

/**
 * Realistic sample Tamil Nadu property-backed inquiries pre-seeded on first load
 * so the /admin dashboard is immediately populated during demos.
 */
const SEED_LEADS: LoanLead[] = [
  {
    id: 'lead-seed-201',
    referenceCode: 'CFC-TN-3012',
    fullName: 'Senthilkumar Natarajan',
    loanAmountLakhs: 1200, // ₹12 Crores
    propertyValueLakhs: 2800, // ₹28 Crores
    isPropertyBacked: true,
    businessType: 'Textile, Apparel & Spinning Mill',
    contactNumber: '9842211450',
    whatsappNumber: '9842211450',
    district: 'Coimbatore',
    locality: 'Avinashi Road Industrial Corridor',
    notes: 'Working capital expansion backed by 4.2-acre spinning mill and commercial frontage.',
    status: 'New',
    createdAt: '2026-12-04T04:15:00.000Z',
    updatedAt: '2026-12-04T04:15:00.000Z',
  },
  {
    id: 'lead-seed-202',
    referenceCode: 'CFC-TN-3011',
    fullName: 'Meenakshi Sundaram R.',
    loanAmountLakhs: 4500, // ₹45 Crores
    propertyValueLakhs: 9800, // ₹98 Crores
    isPropertyBacked: true,
    businessType: 'Real Estate & Infrastructure Development',
    contactNumber: '9840187234',
    whatsappNumber: '9840187234',
    district: 'Chennai',
    locality: 'OMR Thoraipakkam IT Corridor',
    notes: 'Bridge finance for Grade-A commercial complex completion; clear single-title patta.',
    status: 'Checked / In Review',
    createdAt: '2026-12-03T11:15:00.000Z',
    updatedAt: '2026-12-03T15:20:00.000Z',
  },
  {
    id: 'lead-seed-203',
    referenceCode: 'CFC-TN-3010',
    fullName: 'Aravindhan Balasubramanian',
    loanAmountLakhs: 350, // ₹3.50 Crores
    propertyValueLakhs: 800, // ₹8 Crores
    isPropertyBacked: true,
    businessType: 'Healthcare, Hospitals & Pharma',
    contactNumber: '9443190876',
    whatsappNumber: '9443190876',
    district: 'Madurai',
    locality: 'KK Nagar Main Road',
    notes: 'Multi-speciality diagnostic wing backed by owned hospital commercial property.',
    status: 'Contacted',
    createdAt: '2026-12-02T09:05:00.000Z',
    updatedAt: '2026-12-02T14:30:00.000Z',
  },
];

function readStore(): LoanLead[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_LEADS));
      return SEED_LEADS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_LEADS));
      return SEED_LEADS;
    }
    return parsed as LoanLead[];
  } catch {
    return SEED_LEADS;
  }
}

function writeStore(leads: LoanLead[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
  } catch {
    // Graceful fallback if storage quota is unavailable
  }
}

function generateReferenceCode(existingCount: number): string {
  const base = 3020 + existingCount;
  const randomSuffix = Math.floor(10 + Math.random() * 89);
  return `CFC-TN-${base}${randomSuffix}`.slice(0, 12);
}

/**
 * Modular Lead Repository Service.
 * Currently persists to localStorage for standalone frontend operation;
 * each method can be swapped to async REST/database calls without changing UI components.
 */
export const leadService = {
  getAll(): LoanLead[] {
    return readStore().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  create(input: LoanLeadInput): LoanLead {
    const current = readStore();
    const now = new Date().toISOString();
    const newLead: LoanLead = {
      id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      referenceCode: generateReferenceCode(current.length),
      fullName: input.fullName.trim(),
      loanAmountLakhs: input.loanAmountLakhs,
      propertyValueLakhs: input.propertyValueLakhs,
      isPropertyBacked: input.isPropertyBacked,
      businessType: input.businessType.trim(),
      contactNumber: input.contactNumber.trim(),
      whatsappNumber: input.whatsappNumber.trim(),
      district: input.district.trim(),
      locality: input.locality?.trim() || undefined,
      notes: input.notes?.trim() || undefined,
      status: 'New',
      createdAt: now,
      updatedAt: now,
    };
    const updated = [newLead, ...current];
    writeStore(updated);
    return newLead;
  },

  updateStatus(id: string, status: LeadStatus): LoanLead[] {
    const current = readStore();
    const now = new Date().toISOString();
    const updated = current.map((lead) =>
      lead.id === id ? { ...lead, status, updatedAt: now } : lead
    );
    writeStore(updated);
    return updated.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  resetDemoData(): LoanLead[] {
    writeStore(SEED_LEADS);
    return [...SEED_LEADS];
  },
};
