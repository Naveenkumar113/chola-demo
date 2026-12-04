import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BellRing,
  Building2,
  CalendarClock,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Landmark,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  MessageSquare,
  Phone,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { apiClient, ApiError } from '../services/apiClient';
import type { LeadStatus, LoanLead } from '../types/lead';
import {
  calculateLtvPercent,
  formatDateTime,
  formatLakhsCurrency,
  formatPhoneDisplay,
} from '../utils/formatters';
import {
  enableMobilePushNotifications,
  getPushDiagnostics,
  getPushStatus,
  needsIosHomeScreenInstall,
  type PushDiagnosticsReport,
  type PushSupportState,
} from '../utils/pushNotifications';
import { BrandLogo } from './BrandLogo';

const TOKEN_STORAGE_KEY = 'chola_admin_jwt_v1';
const STATUS_OPTIONS: LeadStatus[] = ['New', 'Checked', 'Contacted'];

function getStatusBadgeClasses(status: LeadStatus): string {
  switch (status) {
    case 'New':
      return 'border-[#93C5FD] bg-[#DBEAFE] text-[#1E40AF]';
    case 'Checked':
      return 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]';
    case 'Contacted':
      return 'border-[#C7D2FE] bg-[#E0E7FF] text-[#3730A3]';
  }
}

