/* Page change fade - loaded into Cargo through jsDelivr, as its OWN script (see README.md).
   Clicking a link to another page of the site fades a plain rectangle, in the color of the page being opened, over the
   whole screen. It stays while the new page comes in (until its content, its color and the pictures in view are there,
   but never longer than MAX_WAIT) and then fades away, so the new page is simply there: the old page never shows again
   half-way and nothing pops in after. Links that load a whole new page (the menu's ABOUT / WORKS) get the same: the new
   page starts under the rectangle.
   Between pages it also keeps the page's own color on screen while Cargo brings the page's background in (Cargo shows
   white for a moment on every page change, the back button too), so the screen never flashes white.
   The older white-layout pages (white, or no background of their own in Cargo) get no rectangle: going to them or from
   them the page simply changes.

   It stands on its own: it does not change site.js, the hamburger, the menu, the clock or the cursor, and it never holds
   back, changes or cancels a click or the address. Whatever goes wrong, the page carries on as if this file were not
   there; the rectangle can never stay (it goes at the latest MAX_WAIT after it came up, a watchdog clears it, and the
   stylesheet itself takes it away after 5 seconds even if this script has stopped). Plain ES5, so it parses everywhere. */
(function () {
  "use strict";

  // ---- what can be set here ------------------------------------------------------------------------------
  // The color of the page being opened is read from Cargo (the page's background / wallpaper color) as soon as the
  // pointer comes onto a link, and remembered in the visitor's browser. A page can also be given a fixed color here:
  // "/about-me": "#D6C6B0"
  var PAGE_COLORS = {
  };
  // Pages that open over the page without the address changing (Cargo overlays): no rectangle for links to them
  var SKIP_PATHS = [];
  var MENU_PATH = "/site-menu";            // the site menu's own address (never a page change)
  var MENU_ID = "E3223264275";             // the id of Cargo's site menu page
  var FADE_IN = 140, FADE_OUT = 220;       // ms; --fx-fade-in / --fx-fade-out in a stylesheet can change them
  var MAX_WAIT = 1200;                     // ms: the rectangle goes at the latest this long after it started, page or no page
  // ----------------------------------------------------------------------------------------------------------

  var EASE = "cubic-bezier(.4,0,.2,1)";    // a soft start and a soft landing
  var TAP_IN = 90;          // a rectangle started by a tap or the keyboard comes up this fast (the page may change at once)
  var SETTLE_MS = 40;       // the new page must have stopped changing this long ...
  var MEDIA_WAIT = 350;     // ... and the pictures in view are waited for up to this long (Cargo's own transition: 400)
  var GIVE_UP = 250;        // a click that leads nowhere (no new address, no page load) within this: the rectangle goes
  var LEAVE_MAX = 3000;     // a whole-page load that has not happened after this: the rectangle goes (the old page stays)
  var LOAD_MAX = 1800;      // over a newly loaded page the rectangle goes at the latest this long after the load began
  var CARRY_MS = 5000;      // a whole-page load must arrive within this to start under the rectangle
  var PRESS_MAX = 1000;     // a mouse button held down on a link keeps the rectangle up this long at the most
  var RUN_MAX = 2500;       // a run of clicks (less than 0.6 s apart) can keep the rectangle up this long at the most
  var AHEAD_MAX = 24;       // the colors of at most this many linked pages are looked up ahead, per page
  var WHITE = 235;          // a page this light in every channel (white, near-white) is one of the older white-layout pages
  var STORE_KEY = "fx-page-colors", CARRY_KEY = "fx-fade-carry";
  var API = "https://api.cargo.site/v1/pages/";   // where Cargo itself reads a page from

  var root = document.documentElement;
  var veil = null, cycle = null, seq = 0, watchdog = 0, off = false, runStart = 0, lastEnd = 0;
  var learned = {}, asked = {}, inFlight = 0, site = "", downAt = null, ids = 0, lastHover = null;
  var bridged = "", bridgeHold = 0, lastKey = "", keyAt = 0, watchUntil = 0, watching = false, queued = false, carried = null;
  var seen = { path: "", key: "", t: 0 }, aheadTimer = 0, aheadCount = 0, aheadSig = "";

  function warn(e) { try { console.warn("[fx] page fade:", e); } catch (x) {} }

  // ---- colors ---------------------------------------------------------------------------------------------
  function parseColor(str) {
    if (!str) return null;
    if (!/^rgba?\(/.test(str)) {   // oklch(), lab(), color() ...: let a 1x1 canvas turn it into plain numbers
      try {
        if (!parseColor.cx) {
          var cv = document.createElement("canvas");
          cv.width = cv.height = 1;
          parseColor.cx = cv.getContext("2d", { willReadFrequently: true });
        }
        var cx = parseColor.cx;
        cx.clearRect(0, 0, 1, 1);
        cx.fillStyle = "#010203";
        cx.fillStyle = str;
        if (cx.fillStyle === "#010203") return null;
        cx.fillRect(0, 0, 1, 1);
        var d = cx.getImageData(0, 0, 1, 1).data;
        return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 };
      } catch (e) { return null; }
    }
    var n = str.match(/[\d.]+/g);
    if (!n || n.length < 3) return null;
    var a = n.length > 3 ? parseFloat(n[3]) : 1;
    if (a > 1) a = a / 100;
    return { r: +n[0], g: +n[1], b: +n[2], a: a };
  }
  function rgb(c) { return "rgb(" + c.r + "," + c.g + "," + c.b + ")"; }
  function hexOf(c) { return "#" + [c.r, c.g, c.b].map(function (v) { v = Math.round(v); return (v < 16 ? "0" : "") + v.toString(16); }).join("").toUpperCase(); }
  function fromHex(h) {
    h = String(h).replace(/^#/, "");
    var n = parseInt(h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function near(a, b, tol) {
    return !!a && !!b && Math.max(Math.abs(a.r - b.r), Math.abs(a.g - b.g), Math.abs(a.b - b.b)) <= tol;
  }

  // ---- the pages in the DOM (Cargo: .pages > .page[page-url] > .backdrop > .backdrop-contents > .wallpaper) ----
  function inMenu(el) { return !!(el.closest && el.closest('[id="' + MENU_ID + '"], .page[page-url="site-menu"], .fx-menu')); }
  function fadedOut(el) {
    for (var e = el; e && e.nodeType === 1; e = e.parentElement) {
      if (parseFloat(getComputedStyle(e).opacity) < 0.05) return true;
    }
    return false;
  }
  function shown(el) {
    var cs = getComputedStyle(el);
    return cs.display !== "none" && cs.visibility !== "hidden" && parseFloat(cs.opacity) > 0.05;
  }
  function mainPages() {   // the site's pages in the DOM, not the menu
    var ps = document.querySelectorAll(".page"), out = [];
    for (var i = 0; i < ps.length; i++) if (!inMenu(ps[i])) out.push(ps[i]);
    return out;
  }
  function pagesKey() {   // changes when a page comes in, goes out, or is shown / hidden
    var ps = mainPages(), out = [];
    for (var i = 0; i < ps.length; i++) {
      if (!ps[i].__fxId) ps[i].__fxId = ++ids;
      out.push(ps[i].__fxId + ":" + (ps[i].getAttribute("page-url") || "") + ":" + (shown(ps[i]) ? 1 : 0));
    }
    return out.join("|");
  }
  function pagesShown() {
    var ps = mainPages(), n = 0;
    for (var i = 0; i < ps.length; i++) if (shown(ps[i])) n++;
    return n;
  }
  function pageState(path) {   // the page for an address: 0 = not in the DOM, 1 = in but not shown, 2 = shown ("/" is the home page)
    var want = path.replace(/^\//, ""), last = want.split("/").pop(), ps = mainPages(), found = 0;
    for (var i = 0; i < ps.length; i++) {
      var u = (ps[i].getAttribute("page-url") || "").replace(/^\/|\/$/g, "");
      if (!u || !(u === want || u === last || (path === "/" && u === "home"))) continue;
      if (shown(ps[i])) return 2;
      found = 1;
    }
    return found;
  }
  function currentPage() {   // the page on screen (a pinned page only if there is nothing else)
    var ps = mainPages(), pinned = null;
    for (var i = 0; i < ps.length; i++) {
      if (!shown(ps[i])) continue;
      if (ps[i].classList.contains("pinned")) { pinned = pinned || ps[i]; continue; }
      return ps[i];
    }
    return pinned;
  }
  // A page's own color: the color its wallpaper has in Cargo (the page's background color), read even while Cargo
  // still has the background faded out. null if the page has no plain color.
  function wallColor(pg) {
    var w = pg && pg.querySelector(".wallpaper");
    if (!w) return null;
    var c = parseColor(getComputedStyle(w).backgroundColor);
    return c && c.a > 0.5 ? c : null;
  }
  function backdropIn(pg) {   // how far Cargo has faded the page's background in: 0 to 1 (1 if it has none)
    var bc = pg && pg.querySelector(".backdrop-contents");
    if (!bc) return 1;
    var o = parseFloat(getComputedStyle(bc).opacity);
    return isNaN(o) ? 1 : o;
  }
  // The color on screen at its middle: the page's background layer, its wrappers, the wallpaper, then body and html.
  // Of several the last one wins (it is painted on top); a hidden, see-through or faded-out one, or the menu, is skipped.
  function pageColor() {
    var spots = [".backdrop", ".page", ".pages", ".content", ".wallpaper", "body", "html"];
    var vx = window.innerWidth / 2, vy = window.innerHeight / 2;
    for (var i = 0; i < spots.length; i++) {
      var hosts = document.querySelectorAll(spots[i]);
      for (var j = hosts.length - 1; j >= 0; j--) {
        var el = hosts[j], cs = getComputedStyle(el), c = parseColor(cs.backgroundColor);
        if (!c || c.a <= 0.5 || cs.visibility === "hidden" || inMenu(el) || fadedOut(el)) continue;
        if (spots[i] !== "body" && spots[i] !== "html" && spots[i] !== ".wallpaper") {
          var b = el.getBoundingClientRect();
          if (vx < b.left || vx > b.right || vy < b.top || vy > b.bottom) continue;
        }
        return c;
      }
    }
    return null;
  }
  // Cargo's pictures in view that have not loaded yet (the same test Cargo's own page transition makes)
  function mediaPending() {
    var items = document.querySelectorAll("media-item"), vw = window.innerWidth, vh = window.innerHeight;
    for (var i = 0; i < items.length; i++) {
      var it = items[i], par = it.parentNode;
      if (inMenu(it) || (par && /^(GALLERY-SLIDESHOW|MARQUEE-INNER)$/.test(par.nodeName))) continue;
      var r = it.getBoundingClientRect();
      if (!(r.width > 0 && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw)) continue;
      var img = it.shadowRoot && it.shadowRoot.querySelector("img.media");
      if (img && (!img.complete || !img.naturalWidth || /^data:/.test(img.src || ""))) return true;
    }
    return false;
  }
  function menuOpen() {
    var el = document.getElementById(MENU_ID);
    if (el) {
      var r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && shown(el)) return true;
    }
    return !!document.querySelector(".fx-menu.fx-open");
  }
  function inMenuOpen() { try { return menuOpen(); } catch (e) { return false; } }
  function reducedMotion() { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } }

  // ---- what is remembered ----------------------------------------------------------------------------------
  function pathOf(p) { return (p || "/").replace(/\/+$/, "") || "/"; }
  function nowPath() { return pathOf(location.pathname); }
  function loadStore() { try { learned = JSON.parse(localStorage.getItem(STORE_KEY) || "{}") || {}; } catch (e) { learned = {}; } }
  function learn(path, c) {
    var h = hexOf(c);
    if (learned[path] === h) return;
    learned[path] = h;
    var keys = Object.keys(learned);
    if (keys.length > 200) delete learned[keys[0]];
    try { localStorage.setItem(STORE_KEY, JSON.stringify(learned)); } catch (e) {}
  }
  function colorOf(path) {
    var h = PAGE_COLORS[path] || learned[path];
    return h && /^#[0-9a-f]{6}$/i.test(h) ? fromHex(h) : null;
  }
  // A page with no background of its own in Cargo shows the site's plain background behind it (white, unless the site has
  // another): the color on screen there, read only while nothing else (site.js, the bridge) is coloring the page.
  function plainOf(pg) {
    if (!pg || pg.querySelector(".backdrop") || bridged || root.classList.contains("fx-bg-matched")) return null;
    return pageColor();
  }
  function plainColor() {   // that color as last seen on such a page; white until then
    var h = learned["*plain"];
    return h && /^#[0-9a-f]{6}$/i.test(h) ? fromHex(h) : { r: 255, g: 255, b: 255 };
  }
  function ownColor(pg) {   // a page's own color: its wallpaper color; for a page with no background of its own, the plain one
    var w = wallColor(pg);
    if (w || !pg || pg.querySelector(".backdrop")) return w;
    return plainOf(pg) || plainColor();
  }
  // The older white-layout pages (white or near-white, or with no background of their own: Cargo's plain white) get no
  // rectangle at all - neither going to them nor leaving them: the page simply changes, as Cargo does it.
  function isWhite(c) { return !!c && Math.min(c.r, c.g, c.b) >= WHITE; }
  // The page on screen has stayed the same for a moment: its color is remembered for its address (once per page change)
  function learnNow(pg, w, key, now) {
    if (cycle || !pg) return;
    var path = nowPath();
    if (path !== seen.path || key !== seen.key) { seen = { path: path, key: key, t: now, done: false }; return; }
    if (seen.done || now - seen.t < 300 || path === MENU_PATH || pageState(path) !== 2) return;
    var c = w || plainOf(pg);
    if (!c) return;
    seen.done = true;
    learn(path, c);
    if (!w) learn("*plain", c);
  }
  // The color of a page not seen yet, read from Cargo (the page's wallpaper color) when the pointer or the keyboard
  // comes onto a link to it (and ahead, see lookAhead): so the rectangle has the right color from the first click. Once
  // per page and visit.
  function findSite() {
    try { var s = window.__PRELOADED_STATE__; if (s && s.site && s.site.id) return String(s.site.id); } catch (e) {}
    try {
      var sc = document.getElementsByTagName("script");
      for (var i = 0; i < sc.length; i++) {
        var t = sc[i].textContent || "";
        if (t.indexOf("__PRELOADED_STATE__") < 0) continue;
        var m = t.match(/"site":\{"id":(\d+)/);
        if (m) return m[1];
      }
    } catch (e) {}
    return "";
  }
  function prefetch(path) {
    try {
      if (asked[path] || colorOf(path) || inFlight >= 4 || !window.fetch) return;
      asked[path] = true;   // (whatever comes of it)
      var m = /^\/([^\/?#]+)$/.exec(path);   // (a page's address, as the browser has it: already written the way a URL needs)
      if (!site) site = findSite();
      if (!site || !m) return;
      inFlight++;
      var done = function () { inFlight = Math.max(0, inFlight - 1); };
      window.fetch(API + site + "/url/" + m[1], { credentials: "omit" }).then(function (r) {
        return r.ok ? r.json() : null;
      }).then(function (j) {
        done();
        try {
          var b = j && j.backdrops, s = b && b.activeBackdrop === "wallpaper" && b.backdropSettings && b.backdropSettings.wallpaper;
          var h = s && s["bg-color"], c = null;
          if (h && /^#[0-9a-f]{6}$/i.test(h)) c = fromHex(h);
          else if (b && b.activeBackdrop === "none") c = plainColor();   // no background of its own: the site's plain one
          if (!c) return;
          learn(path, c);
          if (cycle && cycle.path === path && cycle.guess && !off) {   // the rectangle is already up in a guessed color: it turns into this one
            if (isWhite(c)) { drop(); return; }   // (or goes: an older white-layout page)
            cycle.guess = false;
            cycle.vc = c;
            if (!cycle.arrivedAt) veil.style.backgroundColor = rgb(c);
            if (cycle.leaving) carry(cycle);
          }
        } catch (e) {}
      }, done);
    } catch (e) {}
  }
  // The colors of the pages this page links to are also looked up ahead, in quiet moments once the page has come in: two at
  // a time, only for pages whose color is not known yet (it is remembered), and not for visitors whose browser asks to save
  // data. So the rectangle has the right color from the first click, also with a tap (no pointer comes onto the link first).
  function aheadSoon(key) {
    if (aheadTimer || off || cycle || inFlight >= 2 || aheadCount >= AHEAD_MAX) return;
    if (key + "|" + document.getElementsByTagName("a").length === aheadSig) return;   // (nothing new on the page since the last look)
    aheadTimer = setTimeout(function () {
      aheadTimer = 0;
      var run = function () { try { lookAhead(); } catch (e) {} };
      if (window.requestIdleCallback) window.requestIdleCallback(run, { timeout: 1500 });
      else run();
    }, 400);
  }
  function lookAhead() {
    try { if (navigator.connection && navigator.connection.saveData) { aheadCount = AHEAD_MAX; return; } } catch (e) {}
    if (off || cycle) return;
    var as = document.getElementsByTagName("a"), sig = pagesKey() + "|" + as.length;
    if (isWhite(ownColor(currentPage()))) { aheadSig = sig; return; }   // an older white-layout page: no rectangle from it, nothing to look up
    for (var i = 0; i < as.length; i++) {
      if (inFlight >= 2 || aheadCount >= AHEAD_MAX) return;   // (the rest next time)
      var p = pathFor(as[i]);
      if (!p || colorOf(p) || asked[p]) continue;
      aheadCount++;
      prefetch(p);
    }
    aheadSig = sig;   // every link looked at: nothing more to do until the page changes
  }

  // ---- the bridge: the page's color behind the page while Cargo brings its background in ----------------------
  // On every page change Cargo shows the new page's background only once its picture layer has loaded, and then fades it
  // in from nothing over half a second: until then the screen behind the page is plain white. While that happens html
  // and body get the page's own color (only when site.js is not already giving them the background's color).
  function setBridge(c) {
    var h = hexOf(c);
    if (bridged === h) return;
    bridged = h;
    root.style.setProperty("--fx-fade-bridge", rgb(c));
    root.classList.add("fx-fade-bridge");
  }
  function clearBridge() {
    if (!bridged) return;
    bridged = "";
    root.classList.remove("fx-fade-bridge");
    root.style.removeProperty("--fx-fade-bridge");
  }
  function check() {
    try {
      if (off) return;
      var now = performance.now(), pg = currentPage(), w = pg ? wallColor(pg) : null, key = pagesKey();
      if (key !== lastKey) { lastKey = key; keyAt = now; watchUntil = now + 900; watch(); }   // a page came or went: looked at every frame for a moment
      if (w && backdropIn(pg) < 0.99) setBridge(w);
      else if (!w && bridgeHold > now) { /* a page loading under the rectangle: its own color is not there yet */ }
      else clearBridge();
      learnNow(pg, w, key, now);
      if (!cycle && now - keyAt >= 1000) aheadSoon(key);
    } catch (e) { warn(e); try { clearBridge(); } catch (x) {} }
  }
  function watch() {
    if (watching) return;
    watching = true;
    var step = function () {
      check();
      if (!off && performance.now() < watchUntil) requestAnimationFrame(step);
      else watching = false;
    };
    requestAnimationFrame(step);
  }
  function queueCheck() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; check(); });
  }

  // ---- the rectangle ------------------------------------------------------------------------------------------
  function ms(name, dflt) {
    try {
      var v = getComputedStyle(root).getPropertyValue(name).trim(), n = parseFloat(v);
      if (isNaN(n)) return dflt;
      return /ms$/.test(v) ? n : /s$/.test(v) ? n * 1000 : n;
    } catch (e) { return dflt; }
  }
  function opacityNow() { return parseFloat(getComputedStyle(veil).opacity) || 0; }
  function arm() {   // the stylesheet takes the rectangle away by itself 5 s after it came up, whatever happens to this script
    veil.classList.remove("fx-up");
    void veil.offsetWidth;
    veil.classList.add("fx-up");
  }
  function show(c, t) {
    arm();
    if (opacityNow() < 0.02) {   // coming up from nothing: the color is set first, with no fade of its own
      veil.style.transition = "none";
      veil.style.backgroundColor = rgb(c);
      void veil.offsetWidth;
    }
    veil.style.transition = "opacity " + t + "ms " + EASE + ", background-color 160ms ease";
    veil.style.backgroundColor = rgb(c);
    veil.style.opacity = "1";
  }
  function showNow(c) {
    arm();
    veil.style.transition = "none";
    veil.style.backgroundColor = rgb(c);
    veil.style.opacity = "1";
    void veil.offsetWidth;
  }
  function hide(c, t) {
    veil.style.transition = "opacity " + t + "ms " + EASE + ", background-color " + t + "ms ease";
    if (c) veil.style.backgroundColor = rgb(c);
    veil.style.opacity = "0";
  }
  function clearAll() {   // whatever has happened: the rectangle goes
    seq++;
    cycle = null;
    lastEnd = performance.now();
    clearTimeout(watchdog);
    bridgeHold = 0;
    if (veil) hide(null, ms("--fx-fade-out", FADE_OUT));
  }
  function drop() {   // no rectangle after all (the page is one of the older white-layout pages): it goes at once, nothing is carried over
    seq++;
    cycle = null;
    lastEnd = performance.now();
    clearTimeout(watchdog);
    bridgeHold = 0;
    try { sessionStorage.removeItem(CARRY_KEY); } catch (e) {}
    if (veil) hide(null, 120);
    check();
  }
  function cancelPress() {   // a press that is not going to be a click (drag, moved away, released elsewhere): the rectangle goes at once
    if (!cycle || cycle.how !== "down" || cycle.clickAt) return;
    seq++;
    cycle = null;
    lastEnd = performance.now();
    clearTimeout(watchdog);
    hide(null, 90);
  }
  function finish(cy, w, t) {   // the page is there: the rectangle goes, turning into the page's own color if it is another
    var c = w && !near(w, cy.vc, 24) && nowPath() !== MENU_PATH && !inMenuOpen() ? w : null;
    cycle = null;
    lastEnd = performance.now();
    clearTimeout(watchdog);
    bridgeHold = 0;
    hide(c, t);
    check();
  }
  function carry(cy) {   // a whole new page is being loaded: it starts under the rectangle (see arrive)
    try { sessionStorage.setItem(CARRY_KEY, JSON.stringify({ to: cy.path, hex: hexOf(cy.vc), t: Date.now() })); } catch (e) {}
  }

  function begin(path, how) {
    var now = performance.now();
    if (cycle && cycle.path === path) return;   // (pressing the same link again does not start it over)
    var live = !!cycle || opacityNow() >= 0.02;
    if (!runStart || (!live && now - lastEnd > 600)) runStart = now;
    if (now - runStart > RUN_MAX) return;   // (a long run of clicks cannot keep the rectangle up)
    var dest = colorOf(path), here = ownColor(currentPage()) || pageColor(), c = dest || here;
    if (!c || isWhite(dest) || isWhite(here)) return;   // the older white-layout pages: no rectangle to them or from them
    var my = ++seq;
    clearTimeout(watchdog);
    cycle = { id: my, t0: now, path: path, how: how, clickAt: how === "click" ? now : 0, addr0: location.pathname + location.search,
      key: pagesKey(), keyAt: 0, hex: "", hexAt: now, vc: c, guess: !dest, leaving: false, arrivedAt: 0,
      inMs: how === "click" ? TAP_IN : ms("--fx-fade-in", FADE_IN) };
    show(c, cycle.inMs);
    watchdog = setTimeout(function () { if (seq === my) clearAll(); }, LEAVE_MAX + 1500);   // (the rectangle can never stay)
    if (!dest) prefetch(path);
    tick(my);
  }
  // A whole new page is loading after a click on the page before (sessionStorage, same tab, a few seconds): it starts under
  // the rectangle in that color. html (and body) have the color from the first moment (see early), and the rectangle is
  // over the page by the time Cargo shows it (Cargo keeps the page hidden until it has built it).
  function readCarry() {
    var k = null;
    try { k = JSON.parse(sessionStorage.getItem(CARRY_KEY) || "null"); sessionStorage.removeItem(CARRY_KEY); } catch (e) { return null; }
    if (!k || k.to !== nowPath() || !(Date.now() - k.t >= 0 && Date.now() - k.t < CARRY_MS) || !/^#[0-9a-f]{6}$/i.test(k.hex || "")) return null;
    try { var nav = performance.getEntriesByType("navigation")[0]; if (nav && nav.type && nav.type !== "navigate") return null; } catch (e) {}
    if (reducedMotion() || performance.now() > LOAD_MAX - 400) return null;   // (too late: the page is showing already)
    return fromHex(k.hex);
  }
  function arrive() {
    var c = carried;
    carried = null;
    if (!c || performance.now() > LOAD_MAX - 200) return;
    var my = ++seq, now = performance.now();
    cycle = { id: my, t0: now, path: nowPath(), how: "load", clickAt: 0, addr0: "", key: pagesKey(), keyAt: 0, hex: "", hexAt: now,
      vc: c, guess: false, leaving: false, arrivedAt: 0, inMs: 0 };
    showNow(c);
    bridgeHold = LOAD_MAX;
    setBridge(c);
    watchdog = setTimeout(function () { if (seq === my) clearAll(); }, LOAD_MAX + 1000);
    tick(my);
  }
  // Watches, every frame, until the new page is there - its address, the page showing and no longer changing, its color,
  // the pictures in view (for a moment at most) - and the rectangle is fully up: then it goes. In any case it goes
  // MAX_WAIT after it started (LOAD_MAX for a newly loaded page), whatever the page is doing.
  function tick(my) {
    try {
      if (seq !== my || !cycle) return;
      var cy = cycle, now = performance.now(), since = now - cy.t0;
      var addr = location.pathname + location.search, path = nowPath(), key = pagesKey();
      if (key !== cy.key) { cy.key = key; cy.keyAt = now; }
      var pg = currentPage(), w = pg ? wallColor(pg) : null, wh = w ? hexOf(w) : "";
      if (wh !== cy.hex) { cy.hex = wh; cy.hexAt = now; }
      var moved = cy.how === "load" || addr !== cy.addr0, st = pageState(path);
      var there = moved && (st === 2 || (!!cy.keyAt && pagesShown() > 0 && st !== 1) || !mainPages().length);
      if (there && cy.how === "load") there = parseFloat(getComputedStyle(document.body).opacity) >= 0.99 && !root.classList.contains("wf-initial-load");
      if (!there) cy.arrivedAt = 0;
      else if (!cy.arrivedAt && now - Math.max(cy.keyAt, cy.hexAt) >= SETTLE_MS) cy.arrivedAt = now;
      if (cy.arrivedAt && isWhite(ownColor(pg))) { drop(); return; }   // an older white-layout page came in (its color was not known): no rectangle over it
      var op = opacityNow();
      // The new page came before the rectangle was all the way up (a page Cargo already had, opened with a tap or the
      // keyboard): the rectangle is there at once, in the page's own color, so the new page is never seen half-covered -
      // it fades in from its color as the rectangle goes.
      if (there && op < 0.98 && cy.how !== "load") {
        var own = w || plainOf(pg);
        if (own) { cy.vc = own; cy.guess = false; }
        showNow(cy.vc);
        op = 1;
      }
      var up = op >= 0.98 || since >= cy.inMs + 80;
      var ready = cy.arrivedAt && up && !inMenuOpen() && (now - cy.arrivedAt >= MEDIA_WAIT || !mediaPending());
      var go = false;
      if (cy.how === "load") go = ready || now >= LOAD_MAX;
      else if (moved) go = ready || since >= MAX_WAIT;
      else if (cy.leaving) go = now - cy.clickAt >= LEAVE_MAX;
      else if (cy.clickAt) go = now - cy.clickAt >= GIVE_UP;   // the click went nowhere: no new address, no page load
      else go = since >= PRESS_MAX;   // a mouse button held down on a link
      if (go) { finish(cy, cy.arrivedAt ? w || plainOf(pg) : null, ms("--fx-fade-out", FADE_OUT)); return; }
      requestAnimationFrame(function () { tick(my); });
    } catch (e) { warn(e); clearAll(); }
  }

  // ---- clicks (only watched: never held back, changed or cancelled) -----------------------------------------------------------
  function linkOf(e) {
    var path = e.composedPath ? e.composedPath() : [], a = null;
    for (var i = 0; i < path.length && !a; i++) {
      var n = path[i];
      if (n && n.nodeType === 1 && n.tagName === "A" && n.hasAttribute("href")) a = n;
    }
    if (!a && e.target && e.target.closest) a = e.target.closest("a[href]");
    return a && a.tagName === "A" ? a : null;
  }
  // The address a link leads to, if it is another page of this site: otherwise "". A link to the page already showing
  // ("/" and "/home" too) changes nothing - except a click on a plain link (not one Cargo made, those only scroll to the
  // top) to the page itself, without a "#": Cargo then loads the page again as a whole, so it is a page change as well.
  function pathFor(a, click) {
    try {
      if (!a || a.tagName !== "A" || !a.hasAttribute("href") || (a.closest && a.closest("[contenteditable='true'], [contenteditable='']"))) return "";
      var tg = (a.getAttribute("target") || "").toLowerCase();
      if ((tg && tg !== "_self") || a.hasAttribute("download")) return "";
      var u = new URL(a.getAttribute("href"), location.href), p = pathOf(u.pathname);
      if (!/^https?:$/.test(u.protocol) || u.origin !== location.origin) return "";
      if (p === MENU_PATH || nowPath() === MENU_PATH || SKIP_PATHS.indexOf(p) >= 0 || /\.[a-z0-9]{2,5}$/i.test(p)) return "";
      if ((p === nowPath() && u.search === location.search) || pageState(p) === 2) {
        return click && !u.hash && !/\S/.test(a.getAttribute("rel") || "") && !/#/.test(a.getAttribute("href")) ? p : "";
      }
      return p;
    } catch (e) { return ""; }
  }
  function targetOf(e, click) { return pathFor(linkOf(e), click); }   // the page a click or press on this event's link would lead to
  function ok(e) {
    if (off || !veil || !e.isTrusted || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return false;
    return !reducedMotion();
  }
  // With a mouse the rectangle starts when the button goes down (a press and release take about a tenth of a second), so
  // it is already coming up when the page changes. Touch and the keyboard start it with the click (and it comes up fast).
  function onDown(e) {
    downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
    if (!ok(e)) return;
    var p = targetOf(e);
    if (!p) return;
    prefetch(p);
    if (e.pointerType === "mouse" && e.isPrimary !== false) begin(p, "down");
  }
  function onMove(e) {   // a press that moves away from where it started is a drag, not a click
    if (cycle && cycle.how === "down" && !cycle.clickAt && downAt && Math.abs(e.clientX - downAt.x) + Math.abs(e.clientY - downAt.y) > 12) cancelPress();
  }
  function onUp() {   // a click follows the release at once; if none does, the press was not a click
    if (!cycle || cycle.how !== "down" || cycle.clickAt) return;
    var my = cycle.id;
    setTimeout(function () { try { if (seq === my) cancelPress(); } catch (e) {} }, 60);
  }
  function onClick(e) {
    if (cycle && cycle.how === "down" && !cycle.clickAt) cycle.clickAt = performance.now();
    if (!ok(e)) return;
    if (e.detail > 0 && downAt && performance.now() - downAt.t < 3000 && Math.sqrt(Math.pow(e.clientX - downAt.x, 2) + Math.pow(e.clientY - downAt.y, 2)) > 8) return;   // the end of a drag, not a click
    var p = targetOf(e, true);
    if (!p) return;
    if (!cycle || cycle.path !== p) begin(p, "click");
    if (!cycle || cycle.path !== p) return;
    if (!cycle.clickAt) cycle.clickAt = performance.now();
    var my = cycle.id, a = linkOf(e), rel = ((a && a.getAttribute("rel")) || "").toLowerCase();
    // Once every part of the page has had the click: Cargo changes the page in place only for the links it makes itself
    // (rel="history" and the like) - it then changes the address at once. Any other link Cargo hands to the browser, as the
    // browser does itself when nothing takes the click: the new page is loaded as a whole. The color goes with it, so the
    // new page starts under it (see arrive).
    setTimeout(function () {
      try {
        if (!cycle || cycle.id !== my || location.pathname + location.search !== cycle.addr0) return;
        if (e.defaultPrevented && /^(history|prev[_-]page|next[_-]page|home[_-]page|random[_-]page)$/.test(rel)) return;
        cycle.leaving = true;
        carry(cycle);
      } catch (x) {}
    }, 0);
  }
  function onOver(e) {   // the pointer (or the keyboard) comes onto a link: the page's color is looked up, if not known yet
    try {
      var a = linkOf(e);
      if (!a || a === lastHover) return;
      lastHover = a;
      var p = targetOf(e);
      if (p) prefetch(p);
    } catch (x) {}
  }

  // Runs the moment the script does. Loaded without "defer" (see README.md) that is while the page is still being read in,
  // before it is first drawn - so it only adds this script's stylesheet to <head> and, for a page load that started under
  // the rectangle, gives <html> that color (no white first frame). It adds nothing to <body>: Cargo builds the page there
  // after this and must find it exactly as it left it. All the rest waits until the page has been read in (start).
  function early() {
    try {
      var st = document.createElement("style");
      st.id = "fx-fade-style";
      st.textContent = ".fx-fade{position:fixed;top:0;right:0;bottom:0;left:0;min-height:100vh;z-index:2147483500;pointer-events:none;opacity:0;}" +
        ".fx-fade.fx-up{animation:fx-fade-failsafe 1ms linear 5s forwards;}" +
        "@keyframes fx-fade-failsafe{to{opacity:0;visibility:hidden;}}" +
        "html.fx-fade-bridge:not(.fx-bg-matched),html.fx-fade-bridge:not(.fx-bg-matched) body{background-color:var(--fx-fade-bridge) !important;}" +
        "@media print{.fx-fade{display:none !important;}}";
      (document.head || root).appendChild(st);
      carried = readCarry();
      if (carried) { bridgeHold = LOAD_MAX; setBridge(carried); }
    } catch (e) { warn(e); carried = null; try { clearBridge(); } catch (x) {} }
  }
  function start() {
    try {
      if (!document.body || document.getElementById("fx-fade")) return;
      veil = document.createElement("div");
      veil.id = "fx-fade";
      veil.className = "fx-fade";
      veil.setAttribute("aria-hidden", "true");
      document.body.appendChild(veil);
      loadStore();
      arrive();
      window.addEventListener("pointerdown", function (e) { try { onDown(e); } catch (err) { warn(err); clearAll(); } }, true);
      window.addEventListener("click", function (e) { try { onClick(e); } catch (err) { warn(err); clearAll(); } }, true);
      window.addEventListener("pointermove", function (e) { try { onMove(e); } catch (err) { clearAll(); } }, true);
      window.addEventListener("pointerup", function () { try { onUp(); } catch (err) { clearAll(); } }, true);
      window.addEventListener("pointercancel", function () { try { cancelPress(); } catch (err) { clearAll(); } }, true);
      window.addEventListener("dragstart", function () { try { cancelPress(); } catch (err) { clearAll(); } }, true);
      window.addEventListener("pointerover", onOver, true);
      window.addEventListener("focusin", onOver, true);
      window.addEventListener("pagehide", function () { try { if (cycle && cycle.leaving) carry(cycle); } catch (x) {} });
      window.addEventListener("pageshow", function (e) {   // the page shown again from the browser's memory (back button): no rectangle
        if (!e.persisted) return;
        try {
          seq++;
          cycle = null;
          clearTimeout(watchdog);
          bridgeHold = 0;
          veil.style.transition = "none";
          veil.style.opacity = "0";
          sessionStorage.removeItem(CARRY_KEY);
          check();
        } catch (x) {}
      });
      // (checked at once when the page changes, before the next frame is drawn, and again on that frame; while the page
      // is still being read in, only on the frame)
      new MutationObserver(function () { if (document.readyState !== "loading") check(); queueCheck(); }).observe(document.body, { childList: true, subtree: true });
      setInterval(check, 250);
      check();
    } catch (e) {
      off = true;
      warn(e);
      try { if (veil && veil.parentNode) veil.parentNode.removeChild(veil); } catch (x) {}
      try { clearBridge(); } catch (x) {}
    }
  }

  if (window.__fxFadeLoaded) return;
  window.__fxFadeLoaded = true;
  try {
    early();
    if (document.readyState === "loading" || !document.body) document.addEventListener("DOMContentLoaded", start);
    else start();
  } catch (e) { warn(e); }
})();
