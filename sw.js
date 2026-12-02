// 푸드레그랩 PDF 아이패드판 0.11.18 — 인터넷이 되면 늘 새 판을 먼저 받고(네트워크 우선), 안 되면 받아 둔 판으로 연다
const C = "frl-pdf-ipad";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const req = e.request; if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const key = req.mode === "navigate" ? new URL("./", self.registration.scope).href : req.url;
  e.respondWith((async () => {
    const c = await caches.open(C);
    try {
      const r = await fetch(req, { cache: "no-cache" });
      if (r && r.ok) { c.put(key, r.clone()); if (req.mode === "navigate") c.put(new URL("index.html", self.registration.scope).href, r.clone()); }
      return r;
    } catch (err) {
      return (await c.match(key, { ignoreSearch: true })) || (await c.match(new URL("index.html", self.registration.scope).href)) || Response.error();
    }
  })());
});
