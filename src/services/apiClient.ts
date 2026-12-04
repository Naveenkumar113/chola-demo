import type {
  InquirySubmissionReceipt,
  LeadStatus,
  LoanLead,
  LoanLeadInput,
} from '../types/lead';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const detail =
      data && typeof data === 'object' && 'detail' in data
        ? String((data as { detail: unknown }).detail)
        : `Request failed with status ${response.status}`;
    throw new ApiError(detail, response.status);
  }

  return data as T;
}

export const apiClient = {
  submitInquiry(input: LoanLeadInput): Promise<InquirySubmissionReceipt> {
    return requestJson<InquirySubmissionReceipt>('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  adminLogin(password: string): Promise<{
    access_token: string;
    token_type: string;
    expires_in: number;
  }> {
    return requestJson('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
  },

  fetchAdminInquiries(token: string): Promise<LoanLead[]> {
    return requestJson<LoanLead[]>('/api/admin/inquiries', {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  updateInquiryStatus(
    token: string,
    inquiryId: string,
    status: LeadStatus
  ): Promise<LoanLead> {
    return requestJson<LoanLead>(`/api/admin/inquiries/${inquiryId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    });
  },

  fetchPushHealth(): Promise<{
    vapid_env_configured: boolean;
    source: string;
    public_key_valid: boolean;
    public_key_length: number;
    public_key_prefix: string;
    admin_url: string;
  }> {
    return requestJson('/api/push/health', { method: 'GET' });
  },

  fetchVapidPublicKey(
    token: string
  ): Promise<{ public_key: string; source?: string }> {
    return requestJson('/api/push/vapid-public-key', {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  subscribeAdminPush(
    token: string,
    subscription: {
      endpoint: string;
      keys: { p256dh: string; auth: string };
      user_agent?: string;
      admin_phone?: string;
    }
  ): Promise<{ status: string; admin_phone?: string }> {
    return requestJson('/api/push/subscribe', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(subscription),
    });
  },

  sendTestPush(
    token: string
  ): Promise<{ sent: number; failed: number; total: number }> {
    return requestJson('/api/push/test', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
  },
};
