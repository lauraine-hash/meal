// Thin wrapper around the browser Notification API. This is what actually
// puts an alert on the user's phone/desktop lock screen or notification
// tray - real push, not just an in-app badge - as long as they've granted
// permission and (on mobile) have the site added to their home screen /
// installed as a PWA, which is how "phone notifications" work for a web
// app without a native app store build.
//
// It intentionally never throws: notification support is inconsistent
// across browsers (e.g. iOS Safari outside of a PWA), so every call here
// degrades to a no-op rather than breaking the page.

export function isNotificationSupported() {
  return typeof window !== "undefined" && "Notification" in window;
}

export function getNotificationPermission() {
  if (!isNotificationSupported()) return "unsupported";
  return Notification.permission; // "default" | "granted" | "denied"
}

// Ask the user once. Browsers ignore repeated requests once the person has
// explicitly denied it, so this is safe to call on every app load - it
// only actually prompts the first time.
export function requestNotificationPermission() {
  if (!isNotificationSupported()) return Promise.resolve("unsupported");
  if (Notification.permission !== "default") return Promise.resolve(Notification.permission);

  return Notification.requestPermission().catch(() => "denied");
}

export function showBrowserNotification(title, { body, tag, onClick } = {}) {
  if (!isNotificationSupported() || Notification.permission !== "granted") return;

  try {
    const notification = new Notification(title, {
      body,
      tag, // same tag replaces an older, still-visible notification instead of stacking
      icon: "/assets/brand/favicon.png",
      badge: "/assets/brand/favicon.png",
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
      if (onClick) onClick();
    };
  } catch (error) {
    // Some browsers (mostly mobile) throw if a service worker is required
    // for notifications instead of the plain constructor - fail silently.
    console.warn("[browserNotify] Could not show notification:", error);
  }
}
