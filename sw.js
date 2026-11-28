const CACHE = "umrah-companion-v3";
async function cacheShell() {
  const c = await caches.open(CACHE);
  const shell = await fetch("/", { cache: "reload" });
  if (!shell.ok) throw new Error("Cannot cache application shell");
  const html = await shell.clone().text();
  await c.put("/", shell);
  const assets = new Set([
    "/icon-192.png",
    "/icon-512.png",
    "/images/madinah-panorama.jpg",
    "/images/geometry.svg",
    "/quran/chapters.json",
    "/quran/1.json",
  ]);
  for (const m of html.matchAll(/(?:src|href)="([^"<>]+)"/g)) {
    const path = m[1].replaceAll("&amp;", "&");
    if (path.startsWith("/_next/static/")) assets.add(path);
  }
  await Promise.all(
    [...assets].map(async (path) => {
      const res = await fetch(path);
      if (!res.ok) return;
      await c.put(path, res.clone());
      if (path.includes(".css")) {
        const css = await res.text();
        await Promise.all(
          [...css.matchAll(/url\(["']?([^)'"\s]+\.woff2)["']?\)/g)].map(
            async (m) => {
              const url = new URL(m[1], new URL(path, self.location.origin));
              if (url.origin === self.location.origin) await c.add(url.href);
            },
          ),
        );
      }
    }),
  );
}
self.addEventListener("install", (e) => {
  e.waitUntil(cacheShell().then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("umrah-companion-") && k !== CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (
    e.request.method !== "GET" ||
    u.origin !== self.location.origin ||
    u.pathname.startsWith("/api/") ||
    u.pathname.startsWith("/auth/")
  )
    return;
  if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request)
        .then((r) => {
          if (r.ok && u.pathname === "/") {
            const copy = r.clone();
            e.waitUntil(caches.open(CACHE).then((c) => c.put("/", copy)));
          }
          return r;
        })
        .catch(async () => (await caches.match("/")) || Response.error()),
    );
    return;
  }
  if (
    u.pathname.startsWith("/_next/static/") ||
    u.pathname.startsWith("/quran/") ||
    u.pathname.startsWith("/images/") ||
    u.pathname.endsWith(".woff2")
  )
    e.respondWith(
      caches.match(e.request).then(
        (cached) =>
          cached ||
          fetch(e.request).then((r) => {
            if (r.ok) {
              const copy = r.clone();
              e.waitUntil(
                caches.open(CACHE).then((c) => c.put(e.request, copy)),
              );
            }
            return r;
          }),
      ),
    );
});
