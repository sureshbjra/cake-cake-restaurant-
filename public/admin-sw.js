/* Cake & Cake dashboard: shows new-order notifications, even when the dashboard tab is in the
   background or closed (while Chrome is running). No caching, no fetch handling. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let d = {};
  try {
    d = event.data ? event.data.json() : {};
  } catch (_) {
    d = {};
  }
  const title = d.title || "New order · Cake & Cake";
  const tag = d.id ? "order-" + d.id : "cc-" + Date.now();
  event.waitUntil(
    (async () => {
      const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      // Open dashboard tabs play the sound and refresh the list straight away.
      wins.forEach((c) => c.postMessage({ type: "cc-push", payload: d }));
      await self.registration.showNotification(title, {
        body: d.body || "Open the dashboard to see it.",
        tag,
        renotify: true,
        requireInteraction: d.type === "new-order",
        silent: false,
        icon: "/admin-icon-192.png",
        badge: "/admin-badge-96.png",
        vibrate: [300, 120, 300, 120, 500],
        data: { url: d.url || "/admin" },
      });
    })()
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/admin";
  event.waitUntil(
    (async () => {
      const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const c of wins) {
        if (new URL(c.url).pathname.startsWith("/admin") && "focus" in c) return c.focus();
      }
      return self.clients.openWindow(url);
    })()
  );
});
