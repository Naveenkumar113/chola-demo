import { apiClient } from '../services/apiClient';

export type PushSupportState =
  | 'unsupported'
  | 'default'
  | 'granted'
  | 'denied'
  | 'subscribed';

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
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

export async function getPushStatus(): Promise<PushSupportState> {
  if (!isPushSupported()) return 'unsupported';
  if (Notification.permission === 'denied') return 'denied';

  try {
    const registration = await navigator.serviceWorker.getRegistration('/sw.js');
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

export async function enableMobilePushNotifications(
  token: string
): Promise<void> {
  if (!isPushSupported()) {
    throw new Error(
      'This browser does not support Web Push notifications. On iOS, add the site to your Home Screen first.'
    );
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error(
      'Notification permission was not granted. Please allow notifications in your browser settings.'
    );
  }

  const registration = await navigator.serviceWorker.register('/sw.js', {
    scope: '/',
  });
  await navigator.serviceWorker.ready;

  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    let vapidPublicKey = (import.meta.env.VITE_VAPID_PUBLIC_KEY || '').trim();
    if (!vapidPublicKey) {
      const keyResp = await apiClient.fetchVapidPublicKey(token);
      vapidPublicKey = keyResp.public_key;
    }
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
    });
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
  });
}
