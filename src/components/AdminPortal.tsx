import { useMemo, useState } from 'react';
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Landmark,
  Lock,
  LogOut,
  MapPin,
  MessageSquare,
  Phone,
  RotateCcw,
  Search,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { ADMIN_CONFIG } from '../config/adminConfig';
import type { LeadStatus, LoanLead } from '../types/lead';
import {
  calculateLtvPercent,
  formatDateTime,
  formatLakhsCurrency,
  formatPhoneDisplay,
} from '../utils/formatters';
import { BrandLogo } from './BrandLogo';

interface AdminPortalProps {
  leads: LoanLead[];
  onUpdateStatus: (id: string, status: LeadStatus) => void;
  onResetDemoData: () => void;
}

const STATUS_OPTIONS: LeadStatus[] = [
  'New',
  'Checked / In Review',
  'Contacted',
];

function getStatusBadgeClasses(status: LeadStatus): string {
  switch (status) {
    case 'New':
      return 'border-[#93C5FD] bg-[#DBEAFE] text-[#1E40AF]';
    case 'Checked / In Review':
      return 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]';
    case 'Contacted':
      return 'border-[#C7D2FE] bg-[#E0E7FF] text-[#3730A3]';
  }
}

function readInitialAuth(): boolean {
  try {
    return window.sessionStorage.getItem(ADMIN_CONFIG.sessionKey) === 'true';
  } catch {
    return false;
  }
}

