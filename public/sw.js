// Bump cache for every release. Never intercept API requests or store login HTML.
const version = "upd-shell-1.2.0",
  files = [
    "offline.html",
    "pt.html",
    "style.css",
    "icons.js",
    "training.js",
    "gear.js",
    "main.js",
    "brand/shield.webp",
    "brand/hills.svg",
    "brand/oswald-regular.ttf",
    "brand/oswald-bold.ttf",
    "exercise-data-1.js",
    "exercise-data-2.js",
    "exercise-data-3.js",
    "exercise-data-4.js",
    "exercise-data-5.js",
    "exercise-data-6.js",
    "exercise-data-7.js",
    "exercise-data-8.js",
    "icon192.png",
    "icon512.png",
    "app.webmanifest",
  ];
const url = (f) => new URL(f, self.registration.scope).href;
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      await Promise.all(
        files.map(async (f) => {
          const r = await fetch(url(f), { cache: "reload" });
          if (
            !r.ok ||
            (r.redirected && r.url !== url(f.replace(/\.html$/, ""))) ||
            (f.endsWith(".js") &&
              !r.headers.get("Content-Type")?.includes("javascript"))
          )
            throw Error("Shell unavailable");
          if (f.endsWith(".html")) {
            const html = await r.text();
            if (!html.includes("UPD Wellness Log"))
              throw Error("Expected app shell");
            await cache.put(
              url(f),
              new Response(html, {
                headers: { "Content-Type": "text/html;charset=utf-8" },
              }),
            );
          } else await cache.put(url(f), r);
        }),
      );
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith("upd-shell-") && k !== version) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("message", (e) => {
  if (e.data === "activate") self.skipWaiting();
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const href = e.request.url.split("?")[0];
  const f = href === url("pt") ? "pt.html" : files.find((x) => url(x) === href);
  const home =
    e.request.mode === "navigate" &&
    [url(""), url("index.html")].includes(href);
  if (home || f)
    e.respondWith(
      caches
        .open(version)
        .then((c) => c.match(url(home ? "offline.html" : f)))
        .then((r) => r || fetch(e.request)),
    );
});
