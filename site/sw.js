const APP_VERSION = "2026-12-31.10";
const AUDIO_LIMIT = 240;
const SHELL_CACHE = `english-practice-shell-${APP_VERSION}`;
const CONTENT_CACHE = `english-practice-content-${APP_VERSION}`;
const AUDIO_CACHE = `english-practice-audio-${APP_VERSION}`;

const SHELL = [
  "./",
  "./index.html",
  "./404.html",
  "./favicon.svg",
  "./css/app.css",
  "./js/app.js",
  "./js/check.js",
  "./js/daily.js",
  "./js/font.js",
  "./js/quiz.js",
  "./js/review.js",
  "./js/store.js",
  "./js/plan.js",
  "./js/recall.js",
  "./js/marks.js",
  "./js/meaning.js",
  "./js/speak.js",
  "./js/pictogram.js",
  "./js/pictogram-map.js",
  "./content/words.json",
  "./content/vocabulary.json",
  "./content/schedule.json",
  "./content/speaking.json",
  "./content/story.html",
  "./content/runway.html",
  "./content/eval-set.html",
  "./content/north-harbour.html",
  "./content/north-harbour.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) =>
      Promise.all(
        SHELL.map((url) =>
          fetch(url, { cache: "reload" }).then((response) => {
            if (!response.ok) throw new Error("Shell cache failed");
            return cache.put(url, response);
          }),
        ),
      ),
    ).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith("english-practice-") && !key.endsWith(APP_VERSION))
          .map((key) => caches.delete(key)),
      ),
    ).then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "clear-caches") {
    event.waitUntil(
      Promise.all([CONTENT_CACHE, AUDIO_CACHE].map((name) => caches.delete(name))),
    );
  }
});

async function trimAudioCache() {
  const cache = await caches.open(AUDIO_CACHE);
  const keys = await cache.keys();
  if (keys.length <= AUDIO_LIMIT) return;
  await Promise.all(keys.slice(0, keys.length - AUDIO_LIMIT).map((request) => cache.delete(request)));
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    await cache.put(request, response.clone());
    if (cacheName === AUDIO_CACHE) await trimAudioCache();
  }
  return response;
}

async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() => caches.match("./index.html")),
    );
    return;
  }

  if (url.pathname.includes("/audio/")) {
    event.respondWith(cacheFirst(request, AUDIO_CACHE));
    return;
  }

  if (url.pathname.includes("/content/")) {
    event.respondWith(networkFirst(request, CONTENT_CACHE));
    return;
  }

  event.respondWith(cacheFirst(request, SHELL_CACHE));
});
