const CACHE_NAME = "sicherli-pwa-v14";
const APP_SHELL = [
  "index.html",
  "coverage.html",
  "policies.html",
  "claims.html",
  "library.html",
  "ask.html",
  "login.html",
  "onboarding.html",
  "notifications.html",
  "manifest.json",
  "pages.css",
  "app-shell.css",
  "policy-cards.css",
  "policy-cards.js",
  "demo-flow.css",
  "demo-flow.js",
  "app-extras.css",
  "app-extras.js",
  "policies-ux.css",
  "policies-ux.js",
  "growth.css",
  "growth.js",
  "fresh.js",
  "auth.js",
  "terms.js",
  "coverage.js",
  "library.js",
  "icons.js",
  "onboarding.js",
  "pwa.js",
  "app.js",
  "terms.json",
  "icons/icon-192.svg",
  "icons/icon-512.svg",
  "icons/apple-touch-icon.svg",
  "vendor/pdf.min.js",
  "vendor/pdf.worker.min.js",
  "vendor/tesseract.min.js",
  "vendor/tesseract/worker.min.js"
];
const REMOTE_ASSETS = [
  ["https://unpkg.com/lucide@0.468.0/dist/umd/lucide.min.js", "vendor/lucide-0.468.0.min.js"],
  ["https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfMZg.ttf", "fonts/inter-400.ttf"],
  ["https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuI6fMZg.ttf", "fonts/inter-500.ttf"],
  ["https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuGKYMZg.ttf", "fonts/inter-600.ttf"],
  ["https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYMZg.ttf", "fonts/inter-700.ttf"],
  ["https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuDyYMZg.ttf", "fonts/inter-800.ttf"]
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    for (const path of APP_SHELL) {
      const request = new URL(path, self.registration.scope);
      const response = await fetch(request, { cache: "reload" });
      if (!response.ok) throw new Error(`Could not cache app asset ${path}: HTTP ${response.status}`);
      await cache.put(request, response);
    }

    for (const [source, destination] of REMOTE_ASSETS) {
      try {
        const response = await fetch(source, { mode: "cors" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        await cache.put(new URL(destination, self.registration.scope), response);
      } catch (error) {
        console.warn(`Could not cache optional offline dependency ${source}:`, error);
      }
    }

    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith("sicherli-pwa-") && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request, { ignoreSearch: true });

    if (request.mode !== "navigate" && cached) return cached;

    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch (error) {
      if (cached) return cached;
      if (request.mode === "navigate") {
        const home = await cache.match(new URL("index.html", self.registration.scope));
        if (home) return home;
      }
      throw error;
    }
  })());
});
