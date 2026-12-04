/**
 * Admin Portal & WhatsApp Notification Configuration.
 * Update ADMIN_PASSWORD or ADMIN_WHATSAPP_NUMBER here for deployment.
 */
export const ADMIN_CONFIG = {
  /** Default demo admin password for /admin login gate */
  password: 'chola@2026',
  /** Admin WhatsApp number in international format without '+' */
  whatsappNumber: '919344896035',
  /** Session storage key to keep admin signed in during active tab session */
  sessionKey: 'chola_admin_authenticated_v1',
} as const;

/**
 * Generates the direct WhatsApp alert URL pointing the admin to /admin
 * without exposing sensitive borrower details in the WhatsApp preview.
 */
export function buildAdminWhatsAppAlertUrl(origin?: string): string {
  const baseUrl =
    origin || (typeof window !== 'undefined' ? window.location.origin : '');
  const adminUrl = `${baseUrl.replace(/\/$/, '')}/admin`;
  const message = `New Loan Inquiry received on Chola Finance Capital. Please check the details in your Admin Panel: ${adminUrl}`;
  return `https://wa.me/${ADMIN_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    message
  )}`;
}
