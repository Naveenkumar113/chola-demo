import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Building2,
  CheckCircle2,
  ExternalLink,
  Info,
  Loader2,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  UserCheck,
} from 'lucide-react';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { apiClient, ApiError } from '../services/apiClient';
import {
  showLocalBrowserNotification,
  type LocalNotificationResult,
} from '../utils/localNotification';
import {
  BUSINESS_TYPE_OPTIONS,
  LOAN_PRESET_CHIPS,
  MAX_LOAN_LAKHS,
  MIN_LOAN_LAKHS,
  TAMIL_NADU_DISTRICTS,
  type InquirySubmissionReceipt,
} from '../types/lead';
import {
  calculateLtvPercent,
  formatLakhsCurrency,
  formatPhoneDisplay,
  isValidIndianMobile,
  sanitizePhoneDigits,
} from '../utils/formatters';

interface LoanInquiryFormProps {
  prefillValues?: {
    loanAmountLakhs?: number;
    propertyValueLakhs?: number;
    nonce: number;
  };
}

type AmountUnit = 'lakhs' | 'crores';

interface FormErrors {
  fullName?: string;
  loanAmount?: string;
  propertyValue?: string;
  isPropertyBacked?: string;
  businessType?: string;
  customBusinessType?: string;
  contactNumber?: string;
  whatsappNumber?: string;
  district?: string;
}

const ADMIN_WHATSAPP_NUMBER = '919344896035';
const LOCAL_BACKUP_KEY = 'chola_local_inquiries_fallback_v1';

interface SubmittedSummary {
  receipt: InquirySubmissionReceipt;
  fullName: string;
  loanAmountLakhs: number;
  propertyValueLakhs: number;
  district: string;
  locality?: string;
  contactNumber: string;
  whatsappNumber: string;
  whatsappUrl: string;
  popupBlocked: boolean;
}

function buildAdminWhatsAppDirectUrl(params: {
  fullName: string;
  loanAmountLakhs: number;
  isPropertyBacked: boolean;
  propertyValueLakhs: number;
  businessType: string;
  district: string;
  locality?: string;
  contactNumber: string;
  whatsappNumber: string;
}): string {
  const districtLine = params.locality
    ? `${params.district}, Tamil Nadu (${params.locality})`
    : `${params.district}, Tamil Nadu`;
  const lines = [
    'Chola Finance Capital — New Loan Enquiry',
    '',
    `Name: ${params.fullName}`,
    `Loan Required: ${formatLakhsCurrency(params.loanAmountLakhs)}`,
    `Property-Backed: ${params.isPropertyBacked ? 'Yes' : 'No'} (Value: ${formatLakhsCurrency(params.propertyValueLakhs)})`,
    `Business: ${params.businessType}`,
    `District: ${districtLine}`,
    `Phone: ${formatPhoneDisplay(params.contactNumber)}`,
    `WhatsApp: ${formatPhoneDisplay(params.whatsappNumber)}`,
  ];
  return `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    lines.join('\n')
  )}`;
}