function readStoredToken(): string | null {
  try {
    return window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function AdminPortal() {
  const [token, setToken] = useState<string | null>(readStoredToken);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState('');

  const [leads, setLeads] = useState<LoanLead[]>([]);
  const [isLoadingLeads, setIsLoadingLeads] = useState(false);
  const [leadsError, setLeadsError] = useState('');
  const [updatingLeadId, setUpdatingLeadId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'All'>('All');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  const [pushState, setPushState] = useState<PushSupportState>('default');
  const [pushBusy, setPushBusy] = useState(false);
  const [pushFeedback, setPushFeedback] = useState('');
  const [pushFeedbackError, setPushFeedbackError] = useState(false);
  const [adminPhoneInput, setAdminPhoneInput] = useState('9344896035');
  const [pushDiagnostics, setPushDiagnostics] =
    useState<PushDiagnosticsReport | null>(null);
  const [showDiagnostics, setShowDiagnostics] = useState(false);

  const handleLogout = useCallback(() => {
    try {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setToken(null);
    setLeads([]);
    setSelectedLeadId(null);
    setPasswordInput('');
    setAuthError('');
  }, []);

  const loadLeads = useCallback(
    async (activeToken: string) => {
      setIsLoadingLeads(true);
      setLeadsError('');
      try {
        const data = await apiClient.fetchAdminInquiries(activeToken);
        setLeads(data);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          handleLogout();
          setAuthError('Session expired. Please sign in again.');
        } else {
          setLeadsError(
            err instanceof Error ? err.message : 'Could not load inquiries.'
          );
        }
      } finally {
        setIsLoadingLeads(false);
      }
    },
    [handleLogout]
  );

  useEffect(() => {
    if (!token) return;
    loadLeads(token);
    getPushStatus().then(setPushState);
    getPushDiagnostics(token).then(setPushDiagnostics);
  }, [token, loadLeads]);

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
        lead.name.toLowerCase().includes(query) ||
        lead.contact_number.includes(query) ||
        lead.whatsapp_number.includes(query) ||
        lead.business_type.toLowerCase().includes(query) ||
        lead.district.toLowerCase().includes(query) ||
        lead.reference_code.toLowerCase().includes(query) ||
        (lead.locality && lead.locality.toLowerCase().includes(query))
      );
    });
  }, [leads, searchQuery, statusFilter]);

  const metrics = useMemo(() => {
    const newCount = leads.filter((item) => item.status === 'New').length;
    const contactedCount = leads.filter(
      (item) => item.status === 'Contacted'
    ).length;

    return {
      totalCount: leads.length,
      newCount,
      contactedCount,
    };
  }, [leads]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsLoggingIn(true);
    try {
      const result = await apiClient.adminLogin(passwordInput);
      try {
        window.sessionStorage.setItem(TOKEN_STORAGE_KEY, result.access_token);
      } catch {
        // Ignore storage errors
      }
      setToken(result.access_token);
      setPasswordInput('');
    } catch (err) {
      if (err instanceof ApiError) {
        setAuthError(err.message);
      } else {
        setAuthError('Cannot reach backend server. Ensure the API is running.');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleStatusChange = async (leadId: string, nextStatus: LeadStatus) => {
    if (!token) return;
    setUpdatingLeadId(leadId);
    try {
      const updated = await apiClient.updateInquiryStatus(
        token,
        leadId,
        nextStatus
      );
      setLeads((prev) =>
        prev.map((item) => (item.id === leadId ? updated : item))
      );
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        handleLogout();
      } else {
        setLeadsError(
          err instanceof Error ? err.message : 'Failed to update status.'
        );
      }
    } finally {
      setUpdatingLeadId(null);
    }
  };

  const handleEnablePush = async () => {
    if (!token) return;
    setPushBusy(true);
    setPushFeedback('');
    setPushFeedbackError(false);
    try {
      await enableMobilePushNotifications(token, adminPhoneInput);
      setPushState('subscribed');
      setPushFeedback(
        `Mobile notifications enabled and mapped to +91 ${adminPhoneInput.replace(/\D/g, '').slice(-10) || '9344896035'}!`
      );
      const report = await getPushDiagnostics(token);
      setPushDiagnostics(report);
    } catch (err) {
      console.error('Enable mobile notifications error:', err);
      const status = await getPushStatus();
      setPushState(status);
      setPushFeedbackError(true);
      const message =
        err instanceof Error
          ? err.message
          : 'Error: Unknown push error';
      setPushFeedback(message);
      const report = await getPushDiagnostics(token);
      setPushDiagnostics(report);
    } finally {
      setPushBusy(false);
    }
  };

  const handleSendTestPush = async () => {
    if (!token) return;
    setPushBusy(true);
    setPushFeedback('');
    setPushFeedbackError(false);
    try {
      const result = await apiClient.sendTestPush(token);
      setPushFeedback(
        result.sent > 0
          ? `Test notification dispatched to ${result.sent} device(s).`
          : 'No active push subscription found on the server. Click Enable Mobile Notifications first.'
      );
    } catch (err) {
      setPushFeedbackError(true);
      setPushFeedback(
        err instanceof Error ? err.message : 'Failed to send test alert.'
      );
    } finally {
      setPushBusy(false);
    }
  };

  const handleRefreshDiagnostics = async () => {
    if (!token) return;
    setShowDiagnostics(true);
    const report = await getPushDiagnostics(token);
    setPushDiagnostics(report);
  };

  // Password Login Gate
  if (!token) {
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
              Enter your admin password to review Tamil Nadu property-backed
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
                disabled={isLoggingIn}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#1D4ED8]/25 transition-all hover:bg-[#1E40AF] active:scale-[0.99] disabled:opacity-75"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="h-4.5 w-4.5 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4.5 w-4.5" />
                    <span>Unlock Admin Dashboard</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F8FF]">
      {/* Standalone Mobile-First Admin Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#DBEAFE] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <div>
              <span className="font-display block text-base font-bold text-[#0F1E3D] sm:text-lg">
                Chola Finance Capital
              </span>
              <span className="block text-[11px] font-bold tracking-wider text-[#1D4ED8] uppercase">
                Admin Lead Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadLeads(token)}
              disabled={isLoadingLeads}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DBEAFE] bg-[#F8FBFF] px-3 py-2 text-xs font-semibold text-[#1E40AF] hover:bg-[#EFF6FF] disabled:opacity-60"
              aria-label="Refresh inquiries"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoadingLeads ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF] sm:text-sm"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        {/* Mobile Push Notification Setup Card */}
        <section className="rounded-3xl border border-[#BFDBFE] bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#DBEAFE]">
                {pushState === 'subscribed' ? (
                  <BellRing className="h-5 w-5" />
                ) : (
                  <Bell className="h-5 w-5" />
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-base font-bold text-[#0F1E3D]">
                    Mobile Browser Push Notifications
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      pushState === 'subscribed'
                        ? 'bg-[#DBEAFE] text-[#1E40AF]'
                        : pushState === 'denied'
                          ? 'bg-[#FEF3C7] text-[#92400E]'
                          : 'bg-[#F1F5F9] text-[#475569]'
                    }`}
                  >
                    {pushState === 'subscribed'
                      ? 'Enabled'
                      : pushState === 'denied'
                        ? 'Permission Denied'
                        : pushState === 'unsupported'
                          ? 'Unsupported'
                          : 'Not Enabled'}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                  Receive direct push alerts in Chrome whenever a client submits
                  a new inquiry—mapped to admin mobile{' '}
                  <strong className="text-[#0F1E3D]">+91 {adminPhoneInput}</strong>{' '}
                  so tapping opens{' '}
                  <code className="rounded bg-[#EFF6FF] px-1 text-[#1D4ED8]">
                    /admin
                  </code>
                  .
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <label
                    htmlFor="admin-push-phone"
                    className="text-[11px] font-semibold text-[#475569]"
                  >
                    Admin Mobile Mapping:
                  </label>
                  <div className="inline-flex items-center overflow-hidden rounded-lg border border-[#DBEAFE] bg-[#F8FBFF]">
                    <span className="border-r border-[#DBEAFE] px-2 py-1 text-[11px] font-bold text-[#1D4ED8]">
                      +91
                    </span>
                    <input
                      id="admin-push-phone"
                      type="tel"
                      maxLength={10}
                      value={adminPhoneInput}
                      onChange={(e) =>
                        setAdminPhoneInput(
                          e.target.value.replace(/\D/g, '').slice(0, 10)
                        )
                      }
                      className="w-28 bg-transparent px-2 py-1 text-xs font-semibold text-[#0F1E3D] tabular-nums focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleEnablePush}
                disabled={pushBusy || pushState === 'unsupported'}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pushBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <BellRing className="h-4 w-4" />
                )}
                <span>
                  {pushState === 'subscribed'
                    ? 'Re-Sync Device Push'
                    : 'Enable Mobile Notifications'}
                </span>
              </button>

              {pushState === 'subscribed' && (
                <button
                  type="button"
                  onClick={handleSendTestPush}
                  disabled={pushBusy}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-2.5 text-xs font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE] disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Test Alert</span>
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  showDiagnostics
                    ? setShowDiagnostics(false)
                    : handleRefreshDiagnostics()
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DBEAFE] bg-[#F8FBFF] px-3 py-2.5 text-xs font-semibold text-[#1E40AF] hover:bg-[#EFF6FF]"
              >
                <span>{showDiagnostics ? 'Hide Check' : 'Verify VAPID Key'}</span>
              </button>
            </div>
          </div>

          {pushFeedback && (
            <p
              className={`mt-3 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                pushFeedbackError
                  ? 'border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
                  : 'bg-[#F4F8FF] text-[#1E40AF]'
              }`}
            >
              {pushFeedback}
            </p>
          )}

          {showDiagnostics && pushDiagnostics && (
            <div className="mt-3 rounded-2xl border border-[#DBEAFE] bg-[#F8FBFF] p-4 text-xs text-[#334155]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DBEAFE] pb-2">
                <strong className="text-[#0F1E3D]">
                  VAPID &amp; Push Runtime Check
                </strong>
                <button
                  type="button"
                  onClick={handleRefreshDiagnostics}
                  className="font-semibold text-[#1D4ED8] hover:underline"
                >
                  Re-check
                </button>
              </div>
              <dl className="mt-2.5 grid gap-2 sm:grid-cols-2">
                <div>
                  <dt className="text-[#64748B]">Build-time VITE_VAPID_PUBLIC_KEY</dt>
                  <dd className="font-semibold text-[#0F1E3D]">
                    {pushDiagnostics.buildTimeKeyPresent
                      ? `${pushDiagnostics.buildTimeKeyValid ? 'Valid' : 'Invalid'} (${pushDiagnostics.buildTimeKeyLength} chars: ${pushDiagnostics.buildTimeKeyPreview})`
                      : 'Not embedded at build time (falls back to /api/push/vapid-public-key)'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Backend Runtime VAPID Key</dt>
                  <dd className="font-semibold text-[#0F1E3D]">
                    {pushDiagnostics.runtimeKeyPresent
                      ? `${pushDiagnostics.runtimeKeyValid ? 'Valid' : 'Invalid'} (${pushDiagnostics.runtimeKeyLength} chars, source: ${pushDiagnostics.runtimeKeySource}, env: ${pushDiagnostics.vapidEnvConfigured ? 'yes' : 'no'})`
                      : 'Missing'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Key Match &amp; Permission</dt>
                  <dd className="font-semibold text-[#0F1E3D]">
                    Keys Match: {pushDiagnostics.keysMatch ? 'Yes' : 'Mismatch!'} •
                    Permission: {pushDiagnostics.notificationPermission}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Browser Subscription</dt>
                  <dd className="font-semibold text-[#0F1E3D]">
                    Supported: {pushDiagnostics.browserSupported ? 'Yes' : 'No'} •
                    Active Sub: {pushDiagnostics.hasActiveSubscription ? 'Yes' : 'No'}
                  </dd>
                </div>
              </dl>
              {pushDiagnostics.error && (
                <p className="mt-2 font-medium text-[#B91C1C]">
                  Diagnostic Error: {pushDiagnostics.error}
                </p>
              )}
            </div>
          )}

          {needsIosHomeScreenInstall() && (
            <p className="mt-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-2.5 text-xs leading-relaxed text-[#1E40AF]">
              <strong>iPhone / iPad (iOS 16.4+):</strong> Tap the Safari{' '}
              <strong>Share</strong> icon and choose{' '}
              <strong>Add to Home Screen</strong>, then open{' '}
              <strong>Chola Admin</strong> from your Home Screen to enable mobile
              push notifications.
            </p>
          )}
        </section>

        {/* Top Summary Pills */}
        <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-2xl border border-[#DBEAFE] bg-white p-4 shadow-xs sm:p-5">
            <div className="text-[11px] font-semibold text-[#64748B] sm:text-xs">
              Total Enquiries
            </div>
            <div className="font-display mt-1 text-2xl font-extrabold text-[#0F1E3D] tabular-nums sm:text-3xl">
              {metrics.totalCount}
            </div>
          </div>

          <div className="rounded-2xl border border-[#DBEAFE] bg-white p-4 shadow-xs sm:p-5">
            <div className="text-[11px] font-semibold text-[#64748B] sm:text-xs">
              New Enquiries
            </div>
            <div className="font-display mt-1 text-2xl font-extrabold text-[#1D4ED8] tabular-nums sm:text-3xl">
              {metrics.newCount}
            </div>
          </div>

          <div className="rounded-2xl border border-[#DBEAFE] bg-white p-4 shadow-xs sm:p-5">
            <div className="text-[11px] font-semibold text-[#64748B] sm:text-xs">
              Contacted
            </div>
            <div className="font-display mt-1 text-2xl font-extrabold text-[#1E40AF] tabular-nums sm:text-3xl">
              {metrics.contactedCount}
            </div>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border border-[#DBEAFE] bg-white p-4 shadow-xs lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by customer name, phone, business, or TN district..."
              aria-label="Search leads by customer name, phone, business, or district"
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

        {leadsError && (
          <div className="mt-4 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]">
            {leadsError}
          </div>
        )}

        {/* Leads List */}
        {isLoadingLeads && leads.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-[#DBEAFE] bg-white p-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#1D4ED8]" />
            <p className="mt-3 text-sm font-medium text-[#475569]">
              Loading Tamil Nadu loan inquiries...
            </p>
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-[#DBEAFE] bg-white p-12 text-center">
            <Search className="mx-auto h-10 w-10 text-[#93C5FD]" />
            <h3 className="font-display mt-3 text-lg font-bold text-[#0F1E3D]">
              No Matching Inquiries Found
            </h3>
            <p className="mt-1 text-sm text-[#64748B]">
              Try clearing your search filter or checking another status tab.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('All');
              }}
              className="mt-4 rounded-xl bg-[#EFF6FF] px-4 py-2 text-xs font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE]"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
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
                        lead.loan_amount,
                        lead.property_value
                      );
                      return (
                        <tr
                          key={lead.id}
                          className="transition-colors hover:bg-[#F8FBFF]"
                        >
                          <td className="px-5 py-4">
                            <div className="font-semibold text-[#0F1E3D]">
                              {lead.name}
                            </div>
                            <div className="mt-0.5 text-xs font-medium text-[#64748B]">
                              {lead.reference_code} •{' '}
                              {formatDateTime(lead.created_at)}
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <div className="font-display font-bold text-[#1D4ED8] tabular-nums">
                              {formatLakhsCurrency(lead.loan_amount)}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#475569] tabular-nums">
                              <span>
                                Prop:{' '}
                                <strong className="text-[#0F1E3D]">
                                  {formatLakhsCurrency(lead.property_value)}
                                </strong>
                              </span>
                              <span className="rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-bold text-[#1D4ED8]">
                                {ltv}% LTV
                              </span>
                              {lead.property_confirmed && (
                                <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#1E40AF]">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Property Confirmed
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <div className="max-w-[220px] truncate font-medium text-[#1E293B]">
                              {lead.business_type}
                            </div>
                            <div className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#475569]">
                              <MapPin className="h-3 w-3 text-[#1D4ED8]" />
                              <span>{lead.district}, TN</span>
                            </div>
                          </td>

                          <td className="px-5 py-4 text-xs tabular-nums">
                            <div className="flex flex-wrap items-center gap-2">
                              <a
                                href={`tel:+91${lead.contact_number}`}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#EFF6FF] px-2.5 py-1.5 font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE]"
                              >
                                <Phone className="h-3 w-3" />
                                <span>{formatPhoneDisplay(lead.contact_number)}</span>
                              </a>
                              <a
                                href={`https://wa.me/91${lead.whatsapp_number}`}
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
                              aria-label={`Update status for ${lead.name}`}
                              disabled={updatingLeadId === lead.id}
                              value={lead.status}
                              onChange={(e) =>
                                handleStatusChange(
                                  lead.id,
                                  e.target.value as LeadStatus
                                )
                              }
                              className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-bold focus:ring-2 focus:ring-[#1D4ED8] focus:outline-none disabled:opacity-60 ${getStatusBadgeClasses(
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

            {/* Mobile-First Lead Cards */}
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:hidden">
              {filteredLeads.map((lead) => {
                const ltv = calculateLtvPercent(
                  lead.loan_amount,
                  lead.property_value
                );
                return (
                  <article
                    key={lead.id}
                    className="rounded-2xl border border-[#DBEAFE] bg-white p-5 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-bold text-[#1D4ED8]">
                          {lead.reference_code} • {formatDateTime(lead.created_at)}
                        </span>
                        <h3 className="font-display mt-0.5 text-lg font-bold text-[#0F1E3D]">
                          {lead.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#64748B]">
                          {lead.business_type}
                        </p>
                      </div>
                      <select
                        aria-label={`Update status for ${lead.name}`}
                        disabled={updatingLeadId === lead.id}
                        value={lead.status}
                        onChange={(e) =>
                          handleStatusChange(
                            lead.id,
                            e.target.value as LeadStatus
                          )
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
                          {formatLakhsCurrency(lead.loan_amount)}
                        </div>
                      </div>
                      <div>
                        <span className="text-[#64748B]">
                          Property Value ({ltv}% LTV)
                        </span>
                        <div className="font-display mt-0.5 text-sm font-bold text-[#0F1E3D] tabular-nums">
                          {formatLakhsCurrency(lead.property_value)}
                        </div>
                      </div>
                      <div>
                        <span className="text-[#64748B]">District</span>
                        <div className="mt-0.5 font-semibold text-[#0F1E3D]">
                          {lead.district}, Tamil Nadu
                        </div>
                      </div>
                      <div>
                        <span className="text-[#64748B]">Property Confirmed</span>
                        <div className="mt-0.5 inline-flex items-center gap-1 font-semibold text-[#1E40AF]">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#1D4ED8]" />
                          <span>
                            {lead.property_confirmed ? 'Yes' : 'No'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <a
                        href={`tel:+91${lead.contact_number}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        <span>Call</span>
                      </a>
                      <a
                        href={`https://wa.me/91${lead.whatsapp_number}`}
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

      {/* Full Detail Slide-Over Drawer */}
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
                  {selectedLead.reference_code}
                </span>
                <h2
                  id="lead-detail-heading"
                  className="font-display mt-2 text-2xl font-extrabold text-[#0F1E3D]"
                >
                  {selectedLead.name}
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#64748B]">
                  <CalendarClock className="h-3.5 w-3.5" />
                  <span>Submitted {formatDateTime(selectedLead.created_at)}</span>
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

            <div className="mt-5 rounded-2xl border border-[#DBEAFE] bg-[#F4F8FF] p-4">
              <div className="text-xs font-bold tracking-wider text-[#1E40AF] uppercase">
                Inquiry Status
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((statusOption) => (
                  <button
                    key={statusOption}
                    type="button"
                    disabled={updatingLeadId === selectedLead.id}
                    onClick={() =>
                      handleStatusChange(selectedLead.id, statusOption)
                    }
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

            <div className="mt-5 grid grid-cols-2 gap-3.5">
              <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1E40AF]">
                  <Landmark className="h-3.5 w-3.5" />
                  <span>Loan Required</span>
                </div>
                <div className="font-display mt-1.5 text-xl font-extrabold text-[#1D4ED8] tabular-nums">
                  {formatLakhsCurrency(selectedLead.loan_amount)}
                </div>
              </div>

              <div className="rounded-2xl border border-[#DBEAFE] bg-white p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#475569]">
                  <Building2 className="h-3.5 w-3.5 text-[#1D4ED8]" />
                  <span>Est. Property Value</span>
                </div>
                <div className="font-display mt-1.5 text-xl font-extrabold text-[#0F1E3D] tabular-nums">
                  {formatLakhsCurrency(selectedLead.property_value)}
                </div>
                <div className="mt-0.5 text-xs font-bold text-[#1D4ED8] tabular-nums">
                  {calculateLtvPercent(
                    selectedLead.loan_amount,
                    selectedLead.property_value
                  )}
                  % LTV Ratio
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-[#BFDBFE] bg-[#F8FBFF] px-4 py-3 text-xs font-semibold text-[#0F1E3D]">
              <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#1D4ED8]" />
              <span>
                {selectedLead.property_confirmed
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
                    {selectedLead.business_type}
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
                      href={`tel:+91${selectedLead.contact_number}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#EFF6FF] px-3 py-1.5 text-xs font-bold text-[#1D4ED8] hover:bg-[#DBEAFE]"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      <span>Call {formatPhoneDisplay(selectedLead.contact_number)}</span>
                    </a>
                    <a
                      href={`https://wa.me/91${selectedLead.whatsapp_number}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#BFDBFE] bg-white px-3 py-1.5 text-xs font-bold text-[#1E40AF] hover:bg-[#F4F8FF]"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>
                        WhatsApp {formatPhoneDisplay(selectedLead.whatsapp_number)}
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
