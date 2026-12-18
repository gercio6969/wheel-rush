// trzyma pliki gry w cache, zeby dzialala tez offline
const FILES = ["./", "index.html", "game.js", "config.js", "manifest.webmanifest", "icon.png",
  "img/player.png", "img/cone.png", "img/car-blue.png", "img/car-yellow.png", "img/car-green.png", "img/car-purple.png"];

self.addEventListener("install", e => e.waitUntil(caches.open("wheel-rush").then(c => c.addAll(FILES))));

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
