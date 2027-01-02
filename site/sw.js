const APP_VERSION = "2027-01-02.29";
const AUDIO_LIMIT = 900;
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
  "./js/cache.js",
  "./js/plan.js",
  "./js/recall.js",
  "./js/marks.js",
  "./js/meaning.js",
  "./js/speak.js",
  "./js/bec.js",
  "./js/dictation.js",
  "./js/dictation-page.js",
  "./js/write.js",
  "./js/write-page.js",
  "./js/bec-vocab.js",
  "./js/bec-vocab-page.js",
  "./js/pictogram.js",
  "./js/pictogram-map.js",
  "./content/words.json",
  "./content/vocabulary.json",
  "./content/schedule.json",
  "./content/bec.json",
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

function parseByteRange(rangeHeader, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader || "");
  if (!match || size <= 0) return null;
  const hasStart = match[1] !== "";
  const hasEnd = match[2] !== "";
  if (!hasStart && !hasEnd) return null;
  let start;
  let end;
  if (!hasStart) {
    const suffix = Number(match[2]);
    if (!Number.isFinite(suffix) || suffix <= 0) return { unsatisfiable: true };
    start = Math.max(size - suffix, 0);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = hasEnd ? Number(match[2]) : size - 1;
    if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
    if (end >= size) end = size - 1;
  }
  if (start >= size || start > end) return { unsatisfiable: true };
  return { start, end };
}

async function cachedAudio(request) {
  const cache = await caches.open(AUDIO_CACHE);
  const key = new Request(request.url);
  const cached = await cache.match(key);
  if (cached) return cached;
  const response = await fetch(key);
  if (response.ok) {
    await cache.put(key, response.clone());
    await trimAudioCache();
  }
  return response;
}

async function audioResponse(request) {
  const response = await cachedAudio(request);
  const rangeHeader = request.headers.get("range");
  if (!rangeHeader || !response.ok) return response;
  const buffer = await response.clone().arrayBuffer();
  const size = buffer.byteLength;
  const range = parseByteRange(rangeHeader, size);
  if (!range) return response;
  if (range.unsatisfiable) {
    return new Response(null, {
      status: 416,
      headers: {
        "Content-Range": `bytes */${size}`,
        "Accept-Ranges": "bytes",
      },
    });
  }
  const slice = buffer.slice(range.start, range.end + 1);
  const headers = new Headers(response.headers);
  headers.set("Content-Type", response.headers.get("Content-Type") || "audio/mpeg");
  headers.set("Content-Range", `bytes ${range.start}-${range.end}/${size}`);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Content-Length", String(slice.byteLength));
  return new Response(slice, {
    status: 206,
    statusText: "Partial Content",
    headers,
  });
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
    event.respondWith(audioResponse(request));
    return;
  }

  if (url.pathname.includes("/content/")) {
    event.respondWith(networkFirst(request, CONTENT_CACHE));
    return;
  }

  event.respondWith(cacheFirst(request, SHELL_CACHE));
});
