import { apiClient } from '../services/apiClient';

export type PushSupportState =
  | 'unsupported'
  | 'default'
  | 'granted'
  | 'denied'
  | 'subscribed';

export interface PushDiagnosticsReport {
  buildTimeKeyPresent: boolean;
  buildTimeKeyValid: boolean;
  buildTimeKeyLength: number;
  buildTimeKeyPreview: string;
  runtimeKeyPresent: boolean;
  runtimeKeyValid: boolean;
  runtimeKeyLength: number;
  runtimeKeyPreview: string;
  runtimeKeySource: string;
  vapidEnvConfigured: boolean;
  keysMatch: boolean;
  browserSupported: boolean;
  notificationPermission: string;
  hasActiveSubscription: boolean;
  error?: string;
}

function sanitizeVapidKey(rawKey: string | undefined | null): string {
  if (!rawKey) return '';
  return rawKey.trim().replace(/^['"]+|['"]+$/g, '');
}

export function urlBase64ToUint8Array(
  base64String: string
): Uint8Array<ArrayBuffer> {
  const cleaned = sanitizeVapidKey(base64String);
  if (!cleaned) {
    throw new Error('Missing VAPID public key configuration');
  }
  const padding = '='.repeat((4 - (cleaned.length % 4)) % 4);
  const base64 = (cleaned + padding).replace(/-/g, '+').replace(/_/g, '/');
  let rawData: string;
  try {
    rawData = window.atob(base64);
  } catch (err) {
    throw new Error(
      `Invalid VAPID public key base64 encoding (${
        err instanceof Error ? err.message : 'decode failed'
      })`
    );
  }
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function parseAndValidateVapidKey(rawKey: string): Uint8Array<ArrayBuffer> {
  const cleaned = sanitizeVapidKey(rawKey);
  if (!cleaned) {
    throw new Error('Missing VAPID public key configuration');
  }
  const applicationServerKey = urlBase64ToUint8Array(cleaned);
  if (applicationServerKey.length !== 65 || applicationServerKey[0] !== 0x04) {
    throw new Error(
      `Invalid VAPID public key format (decoded ${applicationServerKey.length} bytes; expected 65-byte uncompressed P-256 key starting with 0x04)`
    );
  }
  return applicationServerKey;
}

function previewKey(key: string): string {
  const cleaned = sanitizeVapidKey(key);
  if (!cleaned) return 'Not set';
  if (cleaned.length <= 18) return cleaned;
  return `${cleaned.slice(0, 10)}...${cleaned.slice(-6)}`;
}

export function isPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export function needsIosHomeScreenInstall(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((window.navigator as { standalone?: boolean }).standalone);
  return isIos && !isStandalone && !isPushSupported();
}

async function getActiveRegistration(): Promise<
  ServiceWorkerRegistration | undefined
> {
  if (!('serviceWorker' in navigator)) return undefined;
  const byScope = await navigator.serviceWorker.getRegistration('/');
  if (byScope) return byScope;
  const all = await navigator.serviceWorker.getRegistrations();
  return all.find((reg) => reg.active?.scriptURL.includes('/sw.js')) || all[0];
}

export async function getPushStatus(): Promise<PushSupportState> {
  if (!isPushSupported()) return 'unsupported';
  if (Notification.permission === 'denied') return 'denied';

  try {
    const registration = await getActiveRegistration();
    if (registration) {
      const existing = await registration.pushManager.getSubscription();
      if (existing && Notification.permission === 'granted') {
        return 'subscribed';
      }
    }
  } catch {
    // Fall back to permission state
  }

  return Notification.permission === 'granted' ? 'granted' : 'default';
}

export async function getPushDiagnostics(
  token: string
): Promise<PushDiagnosticsReport> {
  const buildKey = sanitizeVapidKey(import.meta.env.VITE_VAPID_PUBLIC_KEY);
  let buildValid = false;
  if (buildKey) {
    try {
      parseAndValidateVapidKey(buildKey);
      buildValid = true;
    } catch {
      buildValid = false;
    }
  }

  let runtimeKey = '';
  let runtimeSource = 'unknown';
  let vapidEnvConfigured = false;
  let diagError: string | undefined;

  try {
    const [keyResp, healthResp] = await Promise.all([
      apiClient.fetchVapidPublicKey(token),
      apiClient.fetchPushHealth(),
    ]);
    runtimeKey = sanitizeVapidKey(keyResp.public_key);
    runtimeSource = keyResp.source || healthResp.source || 'unknown';
    vapidEnvConfigured = healthResp.vapid_env_configured;
  } catch (err) {
    diagError =
      err instanceof Error ? `${err.name}: ${err.message}` : String(err);
  }

  let runtimeValid = false;
  if (runtimeKey) {
    try {
      parseAndValidateVapidKey(runtimeKey);
      runtimeValid = true;
    } catch {
      runtimeValid = false;
    }
  }

  let hasActiveSubscription = false;
  if (isPushSupported()) {
    try {
      const reg = await getActiveRegistration();
      const sub = reg ? await reg.pushManager.getSubscription() : null;
      hasActiveSubscription = Boolean(sub);
    } catch {
      hasActiveSubscription = false;
    }
  }

  return {
    buildTimeKeyPresent: Boolean(buildKey),
    buildTimeKeyValid: buildValid,
    buildTimeKeyLength: buildKey.length,
    buildTimeKeyPreview: previewKey(buildKey),
    runtimeKeyPresent: Boolean(runtimeKey),
    runtimeKeyValid: runtimeValid,
    runtimeKeyLength: runtimeKey.length,
    runtimeKeyPreview: previewKey(runtimeKey),
    runtimeKeySource: runtimeSource,
    vapidEnvConfigured,
    keysMatch: !buildKey || !runtimeKey || buildKey === runtimeKey,
    browserSupported: isPushSupported(),
    notificationPermission:
      typeof Notification !== 'undefined' ? Notification.permission : 'unsupported',
    hasActiveSubscription,
    error: diagError,
  };
}

export async function enableMobilePushNotifications(
  token: string,
  adminPhone = '919344896035'
): Promise<void> {
  if (!isPushSupported()) {
    throw new Error(
      'This browser does not support Web Push notifications. On iOS 16.4+, add the site to your Home Screen first.'
    );
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error(
      'Notification permission was denied. Please allow notifications in your browser settings.'
    );
  }

  await navigator.serviceWorker.register('/sw.js', {
    scope: '/',
  });
  const readyRegistration = await navigator.serviceWorker.ready;

  let subscription = await readyRegistration.pushManager.getSubscription();
  if (!subscription) {
    let vapidPublicKey = sanitizeVapidKey(import.meta.env.VITE_VAPID_PUBLIC_KEY);
    if (!vapidPublicKey) {
      const keyResp = await apiClient.fetchVapidPublicKey(token);
      vapidPublicKey = sanitizeVapidKey(keyResp.public_key);
    }

    if (!vapidPublicKey) {
      throw new Error('Missing VAPID public key configuration');
    }

    const applicationServerKey = parseAndValidateVapidKey(vapidPublicKey);

    try {
      subscription = await readyRegistration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
      });
    } catch (err) {
      console.error('pushManager.subscribe failed:', err);
      const errName =
        err instanceof Error && err.name ? err.name : 'Error';
      const errMsg =
        err instanceof Error && err.message
          ? err.message
          : 'Unknown push error';
      const detail = `${errName}: ${errMsg}`;
      const hint = errMsg.toLowerCase().includes('push service error')
        ? ' — Browser could not reach the push service (FCM/WNS). Try outside Incognito/InPrivate, check VPN/firewall, on Brave enable "Use Google services for push messaging", or test on Chrome Android.'
        : '';
      throw new Error(`${detail}${hint}`);
    }
  }

  const json = subscription.toJSON();
  if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
    throw new Error('Browser returned an incomplete push subscription.');
  }

  await apiClient.subscribeAdminPush(token, {
    endpoint: json.endpoint,
    keys: {
      p256dh: json.keys.p256dh,
      auth: json.keys.auth,
    },
    user_agent: navigator.userAgent,
    admin_phone: adminPhone,
  });
}
