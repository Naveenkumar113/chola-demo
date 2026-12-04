/**
 * Production-ready Local Web Notification Helper
 * ---------------------------------------------------------------------------
 * Architecture note (Local vs. Cross-Device Admin Push):
 *
 * 1. Frontend Input & Local Web Notification (this file):
 *    - Validates non-empty input text, checks `'Notification' in window`,
 *      handles `'denied'` / blocked permissions gracefully, and shows a local
 *      browser notification ONLY on the visitor's current device.
 *    - Uses `ServiceWorkerRegistration.showNotification(...)` when a Service
 *      Worker is active (required on Android Chrome) and falls back cleanly to
 *      `new Notification(title, options)` on desktop browsers without an active SW.
 *
 * 2. Service Worker (`public/sw.js`):
 *    - Runs independently of open tabs. Listens for `'push'` events sent from
 *      the backend via the Web Push Protocol (VAPID) and `'notificationclick'`
 *      to open/focus `/admin`.
 *
 * 3. Backend Push Endpoint (`backend/app/main.py` & `notifications.py`):
 *    - `POST /api/push/subscribe` binds the Admin's Chrome subscription to the
 *      admin mobile number (`919344896035` / `9344896035`).
 *    - `POST /api/inquiries` saves the visitor's inquiry and dispatches the
 *      cross-device Web Push to the admin's subscribed Chrome browser (plus
 *      WhatsApp alert), with safe fallbacks if the admin hasn't subscribed yet.
 */

export interface LocalNotificationResult {
  status: 'shown' | 'denied' | 'dismissed' | 'unsupported' | 'invalid_input' | 'error';
  message: string;
}

export async function showLocalBrowserNotification(
  title: string,
  bodyInput: string
): Promise<LocalNotificationResult> {
  const cleanTitle = title.trim();
  const cleanBody = bodyInput.trim();

  // 1. Validate non-empty input before requesting permission or constructing notification
  if (!cleanTitle || !cleanBody) {
    return {
      status: 'invalid_input',
      message: 'Please enter your inquiry details before triggering a notification.',
    };
  }

  // 2. Check browser support
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      status: 'unsupported',
      message:
        'Browser notifications are not supported on this device, though your inquiry was saved safely.',
    };
  }

  // 3. Detect previously blocked permission immediately
  if (Notification.permission === 'denied') {
    return {
      status: 'denied',
      message:
        'Browser notifications are blocked in your browser settings. Click the lock icon near the URL bar to allow notifications.',
    };
  }

  // 4. Request permission cleanly if still in 'default' state
  let permission: NotificationPermission = Notification.permission;
  if (permission === 'default') {
    try {
      permission = await Notification.requestPermission();
    } catch {
      return {
        status: 'error',
        message: 'Could not request notification permission from this browser.',
      };
    }
  }

  if (permission === 'denied') {
    return {
      status: 'denied',
      message:
        'Notification permission was denied. You can re-enable it anytime from your browser site settings.',
    };
  }

  if (permission !== 'granted') {
    return {
      status: 'dismissed',
      message: 'Notification prompt was dismissed before granting permission.',
    };
  }

  // 5. Display notification safely (prefer ServiceWorkerRegistration.showNotification on mobile Chrome)
  const options: NotificationOptions = {
    body: cleanBody,
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: 'chola-inquiry-confirmation',
  };

  try {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration('/');
      if (registration && registration.active) {
        await registration.showNotification(cleanTitle, options);
        return {
          status: 'shown',
          message: 'Confirmation notification displayed in your browser.',
        };
      }
    }

    new Notification(cleanTitle, options);
    return {
      status: 'shown',
      message: 'Confirmation notification displayed in your browser.',
    };
  } catch (err) {
    console.warn('Local notification fallback warning:', err);
    return {
      status: 'error',
      message:
        'Your inquiry was saved, but this browser restricted displaying a local popup notification.',
    };
  }
}
