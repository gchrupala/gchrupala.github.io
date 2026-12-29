/** Keeps one complete version for offline use, so files of two versions never mix. web/build.sh fills in the version. */

const CACHE = "fajrant-cec2a522a894";
const FILES = ["./", "style.css", "app.js", "chart.js", "estimate.js", "defaults.js", "help.js", "model.js", "sync.js", "worker.js", "engine.wasm",
               "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png"];

addEventListener("install", (e) => {
  const add = async () => (await caches.open(CACHE)).addAll(FILES.map((f) => new Request(f, { cache: "reload" })));
  e.waitUntil(add().then(() => skipWaiting()));
});

addEventListener("activate", (e) => {
  const clean = async () => {
    // Only this app's: the rest of the site has the same storage.
    for (const name of await caches.keys()) if (name.startsWith("fajrant-") && name !== CACHE) await caches.delete(name);
    await clients.claim();
  };
  e.waitUntil(clean());
});

addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(registration.scope)) return;
  const answer = async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(e.request, { ignoreSearch: true })) ?? fetch(e.request);
  };
  e.respondWith(answer());
});
