const CACHE = "pesa-zangu-v5";   // BADILISHA nambari hii (v3, v4...) kila unapopakia toleo jipya
const FILES = ["./", "index.html", "style.css", "app.js", "manifest.json",
  "https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js"];

self.addEventListener("install", e => {
  // cache: "reload" = chukua faili jipya kutoka mtandaoni, siyo la kumbukumbu ya zamani
  e.waitUntil(caches.open(CACHE).then(c =>
    c.addAll(FILES.map(u => new Request(u, { cache: "reload" })))));
  // Hatuiti skipWaiting() hapa: tunasubiri mtumiaji abonyeze "Update App"
});

self.addEventListener("message", e => {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("pesa-zangu-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request, { cache: "no-cache" })
      .then(res => {
        if (res && (res.ok || res.type === "opaque")){
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});