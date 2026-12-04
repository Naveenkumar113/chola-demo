/**
 * Formats an amount in INR Lakhs into a concise Indian currency representation.
 * Examples:
 *   50 -> "₹50 Lakhs"
 *   100 -> "₹1 Crore"
 *   250 -> "₹2.50 Crores"
 *   15000 -> "₹150 Crores"
 */
export function formatLakhsCurrency(lakhs: number): string {
  if (!Number.isFinite(lakhs) || lakhs <= 0) return '₹0';

  if (lakhs < 100) {
    const rounded = Number.isInteger(lakhs) ? lakhs.toString() : lakhs.toFixed(1).replace(/\.0$/, '');
    return `₹${rounded} ${Number(rounded) === 1 ? 'Lakh' : 'Lakhs'}`;
  }

  const crores = lakhs / 100;
  const formatted = Number.isInteger(crores)
    ? crores.toString()
    : crores.toFixed(2).replace(/\.?0+$/, '');
  return `₹${formatted} ${Number(formatted) === 1 ? 'Crore' : 'Crores'}`;
}

/**
 * Formats an integer phone number cleanly for display (+91 XXXXX XXXXX).
 */
export function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, '').slice(-10);
  if (digits.length !== 10) return phone;
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}

/**
 * Normalizes user input to a 10-digit Indian mobile number string.
 */
export function sanitizePhoneDigits(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length > 10) {
    return digits.slice(2, 12);
  }
  return digits.slice(0, 10);
}

/**
 * Validates a 10-digit Indian mobile number (starts with 6-9).
 */
export function isValidIndianMobile(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(sanitizePhoneDigits(phone));
}

/**
 * Formats an ISO timestamp into a crisp readable Indian date & time string.
 */
export function formatDateTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch {
    return isoString;
  }
}

/**
 * Computes Loan-to-Value percentage (capped cleanly for display).
 */
export function calculateLtvPercent(loanLakhs: number, propertyValueLakhs: number): number {
  if (!propertyValueLakhs || propertyValueLakhs <= 0) return 0;
  return Math.round((loanLakhs / propertyValueLakhs) * 1000) / 10;
}