export function AdminPortal({
  leads,
  onUpdateStatus,
  onResetDemoData,
}: AdminPortalProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(readInitialAuth);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'All'>('All');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  const selectedLead = useMemo(
    () => leads.find((lead) => lead.id === selectedLeadId) ?? null,
    [leads, selectedLeadId]
  );

  const filteredLeads = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      const matchesStatus =
        statusFilter === 'All' || lead.status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;

      return (
        lead.fullName.toLowerCase().includes(query) ||
        lead.contactNumber.includes(query) ||
        lead.whatsappNumber.includes(query) ||
        lead.businessType.toLowerCase().includes(query) ||
        lead.district.toLowerCase().includes(query) ||
        lead.referenceCode.toLowerCase().includes(query) ||
        (lead.locality && lead.locality.toLowerCase().includes(query))
      );
    });
  }, [leads, searchQuery, statusFilter]);

  const metrics = useMemo(() => {
    const totalRequestedLakhs = leads.reduce(
      (sum, item) => sum + item.loanAmountLakhs,
      0
    );
    const newCount = leads.filter((item) => item.status === 'New').length;
    const contactedCount = leads.filter(
      (item) => item.status === 'Contacted'
    ).length;

    return {
      totalCount: leads.length,
      newCount,
      contactedCount,
      totalRequestedLakhs,
    };
  }, [leads]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === ADMIN_CONFIG.password) {
      try {
        window.sessionStorage.setItem(ADMIN_CONFIG.sessionKey, 'true');
      } catch {
        // Ignore storage errors in restricted environments
      }
      setIsAuthenticated(true);
      setAuthError('');
      setPasswordInput('');
    } else {
      setAuthError('Incorrect admin password. Please verify and try again.');
    }
  };

  const handleLogout = () => {
    try {
      window.sessionStorage.removeItem(ADMIN_CONFIG.sessionKey);
    } catch {
      // Ignore storage errors
    }
    setIsAuthenticated(false);
    setSelectedLeadId(null);
    setPasswordInput('');
    setAuthError('');
  };

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col justify-center bg-[#F4F8FF] bg-architectural-grid px-4 py-12 sm:px-6">
        <div className="mx-auto w-full max-w-md rounded-3xl border border-[#BFDBFE] bg-white p-7 shadow-xl shadow-[#1D4ED8]/10 sm:p-9">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <div>
              <span className="font-display block text-lg font-bold text-[#0F1E3D]">
                Chola Finance Capital
              </span>
              <span className="block text-[11px] font-bold tracking-wider text-[#1D4ED8] uppercase">
                Restricted Admin Portal
              </span>
            </div>
          </div>

          <div className="mt-7 border-t border-[#E2E8F0] pt-6">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#1D4ED8] ring-1 ring-[#BFDBFE]">
              <Lock className="h-3.5 w-3.5" />
              <span>Authorized Personnel Only</span>
            </div>
            <h1 className="font-display mt-3 text-2xl font-extrabold text-[#0F1E3D]">
              Admin Login
            </h1>
            <p className="mt-1.5 text-sm text-[#475569]">
              Enter your admin password to inspect Tamil Nadu property-backed
              loan inquiries and manage follow-ups.
            </p>

            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-semibold text-[#0F1E3D]"
                >
                  Admin Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (authError) setAuthError('');
                    }}
                    placeholder="Enter admin password"
                    className="w-full rounded-xl border border-[#CBD5E1] bg-white py-3 pr-11 pl-4 text-sm text-[#0F1E3D] placeholder-[#94A3B8] transition-colors focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#DBEAFE] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-[#64748B] hover:text-[#1D4ED8]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4.5 w-4.5" />
                    ) : (
                      <Eye className="h-4.5 w-4.5" />
                    )}
                  </button>
                </div>

                {authError && (
                  <p className="mt-2 text-xs font-medium text-[#B91C1C]">
                    {authError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#1D4ED8]/25 transition-all hover:bg-[#1E40AF] active:scale-[0.99]"
              >
                <ShieldCheck className="h-4.5 w-4.5" />
                <span>Unlock Admin Dashboard</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F8FF]">
      {/* Standalone Admin Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#DBEAFE] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <div>
              <span className="font-display block text-base font-bold text-[#0F1E3D] sm:text-lg">
                Chola Finance Capital
              </span>
              <span className="block text-[11px] font-bold tracking-wider text-[#1D4ED8] uppercase">
                Admin Lead Management Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onResetDemoData}
              className="hidden items-center gap-1.5 rounded-xl border border-[#DBEAFE] bg-[#F8FBFF] px-3.5 py-2 text-xs font-semibold text-[#1E40AF] transition-colors hover:bg-[#EFF6FF] sm:inline-flex"
              title="Restore initial sample Tamil Nadu leads"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Sample Leads</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF] sm:text-sm"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Heading */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-white px-3 py-1 text-xs font-bold text-[#1D4ED8]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Authenticated Admin Session
            </span>
            <h1 className="font-display mt-2 text-2xl font-extrabold text-[#0F1E3D] sm:text-3xl">
              Loan Inquiry Dashboard
            </h1>
          </div>
          <button
            type="button"
            onClick={onResetDemoData}
            className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-[#DBEAFE] bg-white px-3.5 py-2 text-xs font-semibold text-[#1E40AF] sm:hidden"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Sample Leads</span>
          </button>
        </div>

        {/* Summary Counters */}
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#DBEAFE] bg-white p-5 shadow-xs">
            <div className="text-xs font-semibold text-[#64748B]">
              Total Inquiries
            </div>
            <div className="font-display mt-1.5 text-2xl font-extrabold text-[#0F1E3D] tabular-nums sm:text-3xl">
              {metrics.totalCount}
            </div>
          </div>

          <div className="rounded-2xl border border-[#DBEAFE] bg-white p-5 shadow-xs">
            <div className="text-xs font-semibold text-[#64748B]">
              New / Unchecked
            </div>
            <div className="font-display mt-1.5 text-2xl font-extrabold text-[#1D4ED8] tabular-nums sm:text-3xl">
              {metrics.newCount}
            </div>
          </div>

          <div className="rounded-2xl border border-[#DBEAFE] bg-white p-5 shadow-xs">
            <div className="text-xs font-semibold text-[#64748B]">
              Contacted
            </div>
            <div className="font-display mt-1.5 text-2xl font-extrabold text-[#1E40AF] tabular-nums sm:text-3xl">
              {metrics.contactedCount}
            </div>
          </div>

          <div className="rounded-2xl border border-[#DBEAFE] bg-white p-5 shadow-xs">
            <div className="text-xs font-semibold text-[#64748B]">
              Total Requested Loan Value
            </div>
            <div className="font-display mt-1.5 text-2xl font-extrabold text-[#0F1E3D] tabular-nums sm:text-3xl">
              {formatLakhsCurrency(metrics.totalRequestedLakhs)}
            </div>
          </div>
        </div>

        {/* Search & Status Filter Bar */}
        <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#DBEAFE] bg-white p-4 shadow-xs lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by customer name, phone number, business type, or TN district..."
              aria-label="Search leads by customer name, phone, business type, or district"
              className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FBFF] py-2.5 pr-4 pl-10 text-sm text-[#0F1E3D] placeholder-[#94A3B8] focus:border-[#1D4ED8] focus:bg-white focus:ring-2 focus:ring-[#DBEAFE] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', ...STATUS_OPTIONS] as const).map((status) => {
              const count =
                status === 'All'
                  ? leads.length
                  : leads.filter((l) => l.status === status).length;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    statusFilter === status
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-[#EFF6FF] text-[#1E40AF] hover:bg-[#DBEAFE]'
                  }`}
                >
                  <span>{status}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                      statusFilter === status
                        ? 'bg-white/20 text-white'
                        : 'bg-white text-[#1D4ED8]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Leads View */}
        {filteredLeads.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-[#DBEAFE] bg-white p-12 text-center">
            <Search className="mx-auto h-10 w-10 text-[#93C5FD]" />
            <h2 className="font-display mt-3 text-lg font-bold text-[#0F1E3D]">
              No Matching Inquiries Found
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              Try adjusting your search query or status filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('All');
              }}
              className="mt-4 rounded-xl bg-[#EFF6FF] px-4 py-2 text-xs font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE]"
            >
              Clear Search &amp; Filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Responsive Table */}
            <div className="mt-6 hidden overflow-hidden rounded-3xl border border-[#DBEAFE] bg-white shadow-xs xl:block">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#DBEAFE] bg-[#F8FBFF] text-[11px] font-bold tracking-wider text-[#475569] uppercase">
                      <th className="px-5 py-3.5">Customer &amp; Submitted</th>
                      <th className="px-5 py-3.5">Loan &amp; Property Value</th>
                      <th className="px-5 py-3.5">Business &amp; District</th>
                      <th className="px-5 py-3.5">Call &amp; WhatsApp</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFF6FF] text-sm">
                    {filteredLeads.map((lead) => {
                      const ltv = calculateLtvPercent(
                        lead.loanAmountLakhs,
                        lead.propertyValueLakhs
                      );
                      return (
                        <tr
                          key={lead.id}
                          className="transition-colors hover:bg-[#F8FBFF]"
                        >
                          <td className="px-5 py-4">
                            <div className="font-semibold text-[#0F1E3D]">
                              {lead.fullName}
                            </div>
                            <div className="mt-0.5 text-xs font-medium text-[#64748B]">
                              {lead.referenceCode} •{' '}
                              {formatDateTime(lead.createdAt)}
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <div className="font-display font-bold text-[#1D4ED8] tabular-nums">
                              {formatLakhsCurrency(lead.loanAmountLakhs)}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#475569] tabular-nums">
                              <span>
                                Prop:{' '}
                                <strong className="text-[#0F1E3D]">
                                  {formatLakhsCurrency(lead.propertyValueLakhs)}
                                </strong>
                              </span>
                              <span className="rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-bold text-[#1D4ED8]">
                                {ltv}% LTV
                              </span>
                              {lead.isPropertyBacked && (
                                <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#1E40AF]">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Property Confirmed
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <div className="max-w-[220px] truncate font-medium text-[#1E293B]">
                              {lead.businessType}
                            </div>
                            <div className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#475569]">
                              <MapPin className="h-3 w-3 text-[#1D4ED8]" />
                              <span>{lead.district}, TN</span>
                            </div>
                          </td>

                          <td className="px-5 py-4 text-xs tabular-nums">
                            <div className="flex flex-wrap items-center gap-2">
                              <a
                                href={`tel:+91${lead.contactNumber}`}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#EFF6FF] px-2.5 py-1.5 font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE]"
                              >
                                <Phone className="h-3 w-3" />
                                <span>{formatPhoneDisplay(lead.contactNumber)}</span>
                              </a>
                              <a
                                href={`https://wa.me/91${lead.whatsappNumber}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg border border-[#BFDBFE] bg-white px-2.5 py-1.5 font-semibold text-[#1E40AF] hover:bg-[#F4F8FF]"
                              >
                                <MessageSquare className="h-3 w-3" />
                                <span>WhatsApp</span>
                              </a>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <select
                              aria-label={`Update status for ${lead.fullName}`}
                              value={lead.status}
                              onChange={(e) =>
                                onUpdateStatus(
                                  lead.id,
                                  e.target.value as LeadStatus
                                )
                              }
                              className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-bold focus:ring-2 focus:ring-[#1D4ED8] focus:outline-none ${getStatusBadgeClasses(
                                lead.status
                              )}`}
                            >
                              {STATUS_OPTIONS.map((opt) => (
                                <option
                                  key={opt}
                                  value={opt}
                                  className="bg-white text-[#0F1E3D]"
                                >
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td className="px-5 py-4 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedLeadId(lead.id)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-[#1D4ED8] hover:text-white"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>View</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tablet & Mobile Cards */}
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:hidden">
              {filteredLeads.map((lead) => {
                const ltv = calculateLtvPercent(
                  lead.loanAmountLakhs,
                  lead.propertyValueLakhs
                );
                return (
                  <article
                    key={lead.id}
                    className="rounded-2xl border border-[#DBEAFE] bg-white p-5 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-bold text-[#1D4ED8]">
                          {lead.referenceCode} • {formatDateTime(lead.createdAt)}
                        </span>
                        <h3 className="font-display mt-0.5 text-lg font-bold text-[#0F1E3D]">
                          {lead.fullName}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#64748B]">
                          {lead.businessType}
                        </p>
                      </div>
                      <select
                        aria-label={`Update status for ${lead.fullName}`}
                        value={lead.status}
                        onChange={(e) =>
                          onUpdateStatus(lead.id, e.target.value as LeadStatus)
                        }
                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${getStatusBadgeClasses(
                          lead.status
                        )}`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option
                            key={opt}
                            value={opt}
                            className="bg-white text-[#0F1E3D]"
                          >
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#F4F8FF] p-3.5 text-xs">
                      <div>
                        <span className="text-[#64748B]">Loan Required</span>
                        <div className="font-display mt-0.5 text-sm font-bold text-[#1D4ED8] tabular-nums">
                          {formatLakhsCurrency(lead.loanAmountLakhs)}
                        </div>
                      </div>
                      <div>
                        <span className="text-[#64748B]">
                          Property Value ({ltv}% LTV)
                        </span>
                        <div className="font-display mt-0.5 text-sm font-bold text-[#0F1E3D] tabular-nums">
                          {formatLakhsCurrency(lead.propertyValueLakhs)}
                        </div>
                      </div>
                      <div>
                        <span className="text-[#64748B]">District</span>
                        <div className="mt-0.5 font-semibold text-[#0F1E3D]">
                          {lead.district}, Tamil Nadu
                        </div>
                      </div>
                      <div>
                        <span className="text-[#64748B]">Property Confirmation</span>
                        <div className="mt-0.5 inline-flex items-center gap-1 font-semibold text-[#1E40AF]">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#1D4ED8]" />
                          <span>
                            {lead.isPropertyBacked ? 'Confirmed' : 'Unconfirmed'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <a
                        href={`tel:+91${lead.contactNumber}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        <span>Call</span>
                      </a>
                      <a
                        href={`https://wa.me/91${lead.whatsappNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2.5 text-xs font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE]"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setSelectedLeadId(lead.id)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DBEAFE] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0F1E3D] hover:bg-[#F4F8FF]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Details</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </main>

      {/* Full Lead Detail Drawer */}
      {selectedLead && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-end bg-[#0F1E3D]/35 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lead-detail-heading"
          onClick={() => setSelectedLeadId(null)}
        >
          <div
            className="h-full w-full max-w-xl overflow-y-auto border-l border-[#DBEAFE] bg-white p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div>
                <span className="inline-block rounded-full bg-[#EFF6FF] px-3 py-0.5 text-xs font-bold text-[#1D4ED8] ring-1 ring-[#BFDBFE]">
                  {selectedLead.referenceCode}
                </span>
                <h2
                  id="lead-detail-heading"
                  className="font-display mt-2 text-2xl font-extrabold text-[#0F1E3D]"
                >
                  {selectedLead.fullName}
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#64748B]">
                  <CalendarClock className="h-3.5 w-3.5" />
                  <span>Submitted {formatDateTime(selectedLead.createdAt)}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLeadId(null)}
                className="rounded-xl border border-[#DBEAFE] bg-[#F8FBFF] p-2 text-[#475569] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                aria-label="Close lead details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Status Updater */}
            <div className="mt-5 rounded-2xl border border-[#DBEAFE] bg-[#F4F8FF] p-4">
              <div className="text-xs font-bold tracking-wider text-[#1E40AF] uppercase">
                Inquiry Status
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((statusOption) => (
                  <button
                    key={statusOption}
                    type="button"
                    onClick={() => onUpdateStatus(selectedLead.id, statusOption)}
                    className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                      selectedLead.status === statusOption
                        ? 'bg-[#1D4ED8] text-white shadow-xs'
                        : 'border border-[#BFDBFE] bg-white text-[#1E40AF] hover:bg-[#EFF6FF]'
                    }`}
                  >
                    {statusOption}
                  </button>
                ))}
              </div>
            </div>

            {/* Capital & Collateral Breakdown */}
            <div className="mt-5 grid grid-cols-2 gap-3.5">
              <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1E40AF]">
                  <Landmark className="h-3.5 w-3.5" />
                  <span>Loan Required</span>
                </div>
                <div className="font-display mt-1.5 text-xl font-extrabold text-[#1D4ED8] tabular-nums">
                  {formatLakhsCurrency(selectedLead.loanAmountLakhs)}
                </div>
              </div>

              <div className="rounded-2xl border border-[#DBEAFE] bg-white p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#475569]">
                  <Building2 className="h-3.5 w-3.5 text-[#1D4ED8]" />
                  <span>Est. Property Value</span>
                </div>
                <div className="font-display mt-1.5 text-xl font-extrabold text-[#0F1E3D] tabular-nums">
                  {formatLakhsCurrency(selectedLead.propertyValueLakhs)}
                </div>
                <div className="mt-0.5 text-xs font-bold text-[#1D4ED8] tabular-nums">
                  {calculateLtvPercent(
                    selectedLead.loanAmountLakhs,
                    selectedLead.propertyValueLakhs
                  )}
                  % LTV Ratio
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-[#BFDBFE] bg-[#F8FBFF] px-4 py-3 text-xs font-semibold text-[#0F1E3D]">
              <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#1D4ED8]" />
              <span>
                {selectedLead.isPropertyBacked
                  ? 'Confirmed: Loan is strictly backed by Tamil Nadu immovable property.'
                  : 'Property backing unconfirmed.'}
              </span>
            </div>

            <dl className="mt-5 space-y-4 rounded-2xl border border-[#E2E8F0] p-5 text-sm">
              <div className="flex items-start gap-3">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
                <div>
                  <dt className="text-xs font-medium text-[#64748B]">
                    Type of Business
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#0F1E3D]">
                    {selectedLead.businessType}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
                <div>
                  <dt className="text-xs font-medium text-[#64748B]">
                    Tamil Nadu Location
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#0F1E3D]">
                    {selectedLead.district}, Tamil Nadu
                    {selectedLead.locality ? ` — ${selectedLead.locality}` : ''}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
                <div>
                  <dt className="text-xs font-medium text-[#64748B]">
                    Contact &amp; WhatsApp Numbers
                  </dt>
                  <dd className="mt-1 flex flex-wrap gap-2">
                    <a
                      href={`tel:+91${selectedLead.contactNumber}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#EFF6FF] px-3 py-1.5 text-xs font-bold text-[#1D4ED8] hover:bg-[#DBEAFE]"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      <span>Call {formatPhoneDisplay(selectedLead.contactNumber)}</span>
                    </a>
                    <a
                      href={`https://wa.me/91${selectedLead.whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#BFDBFE] bg-white px-3 py-1.5 text-xs font-bold text-[#1E40AF] hover:bg-[#F4F8FF]"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>
                        WhatsApp {formatPhoneDisplay(selectedLead.whatsappNumber)}
                      </span>
                    </a>
                  </dd>
                </div>
              </div>

              {selectedLead.notes && (
                <div className="flex items-start gap-3">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
                  <div>
                    <dt className="text-xs font-medium text-[#64748B]">
                      Property &amp; Purpose Note
                    </dt>
                    <dd className="mt-0.5 leading-relaxed text-[#334155]">
                      {selectedLead.notes}
                    </dd>
                  </div>
                </div>
              )}
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