function saveLocalInquiryBackup(entry: Record<string, unknown>): void {
  try {
    const raw = window.localStorage.getItem(LOCAL_BACKUP_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const next = Array.isArray(list) ? [entry, ...list] : [entry];
    window.localStorage.setItem(LOCAL_BACKUP_KEY, JSON.stringify(next.slice(0, 50)));
  } catch {
    // Ignore storage quota errors
  }
}

export function LoanInquiryForm({ prefillValues }: LoanInquiryFormProps) {
  const { ref, isVisible } = useRevealOnScroll();

  const [fullName, setFullName] = useState('');
  const [loanUnit, setLoanUnit] = useState<AmountUnit>('crores');
  const [loanInputValue, setLoanInputValue] = useState('5');
  const [propertyUnit, setPropertyUnit] = useState<AmountUnit>('crores');
  const [propertyInputValue, setPropertyInputValue] = useState('12');
  const [isPropertyBacked, setIsPropertyBacked] = useState(true);
  const [businessType, setBusinessType] = useState('');
  const [customBusinessType, setCustomBusinessType] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [sameAsContact, setSameAsContact] = useState(true);
  const [district, setDistrict] = useState('Chennai');
  const [locality, setLocality] = useState('');
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedSummary | null>(null);
  const [notifyInBrowser, setNotifyInBrowser] = useState(true);
  const [localNotifStatus, setLocalNotifStatus] =
    useState<LocalNotificationResult | null>(null);

  useEffect(() => {
    if (!prefillValues || !prefillValues.nonce) return;

    if (typeof prefillValues.loanAmountLakhs === 'number') {
      if (prefillValues.loanAmountLakhs < 100) {
        setLoanUnit('lakhs');
        setLoanInputValue(String(prefillValues.loanAmountLakhs));
      } else {
        setLoanUnit('crores');
        const crores = prefillValues.loanAmountLakhs / 100;
        setLoanInputValue(Number.isInteger(crores) ? String(crores) : crores.toFixed(2));
      }
    }

    if (typeof prefillValues.propertyValueLakhs === 'number') {
      if (prefillValues.propertyValueLakhs < 100) {
        setPropertyUnit('lakhs');
        setPropertyInputValue(String(prefillValues.propertyValueLakhs));
      } else {
        setPropertyUnit('crores');
        const crores = prefillValues.propertyValueLakhs / 100;
        setPropertyInputValue(
          Number.isInteger(crores) ? String(crores) : crores.toFixed(2)
        );
      }
    }

    setSubmitted(null);
  }, [prefillValues]);

  useEffect(() => {
    if (sameAsContact) {
      setWhatsappNumber(contactNumber);
    }
  }, [sameAsContact, contactNumber]);

  const toLakhs = (raw: string, unit: AmountUnit): number => {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0) return 0;
    return unit === 'crores' ? Math.round(parsed * 100) : Math.round(parsed);
  };

  const loanAmountLakhs = toLakhs(loanInputValue, loanUnit);
  const propertyValueLakhs = toLakhs(propertyInputValue, propertyUnit);
  const maxAllowedByLtv = Math.floor(propertyValueLakhs * 0.5);
  const currentLtv = calculateLtvPercent(loanAmountLakhs, propertyValueLakhs);
  const exceedsHalfProperty =
    propertyValueLakhs > 0 && loanAmountLakhs > maxAllowedByLtv;

  const handleApplyPreset = (lakhs: number) => {
    if (lakhs < 100) {
      setLoanUnit('lakhs');
      setLoanInputValue(String(lakhs));
    } else {
      setLoanUnit('crores');
      setLoanInputValue(String(lakhs / 100));
    }
    setErrors((prev) => ({ ...prev, loanAmount: undefined }));
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter the customer or promoter full name.';
    }

    if (loanAmountLakhs < MIN_LOAN_LAKHS || loanAmountLakhs > MAX_LOAN_LAKHS) {
      nextErrors.loanAmount =
        'Loan amount must be between ₹50 Lakhs and ₹150 Crores.';
    }

    if (propertyValueLakhs < 100) {
      nextErrors.propertyValue =
        'Estimated property value should be at least ₹1 Crore to support a ₹50 Lakh loan at 50% LTV.';
    }

    if (!isPropertyBacked) {
      nextErrors.isPropertyBacked =
        'Chola Finance Capital provides financing strictly against immovable property in Tamil Nadu.';
    }

    if (!businessType) {
      nextErrors.businessType = 'Please select the type of business you run.';
    } else if (
      businessType === 'Other Commercial Enterprise' &&
      customBusinessType.trim().length < 3
    ) {
      nextErrors.customBusinessType = 'Please specify your business activity.';
    }

    if (!isValidIndianMobile(contactNumber)) {
      nextErrors.contactNumber =
        'Enter a valid 10-digit Indian mobile number.';
    }

    const effectiveWhatsapp = sameAsContact ? contactNumber : whatsappNumber;
    if (!isValidIndianMobile(effectiveWhatsapp)) {
      nextErrors.whatsappNumber =
        'Enter a valid 10-digit WhatsApp mobile number.';
    }

    if (!district) {
      nextErrors.district = 'Please select your district in Tamil Nadu.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    const finalBusinessType =
      businessType === 'Other Commercial Enterprise' && customBusinessType.trim()
        ? customBusinessType.trim()
        : businessType;

    const cleanContact = sanitizePhoneDigits(contactNumber);
    const cleanWhatsapp = sanitizePhoneDigits(
      sameAsContact ? contactNumber : whatsappNumber
    );

    setIsSubmitting(true);
    try {
      const inquiryPayload = {
        name: fullName.trim(),
        loan_amount: loanAmountLakhs,
        property_confirmed: isPropertyBacked,
        property_value: propertyValueLakhs,
        business_type: finalBusinessType,
        contact_number: cleanContact,
        whatsapp_number: cleanWhatsapp,
        district,
        locality: locality.trim() || undefined,
        notes: notes.trim() || undefined,
      };

      let receipt: InquirySubmissionReceipt;
      try {
        receipt = await apiClient.submitInquiry(inquiryPayload);
        saveLocalInquiryBackup({ ...inquiryPayload, ...receipt });
      } catch (apiErr) {
        if (apiErr instanceof ApiError && apiErr.status >= 400 && apiErr.status < 500) {
          throw apiErr;
        }
        const nowIso = new Date().toISOString();
        receipt = {
          id: `local-${Date.now()}`,
          reference_code: `CFC-TN-${Math.floor(5000 + Math.random() * 4999)}`,
          status: 'New',
          created_at: nowIso,
          message:
            'Thank you! Your inquiry has been recorded. Please tap Send Details on WhatsApp below to connect immediately.',
        };
        saveLocalInquiryBackup({ ...inquiryPayload, ...receipt });
      }

      const whatsappUrl = buildAdminWhatsAppDirectUrl({
        fullName: fullName.trim(),
        loanAmountLakhs,
        isPropertyBacked,
        propertyValueLakhs,
        businessType: finalBusinessType,
        district,
        locality: locality.trim() || undefined,
        contactNumber: cleanContact,
        whatsappNumber: cleanWhatsapp,
      });

      const openedWindow = window.open(
        whatsappUrl,
        '_blank',
        'noopener,noreferrer'
      );

      setSubmitted({
        receipt,
        fullName: fullName.trim(),
        loanAmountLakhs,
        propertyValueLakhs,
        district,
        locality: locality.trim() || undefined,
        contactNumber: cleanContact,
        whatsappNumber: cleanWhatsapp,
        whatsappUrl,
        popupBlocked: !openedWindow,
      });
      setErrors({});

      if (notifyInBrowser) {
        const localBody = `${fullName.trim()} • ${formatLakhsCurrency(
          loanAmountLakhs
        )} (${district}, TN) • Ref: ${receipt.reference_code}`;
        const result = await showLocalBrowserNotification(
          'Chola Finance Capital — Inquiry Submitted',
          localBody
        );
        setLocalNotifStatus(result);
      } else {
        setLocalNotifStatus(null);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(err.message);
      } else {
        setSubmitError(
          'Unable to reach our server right now. Please verify your connection and try again.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForNew = () => {
    setSubmitted(null);
    setSubmitError('');
    setLocalNotifStatus(null);
    setFullName('');
    setBusinessType('');
    setCustomBusinessType('');
    setContactNumber('');
    setWhatsappNumber('');
    setSameAsContact(true);
    setLocality('');
    setNotes('');
  };

  return (
    <section
      id="apply-now"
      ref={ref}
      className={`reveal-section border-b border-[#DBEAFE] bg-[#F4F8FF] py-16 sm:py-20 ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Column */}
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-white px-3.5 py-1 text-xs font-bold tracking-wider text-[#1D4ED8] uppercase">
              <Phone className="h-3.5 w-3.5" />
              Confidential Capital Desk
            </span>
            <h2 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-[#0F1E3D] sm:text-4xl">
              High-Value Loan Inquiry
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#475569]">
              Submit your requirement in under 90 seconds. Every inquiry is
              reviewed confidentially by our private lending team—with no CIBIL
              pull or credit bureau inquiry.
            </p>

            <div className="mt-7 rounded-3xl border border-[#DBEAFE] bg-white p-6 shadow-xs">
              <h3 className="font-display text-base font-bold text-[#0F1E3D]">
                What Happens After You Submit
              </h3>
              <ul className="mt-4 space-y-3.5 text-sm text-[#334155]">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#1D4ED8]" />
                  <span>
                    <strong className="text-[#0F1E3D]">Immediate Underwriting Alert:</strong>{' '}
                    Our senior review desk is notified right away and contacts
                    you directly.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#1D4ED8]" />
                  <span>
                    <strong className="text-[#0F1E3D]">50% LTV Alignment:</strong>{' '}
                    Sanction sizing anchored cleanly to up to 50% of Tamil Nadu
                    market value.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#1D4ED8]" />
                  <span>
                    <strong className="text-[#0F1E3D]">Zero CIBIL Impact:</strong>{' '}
                    We never run automated bureau checks on applicants.
                  </span>
                </li>
              </ul>

              <div className="mt-6 rounded-2xl border border-[#DBEAFE] bg-[#EFF6FF] p-4">
                <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-[#1E40AF] uppercase">
                  <MapPin className="h-4 w-4 text-[#1D4ED8]" />
                  <span>Tamil Nadu Jurisdiction Notice</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#334155]">
                  Collateral property must be situated within Tamil Nadu. Loan
                  requirements accepted strictly from ₹50 Lakhs up to ₹150
                  Crores.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Structured Form OR Clean Applicant Confirmation */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="rounded-3xl border-2 border-[#2563EB] bg-white p-7 shadow-xl shadow-[#1D4ED8]/10 sm:p-9">
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] ring-2 ring-[#BFDBFE]">
                    <UserCheck className="h-7 w-7" />
                  </div>
                  <div>
                    <span className="inline-block rounded-full bg-[#DBEAFE] px-3 py-0.5 text-xs font-bold text-[#1E40AF]">
                      Reference ID: {submitted.receipt.reference_code}
                    </span>
                    <h3 className="font-display mt-1.5 text-2xl font-extrabold text-[#0F1E3D]">
                      Inquiry Received
                    </h3>
                  </div>
                </div>

                <div className="mt-5 rounded-2xl border border-[#BFDBFE] bg-[#F4F8FF] p-5 text-sm leading-relaxed text-[#1E293B]">
                  <p className="font-semibold text-[#0F1E3D]">
                    {submitted.receipt.message}
                  </p>
                  <p className="mt-2 text-xs text-[#475569]">
                    We will contact you on{' '}
                    <strong className="text-[#1D4ED8]">
                      {formatPhoneDisplay(submitted.contactNumber)}
                    </strong>{' '}
                    or WhatsApp ({formatPhoneDisplay(submitted.whatsappNumber)}).
                  </p>
                </div>

                {/* Prominent Client-Side WhatsApp Fallback / Direct Send Card */}
                <div className="mt-5 rounded-2xl border-2 border-[#2563EB] bg-[#EFF6FF] p-5">
                  <div className="flex items-start gap-3">
                    <MessageSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]" />
                    <div className="text-xs leading-relaxed text-[#1E293B]">
                      <strong className="text-sm text-[#0F1E3D]">
                        Send Your Enquiry to Our WhatsApp Desk (+91 93448 96035)
                      </strong>
                      <p className="mt-1 text-[#475569]">
                        {submitted.popupBlocked
                          ? 'Your browser blocked the automatic WhatsApp redirect. Tap the button below to open WhatsApp with your loan details pre-filled and ready to send.'
                          : 'WhatsApp has been opened with your loan details pre-filled. If it did not open on your device, tap the button below.'}
                      </p>
                    </div>
                  </div>
                  <a
                    href={submitted.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#1D4ED8]/25 transition-all hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <MessageSquare className="h-4.5 w-4.5" />
                    <span>Send Details on WhatsApp Now</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>

                {localNotifStatus && (
                  <div
                    className={`mt-4 flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium ${
                      localNotifStatus.status === 'shown'
                        ? 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1E40AF]'
                        : 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
                    }`}
                  >
                    <Bell className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{localNotifStatus.message}</span>
                  </div>
                )}

                <dl className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-medium text-[#64748B]">
                      Applicant Name
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#0F1E3D]">
                      {submitted.fullName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-[#64748B]">
                      Loan Amount Required
                    </dt>
                    <dd className="font-display mt-0.5 font-bold text-[#1D4ED8] tabular-nums">
                      {formatLakhsCurrency(submitted.loanAmountLakhs)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-[#64748B]">
                      Estimated Property Value
                    </dt>
                    <dd className="font-display mt-0.5 font-bold text-[#0F1E3D] tabular-nums">
                      {formatLakhsCurrency(submitted.propertyValueLakhs)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-[#64748B]">
                      District in Tamil Nadu
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#0F1E3D]">
                      {submitted.district}
                      {submitted.locality ? ` (${submitted.locality})` : ''}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={handleResetForNew}
                  className="mt-6 inline-flex w-full items-center justify-center rounded-xl border border-[#BFDBFE] bg-[#F4F8FF] px-5 py-3 text-sm font-semibold text-[#1E40AF] transition-colors hover:bg-[#EFF6FF]"
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-3xl border border-[#BFDBFE] bg-white p-6 shadow-xl shadow-[#1D4ED8]/8 sm:p-8"
              >
                <div className="border-b border-[#E2E8F0] pb-4">
                  <h3 className="font-display text-xl font-bold text-[#0F1E3D]">
                    Property-Backed Capital Application
                  </h3>
                  <p className="mt-1 text-xs text-[#64748B]">
                    All fields marked with * are required for immediate eligibility review.
                  </p>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="mt-6 space-y-5">
                  {/* 1. Customer Full Name */}
                  <div>
                    <label
                      htmlFor="lead-full-name"
                      className="block text-sm font-semibold text-[#0F1E3D]"
                    >
                      Customer Full Name <span className="text-[#1D4ED8]">*</span>
                    </label>
                    <input
                      id="lead-full-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        setErrors((prev) => ({ ...prev, fullName: undefined }));
                      }}
                      placeholder="e.g., Senthilkumar Natarajan"
                      className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm text-[#0F1E3D] placeholder-[#94A3B8] transition-colors focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#DBEAFE] focus:outline-none"
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  {/* 2. Loan Amount Required + Presets */}
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="lead-loan-amount"
                        className="block text-sm font-semibold text-[#0F1E3D]"
                      >
                        Loan Amount Required (₹50 Lakhs – ₹150 Crores){' '}
                        <span className="text-[#1D4ED8]">*</span>
                      </label>
                      <span className="text-xs font-bold text-[#1D4ED8] tabular-nums">
                        {loanAmountLakhs > 0
                          ? formatLakhsCurrency(loanAmountLakhs)
                          : 'Enter amount'}
                      </span>
                    </div>

                    <div className="mt-1.5 flex overflow-hidden rounded-xl border border-[#CBD5E1] bg-white focus-within:border-[#1D4ED8] focus-within:ring-2 focus-within:ring-[#DBEAFE]">
                      <span className="flex items-center border-r border-[#E2E8F0] bg-[#F8FBFF] px-3.5 text-sm font-bold text-[#1E3A8A]">
                        ₹
                      </span>
                      <input
                        id="lead-loan-amount"
                        type="number"
                        min={0}
                        step="any"
                        value={loanInputValue}
                        onChange={(e) => {
                          setLoanInputValue(e.target.value);
                          setErrors((prev) => ({ ...prev, loanAmount: undefined }));
                        }}
                        placeholder={loanUnit === 'crores' ? 'e.g., 5' : 'e.g., 75'}
                        className="w-full px-3.5 py-3 text-sm font-semibold text-[#0F1E3D] tabular-nums focus:outline-none"
                      />
                      <div className="flex border-l border-[#E2E8F0] bg-[#F8FBFF] p-1">
                        {(['lakhs', 'crores'] as const).map((unit) => (
                          <button
                            key={unit}
                            type="button"
                            onClick={() => setLoanUnit(unit)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition-colors ${
                              loanUnit === unit
                                ? 'bg-[#1D4ED8] text-white'
                                : 'text-[#475569] hover:text-[#1D4ED8]'
                            }`}
                          >
                            {unit}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {LOAN_PRESET_CHIPS.map((chip) => (
                        <button
                          key={chip.lakhs}
                          type="button"
                          onClick={() => handleApplyPreset(chip.lakhs)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                            loanAmountLakhs === chip.lakhs
                              ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                              : 'border-[#DBEAFE] bg-[#F4F8FF] text-[#1E40AF] hover:bg-[#EFF6FF]'
                          }`}
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>

                    {errors.loanAmount && (
                      <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                        {errors.loanAmount}
                      </p>
                    )}
                  </div>

                  {/* 3. Estimated Property Value & Property-Backed Confirmation */}
                  <div className="rounded-2xl border border-[#DBEAFE] bg-[#F8FBFF] p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="lead-property-value"
                        className="flex items-center gap-1.5 text-sm font-semibold text-[#0F1E3D]"
                      >
                        <Building2 className="h-4 w-4 text-[#1D4ED8]" />
                        <span>
                          Estimated Property Value in Tamil Nadu{' '}
                          <span className="text-[#1D4ED8]">*</span>
                        </span>
                      </label>
                      <span className="text-xs font-bold text-[#1E40AF] tabular-nums">
                        {propertyValueLakhs > 0
                          ? `50% Limit: ${formatLakhsCurrency(maxAllowedByLtv)}`
                          : ''}
                      </span>
                    </div>

                    <div className="mt-2 flex overflow-hidden rounded-xl border border-[#CBD5E1] bg-white focus-within:border-[#1D4ED8] focus-within:ring-2 focus-within:ring-[#DBEAFE]">
                      <span className="flex items-center border-r border-[#E2E8F0] bg-[#F8FBFF] px-3.5 text-sm font-bold text-[#1E3A8A]">
                        ₹
                      </span>
                      <input
                        id="lead-property-value"
                        type="number"
                        min={0}
                        step="any"
                        value={propertyInputValue}
                        onChange={(e) => {
                          setPropertyInputValue(e.target.value);
                          setErrors((prev) => ({
                            ...prev,
                            propertyValue: undefined,
                          }));
                        }}
                        placeholder={propertyUnit === 'crores' ? 'e.g., 12' : 'e.g., 150'}
                        className="w-full px-3.5 py-2.5 text-sm font-semibold text-[#0F1E3D] tabular-nums focus:outline-none"
                      />
                      <div className="flex border-l border-[#E2E8F0] bg-[#F8FBFF] p-1">
                        {(['lakhs', 'crores'] as const).map((unit) => (
                          <button
                            key={unit}
                            type="button"
                            onClick={() => setPropertyUnit(unit)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition-colors ${
                              propertyUnit === unit
                                ? 'bg-[#1D4ED8] text-white'
                                : 'text-[#475569] hover:text-[#1D4ED8]'
                            }`}
                          >
                            {unit}
                          </button>
                        ))}
                      </div>
                    </div>

                    {errors.propertyValue && (
                      <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                        {errors.propertyValue}
                      </p>
                    )}

                    {propertyValueLakhs > 0 && loanAmountLakhs > 0 && (
                      <div
                        className={`mt-3 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs ${
                          exceedsHalfProperty
                            ? 'border border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
                            : 'border border-[#BFDBFE] bg-[#EFF6FF] text-[#1E40AF]'
                        }`}
                      >
                        {exceedsHalfProperty ? (
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
                        ) : (
                          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
                        )}
                        <span>
                          {exceedsHalfProperty ? (
                            <>
                              Requested loan is <strong>{currentLtv}% LTV</strong>.
                              Standard private funding is capped at{' '}
                              <strong>50% of property value</strong> (
                              {formatLakhsCurrency(maxAllowedByLtv)})—our team will
                              discuss collateral structuring with you.
                            </>
                          ) : (
                            <>
                              Fits comfortably at <strong>{currentLtv}% LTV</strong>{' '}
                              (within our 50% property-value lending guideline).
                            </>
                          )}
                        </span>
                      </div>
                    )}

                    <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-[#DBEAFE] bg-white p-3.5 transition-colors hover:border-[#93C5FD]">
                      <input
                        type="checkbox"
                        checked={isPropertyBacked}
                        onChange={(e) => {
                          setIsPropertyBacked(e.target.checked);
                          setErrors((prev) => ({
                            ...prev,
                            isPropertyBacked: undefined,
                          }));
                        }}
                        className="mt-0.5 h-4.5 w-4.5 rounded border-[#93C5FD] text-[#1D4ED8] focus:ring-[#1D4ED8]"
                      />
                      <span className="text-xs leading-relaxed font-medium text-[#1E293B]">
                        <strong className="text-[#0F1E3D]">
                          Property-Backed Loan Confirmation *
                        </strong>
                        <br />I confirm this loan inquiry is secured against
                        immovable property located in Tamil Nadu (no unsecured
                        personal loans).
                      </span>
                    </label>
                    {errors.isPropertyBacked && (
                      <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                        {errors.isPropertyBacked}
                      </p>
                    )}
                  </div>

                  {/* 4. Type of Business */}
                  <div>
                    <label
                      htmlFor="lead-business-type"
                      className="block text-sm font-semibold text-[#0F1E3D]"
                    >
                      Type of Business <span className="text-[#1D4ED8]">*</span>
                    </label>
                    <select
                      id="lead-business-type"
                      value={businessType}
                      onChange={(e) => {
                        setBusinessType(e.target.value);
                        setErrors((prev) => ({
                          ...prev,
                          businessType: undefined,
                          customBusinessType: undefined,
                        }));
                      }}
                      className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm text-[#0F1E3D] transition-colors focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#DBEAFE] focus:outline-none"
                    >
                      <option value="">Select what business you run</option>
                      {BUSINESS_TYPE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {errors.businessType && (
                      <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                        {errors.businessType}
                      </p>
                    )}

                    {businessType === 'Other Commercial Enterprise' && (
                      <div className="mt-3">
                        <input
                          type="text"
                          value={customBusinessType}
                          onChange={(e) => {
                            setCustomBusinessType(e.target.value);
                            setErrors((prev) => ({
                              ...prev,
                              customBusinessType: undefined,
                            }));
                          }}
                          placeholder="Specify your exact business activity"
                          className="w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm text-[#0F1E3D] placeholder-[#94A3B8] focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#DBEAFE] focus:outline-none"
                        />
                        {errors.customBusinessType && (
                          <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                            {errors.customBusinessType}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 5 & 6. Contact Number + WhatsApp Number */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="lead-contact-number"
                        className="block text-sm font-semibold text-[#0F1E3D]"
                      >
                        Contact Number <span className="text-[#1D4ED8]">*</span>
                      </label>
                      <div className="mt-1.5 flex overflow-hidden rounded-xl border border-[#CBD5E1] bg-white focus-within:border-[#1D4ED8] focus-within:ring-2 focus-within:ring-[#DBEAFE]">
                        <span className="flex items-center border-r border-[#E2E8F0] bg-[#F8FBFF] px-3 text-xs font-bold text-[#1E3A8A]">
                          +91
                        </span>
                        <input
                          id="lead-contact-number"
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          value={contactNumber}
                          onChange={(e) => {
                            setContactNumber(sanitizePhoneDigits(e.target.value));
                            setErrors((prev) => ({
                              ...prev,
                              contactNumber: undefined,
                            }));
                          }}
                          placeholder="98400 00000"
                          className="w-full px-3.5 py-3 text-sm text-[#0F1E3D] tabular-nums placeholder-[#94A3B8] focus:outline-none"
                        />
                      </div>
                      {errors.contactNumber && (
                        <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                          {errors.contactNumber}
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="lead-whatsapp-number"
                          className="block text-sm font-semibold text-[#0F1E3D]"
                        >
                          WhatsApp Number <span className="text-[#1D4ED8]">*</span>
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
                          <input
                            type="checkbox"
                            checked={sameAsContact}
                            onChange={(e) => setSameAsContact(e.target.checked)}
                            className="h-3.5 w-3.5 rounded border-[#93C5FD] text-[#1D4ED8] focus:ring-[#1D4ED8]"
                          />
                          <span>Same as Contact</span>
                        </label>
                      </div>
                      <div
                        className={`mt-1.5 flex overflow-hidden rounded-xl border border-[#CBD5E1] focus-within:border-[#1D4ED8] focus-within:ring-2 focus-within:ring-[#DBEAFE] ${
                          sameAsContact ? 'bg-[#F8FBFF]' : 'bg-white'
                        }`}
                      >
                        <span className="flex items-center border-r border-[#E2E8F0] bg-[#F8FBFF] px-3 text-xs font-bold text-[#1E3A8A]">
                          +91
                        </span>
                        <input
                          id="lead-whatsapp-number"
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          disabled={sameAsContact}
                          value={sameAsContact ? contactNumber : whatsappNumber}
                          onChange={(e) => {
                            setWhatsappNumber(sanitizePhoneDigits(e.target.value));
                            setErrors((prev) => ({
                              ...prev,
                              whatsappNumber: undefined,
                            }));
                          }}
                          placeholder="98400 00000"
                          className="w-full bg-transparent px-3.5 py-3 text-sm text-[#0F1E3D] tabular-nums placeholder-[#94A3B8] focus:outline-none disabled:text-[#475569]"
                        />
                      </div>
                      {errors.whatsappNumber && (
                        <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                          {errors.whatsappNumber}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* 7. District in Tamil Nadu */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="lead-district"
                        className="block text-sm font-semibold text-[#0F1E3D]"
                      >
                        District in Tamil Nadu{' '}
                        <span className="text-[#1D4ED8]">*</span>
                      </label>
                      <select
                        id="lead-district"
                        value={district}
                        onChange={(e) => {
                          setDistrict(e.target.value);
                          setErrors((prev) => ({ ...prev, district: undefined }));
                        }}
                        className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm text-[#0F1E3D] transition-colors focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#DBEAFE] focus:outline-none"
                      >
                        {TAMIL_NADU_DISTRICTS.map((dist) => (
                          <option key={dist} value={dist}>
                            {dist}
                          </option>
                        ))}
                      </select>
                      {errors.district && (
                        <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                          {errors.district}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="lead-locality"
                        className="block text-sm font-semibold text-[#0F1E3D]"
                      >
                        Town / Locality{' '}
                        <span className="text-xs font-normal text-[#64748B]">
                          (Optional)
                        </span>
                      </label>
                      <input
                        id="lead-locality"
                        type="text"
                        value={locality}
                        onChange={(e) => setLocality(e.target.value)}
                        placeholder="e.g., Guindy / Avinashi Road"
                        className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm text-[#0F1E3D] placeholder-[#94A3B8] transition-colors focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#DBEAFE] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Optional Property / Purpose Note */}
                  <div>
                    <label
                      htmlFor="lead-notes"
                      className="block text-sm font-semibold text-[#0F1E3D]"
                    >
                      Brief Property &amp; Funding Note{' '}
                      <span className="text-xs font-normal text-[#64748B]">
                        (Optional)
                      </span>
                    </label>
                    <textarea
                      id="lead-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g., Commercial building on 12,000 sq.ft plot, need funds for factory expansion."
                      className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm text-[#0F1E3D] placeholder-[#94A3B8] transition-colors focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#DBEAFE] focus:outline-none"
                    />
                  </div>

                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#DBEAFE] bg-[#F4F8FF] px-4 py-3 text-xs font-medium text-[#1E293B] transition-colors hover:border-[#93C5FD]">
                    <input
                      type="checkbox"
                      checked={notifyInBrowser}
                      onChange={async (e) => {
                        const checked = e.target.checked;
                        setNotifyInBrowser(checked);
                        if (
                          checked &&
                          typeof window !== 'undefined' &&
                          'Notification' in window &&
                          Notification.permission === 'default'
                        ) {
                          try {
                            await Notification.requestPermission();
                          } catch {
                            // Handled safely on submission
                          }
                        }
                      }}
                      className="h-4 w-4 rounded border-[#93C5FD] text-[#1D4ED8] focus:ring-[#1D4ED8]"
                    />
                    <span>
                      Show confirmation notification in my browser upon submission
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#1D4ED8] px-6 py-4 text-base font-semibold text-white shadow-md shadow-[#1D4ED8]/25 transition-all hover:bg-[#1E40AF] hover:shadow-lg active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-75"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4.5 w-4.5 animate-spin" />
                        <span>Submitting Confidential Inquiry...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4.5 w-4.5" />
                        <span>Submit Loan Inquiry</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
