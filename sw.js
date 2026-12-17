// SERVICE WORKER
// Keeps a copy of the app on the phone, so the form opens without internet.
// It does not keep reports. Those are saved by js/store.js.

const CACHE = "fisher-rangers-v2";      // change the number if FILES changes
const FILES = [
  "./", "index.html", "report.html", "reports.html", "privacy.html", "icon.svg",
  "css/style.css", "css/reports.css",
  "js/app.js", "js/store.js", "js/species.js", "js/provinces.js",
  "js/report.js", "js/reports.js", "js/charts.js",
  "vendor/chart.js", "vendor/xlsx.js",
  "vendor/leaflet/leaflet.js", "vendor/leaflet/leaflet.css",
  "vendor/leaflet/images/marker-icon.png", "vendor/leaflet/images/marker-icon-2x.png",
  "vendor/leaflet/images/marker-shadow.png"
];

// First visit: save the files
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES.map(file => new Request(file, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

// New version: remove the old copies
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(names => Promise.all(names.filter(n => n.startsWith("fisher-rangers-") && n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Try the internet first so people get the newest version.
// If there is no answer in 4 seconds, use the saved copy.
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  const root = new URL("./", self.location).href;
  // Only handle this app's own saved files, never map pictures
  if (event.request.method !== "GET" || !url.href.startsWith(root)) return;
  const name = url.href.slice(root.length).split(/[?#]/)[0];
  if (!FILES.includes(name || "./")) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(name || "./");
    const online = fetch(event.request).then(async answer => {
      if (answer.ok) await cache.put(name || "./", answer.clone());
      return answer;
    });
    if (!saved) return online;
    const tooSlow = new Promise(done => setTimeout(() => done(saved), 4000));
    event.waitUntil(online.catch(() => {}));
    return Promise.race([online.catch(() => saved), tooSlow]);
  })());
});
