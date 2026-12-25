// Alenn CRM: keeps a copy of the CRM PAGE on this device so that it opens at once. 25 Dec 2026.
// Only the public page staff.html is kept. No data, no password, nothing from Google Sheets passes through here.
"use strict";
var CACHE = "alenn-crm-page-v1";
var PAGE = new URL("staff.html", self.location.href).href;

function verOf(text) { var m = /window\.__crmVer = "([0-9a-f]+)";<\/script>\s*<\/body>\s*<\/html>\s*$/.exec(text.slice(-300)); return m ? m[1] : ""; }

// Fetches the page from the internet. Saves it only when the WHOLE page has arrived.
var running = null;
function refresh(mode) {
  if (running) return running;
  running = fetch(PAGE, { cache: mode || "no-cache" }).then(function (res) {
    if (!res.ok || res.redirected) return "";
    return res.clone().text().then(function (text) {
      var ver = verOf(text);
      return caches.open(CACHE).then(function (c) {
        if (ver) return c.put(PAGE, res).then(function () { return ver; });
        // a complete page without our last line (for example an older file put back): drop the copy, so the internet page is used
        if (/<\/html>\s*$/.test(text)) return c.delete(PAGE).then(function () { return ""; });
        return ""; // half a page: keep the good copy
      });
    });
  }).catch(function () { return ""; }).then(function (v) { running = null; return v; });
  return running;
}

self.addEventListener("install", function (e) { self.skipWaiting(); e.waitUntil(refresh("default")); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.mode !== "navigate" || req.method !== "GET" || req.url.split(/[?#]/)[0] !== PAGE) return; // everything else goes to the internet as before
  var saved = caches.open(CACHE).then(function (c) { return c.match(PAGE); });
  e.respondWith(saved.then(function (hit) { return hit || fetch(req); }));
  e.waitUntil(saved.then(function () { return refresh(); }));
});

// The open page asks: is there a newer version?
self.addEventListener("message", function (e) {
  if (!e.data || e.data.type !== "crm-check" || !e.source) return;
  e.waitUntil(refresh().then(function (ver) { if (ver) e.source.postMessage({ type: "crm-latest", ver: ver }); }));
});
