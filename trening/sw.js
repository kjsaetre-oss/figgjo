// BT-coach – bare varsel fra Kjetil (pt_push.py). Ingen mellomlagring av sider.

// ── Varsel fra Kjetil (pt_push.py / push-kunder.sql) ──
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) {}
  const title = d.title || "Ny melding";
  const opts = { body: d.body || "Kjetil har sendt deg en melding", icon: "ikon-192.png", badge: "ikon-192.png", tag: d.tag || "kjetil-melding", renotify: true, data: { url: d.url || "./?chat=1" } };
  const badge = caches.open("tl-badge").then(c => c.match("antall").then(r => r ? r.text() : "0").then(t => {
    const n = (parseInt(t, 10) || 0) + 1;
    return c.put("antall", new Response(String(n))).then(() => { if (self.navigator && navigator.setAppBadge) return navigator.setAppBadge(n).catch(() => {}); });
  })).catch(() => {});
  const tell = self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => cs.forEach(c => c.postMessage({ type: "tl-push" })));
  e.waitUntil(Promise.all([self.registration.showNotification(title, opts), badge, tell]));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "./?chat=1";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if ("focus" in c) { c.postMessage({ type: "tl-open-chat", url }); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
