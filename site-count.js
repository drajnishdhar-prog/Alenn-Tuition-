/* Alenn Tuition Bureau: counts page visits with Google Analytics (container GTM-5DCZJGND). 30 Dec 2026.
   Not on staff.html. Nobody's name or phone number may go to Google:
   1) a page opened with a private link (phone, lead ID, form or payment link) is not counted at all;
   2) if the address changes to a private one later, only the page name is kept;
   3) from a tapped link only the site is kept, never the message text or a phone number. */
(function () {
  "use strict";
  var w = window, loc = w.location;
  if (!/(^|\.)mytuitiontutor\.com$/i.test(loc.hostname) || /staff/i.test(loc.pathname) || w.__alennCount) return; w.__alennCount = 1;
  var secret = /[?&#\/](phone|mobile|lead_?id|tutor_?id|id|form|ppo|paylink|token|k|name|email)=|(^|\D)[6-9]\d{9}(\D|$)|(LD|TUT)-\d{5}/i, plain = function (u) { try { return decodeURIComponent(u); } catch (e) { return u; } };
  if (secret.test(plain(loc.pathname + loc.search + loc.hash)) || secret.test(plain(document.referrer || "").replace(/^https?:\/\/[^\/]*/, ""))) return;
  var toGoogle = function (u) { return /^https?:\/\/([\w-]+\.)*(google-analytics|analytics\.google|googletagmanager|doubleclick|google)\.(com|net|co\.in)\//i.test(String(u)); };
  var clean = function (t) { return typeof t !== "string" ? t : t.replace(/((?:epn?\.)?(?:link_url|link_text|link_id|form_destination)=)([^&\r\n]*)/g, function (m, k, v) { return k + v.replace(/(%3F|\?).*$/i, "").replace(/[6-9]\d{9}/g, "x"); }).replace(/((?:^|[?&\r\n])(?:dl|dr|dp|(?:ep\.)?page_(?:location|referrer|path))=)([^&\r\n]*)/g, function (m, k, v) { return secret.test(plain(plain(v))) ? k + v.replace(/(%3F|%23|\?|#).*$/i, "").replace(/[6-9]\d{9}/g, "x") : m; }); };
  try {
    var f = w.fetch; if (f) w.fetch = function (u, o) { if (typeof u === "string" && toGoogle(u)) { u = clean(u); if (o && typeof o.body === "string") o = Object.assign({}, o, { body: clean(o.body) }); return f.call(this, u, o); } return f.apply(this, arguments); };
    var n = w.navigator, b = n.sendBeacon; if (b) n.sendBeacon = function (u, d) { return toGoogle(u) ? b.call(n, clean(String(u)), clean(d)) : b.apply(n, arguments); };
    var p = Object.getOwnPropertyDescriptor(w.HTMLImageElement.prototype, "src"); if (p && p.set) Object.defineProperty(w.HTMLImageElement.prototype, "src", { configurable: true, enumerable: p.enumerable, get: p.get, set: function (v) { p.set.call(this, toGoogle(v) ? clean(String(v)) : v); } });
  } catch (e) { return; }
  w.dataLayer = w.dataLayer || []; w.gtag = w.gtag || function () { w.dataLayer.push(arguments); }; w.gtag("js", new Date());
  var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtm.js?id=GTM-5DCZJGND"; document.head.appendChild(s);
})();
