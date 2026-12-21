/* Thumbnails - loaded into Cargo through jsDelivr, as its OWN script (see README.md).
   On the works page (/home), while the pointer is on a project's row in the catalog (catalog.css), the project's
   thumbnail shows to the right of the cursor and goes along with it, gliding as the site's ball does: it fades in as the
   row lights up and out as the row goes back, and from one project's thumbnail to the next it crossfades. It is always
   whole in the window, and at the right it stops at the catalog's right-hand line. How big it is, how far it is from the
   cursor, and its border are set in catalog.css. The pictures are in this repository's thumbs folder, and always keep
   their own proportions.

   Only where there is a pointer that hovers (a computer), as the row's light: phones and tablets never even download
   the pictures. It changes nothing in Cargo's page (the pictures are in a layer of their own, over it), and it does
   nothing at all in Cargo's editor. Everything in it is wrapped so that whatever goes wrong, the catalog simply shows
   as it always does. Plain ES5, so it parses everywhere. */
(function () {
  "use strict";

  // ---- what can be set here ------------------------------------------------------------------------------
  // Each project's thumbnail, by the project's title as it reads in the catalog (capitals, spaces and punctuation do
  // not matter, and the label is not part of the title). A name is a picture in this repository's thumbs folder; a
  // full address (https://...) can be any picture. A row can also name its own, in the page's Code View, on its title's
  // span - <span class="cmtitlebasicalt-" data-fx-thumb="architect.webp"> - or data-fx-thumb="none" for none.
  var THUMBS = {
    "Golden Record Experience": "golden-record.webp",
    "Architect": "architect.webp",
    "Emotional Response Filter": "emotional-response-filter.webp",
    "Home+Sentimental=": "home-sentimental.webp"
  };
  // ----------------------------------------------------------------------------------------------------------

  var ROW = ".fx-catalog > .cmtitlebasicalt-, .fx-catalog > a > .cmtitlebasicalt-";   // a row, as in catalog.css
  var LAYER = "fx-catalog-thumbs", FRAME = "fx-catalog-thumbs-frame";
  var ON = "fx-on", HELD = "fx-held", CUT = "fx-cut";
  var SETTINGS = ["--fx-catalog-thumb", "--fx-catalog-thumb-gap", "--fx-catalog-line", "--fx-catalog-line-color", "--fx-catalog-fade"];   // catalog.css's
  var GLIDE = 0.25;   // the share of the way to the mouse covered in each frame: the ball's (site.js), so the two move as one
  var EDGE = 16;      // px: the least room between the thumbnail and the top or the bottom of the window
  var script = document.currentScript;   // (known only now, while this file runs)
  var MAP = {}, base = "", off = false, hover = null;
  var cats = [], at = null;            // the catalogs in the page, and the one whose thumbnails show
  var box = null;                      // the layer, with its pictures
  var known = false, mx = 0, my = 0;   // where the mouse is in the window (known once it has moved)
  var bx = 0, by = 0;                  // where the ball is, gliding after it
  var lastRow = null, lastPath = "", raf = 0, soon = 0, settle = 0, timer = 0;

  function warn(e) { try { console.warn("[fx] thumbnails stopped:", e); } catch (x) {} }

  // ---- which picture a row has ------------------------------------------------------------------------------
  function key(s) { var out = "", t = String(s).toLowerCase(); for (var i = 0; i < t.length; i++) if (/[0-9a-zÀ-ɏ]/.test(t.charAt(i))) out += t.charAt(i); return out; }
  function titleOf(row) {   // the row's words, without its label
    var out = "", w = document.createTreeWalker(row, 4 /* text */, null), n;
    while ((n = w.nextNode())) if (!(n.parentNode && n.parentNode.closest && n.parentNode.closest(".cmtextbasicalt"))) out += n.nodeValue;
    return out;
  }
  function urlOf(row) {
    var own = row.getAttribute("data-fx-thumb");
    var name = String((own !== null ? own : MAP[key(titleOf(row))]) || "").replace(/^\s+|\s+$/g, "");
    if (!name || name.toLowerCase() === "none") return "";
    if (/[\/:]/.test(name)) return name;                    // an address: any picture
    if (!base) return "";
    return base + "thumbs/" + (/\.[a-z0-9]+$/i.test(name) ? name : name + ".webp");   // a picture in the thumbs folder
  }
  function scriptBase() {   // where this file came from: the thumbs folder is beside it
    var src = script && script.src;
    if (!src) {
      var all = document.getElementsByTagName("script");
      for (var i = all.length - 1; i >= 0; i--) if (/\/thumbnails\.js(?:[?#]|$)/.test(all[i].src)) { src = all[i].src; break; }
    }
    return src ? src.replace(/[?#].*$/, "").replace(/[^\/]*$/, "") : "";
  }

  // ---- the catalogs, and the layer of pictures over the page (catalog.css draws it) ----------------------------
  function rowsOf(cat) {
    var out = [], kids = cat.children;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k.classList.contains("cmtitlebasicalt-")) out.push(k);
      else if (k.tagName === "A") for (var j = 0; j < k.children.length; j++) if (k.children[j].classList.contains("cmtitlebasicalt-")) out.push(k.children[j]);
    }
    return out;
  }
  function usable(cat) {   // catalog.css draws the box, and has the thumbnails' size (none: no thumbnails)
    var size = getComputedStyle(cat).getPropertyValue("--fx-catalog-thumb").replace(/^\s+|\s+$/g, "");
    if (!size || size === "none" || parseFloat(size) === 0) return false;
    var rows = rowsOf(cat);
    return rows.length > 0 && getComputedStyle(rows[0]).display === "table";
  }
  function editing(el) {
    if (document.designMode === "on" || el.isContentEditable) return true;
    return !!el.querySelector("[contenteditable]:not([contenteditable='false'])");
  }
  function make() {
    var layer = document.createElement("div"), frame = document.createElement("div");
    layer.className = LAYER;
    layer.setAttribute("aria-hidden", "true");
    frame.className = FRAME;
    layer.style.display = "none";   // (until it is known that catalog.css draws it)
    layer.appendChild(frame);
    return { layer: layer, frame: frame, pics: {}, list: [], current: null, want: null, z: 0, hold: 0, size: 0, gap: 0, put: 0 };
  }
  function pic(url) {   // the picture, loading as soon as the catalog is there, so that it is ready when the pointer comes
    var img = box.pics[url];
    if (img) return img;
    img = document.createElement("img");
    img.alt = "";
    img.decoding = "async";
    img.draggable = false;
    img.setAttribute("fetchpriority", "low");
    img.addEventListener("load", function () {
      var ready = function () {
        img.__fxReady = true;
        if (!off && box.want === img) { try { present(); } catch (e) { stop(e); } }   // (the pointer was there before the picture)
      };
      if (img.decode) img.decode().then(ready, ready); else ready();   // (shown only once it can be drawn whole)
    });
    img.src = url;
    box.frame.appendChild(img);
    box.pics[url] = img;
    box.list.push(img);
    return img;
  }

  // ---- its size and its place: to the right of the ball ---------------------------------------------------------
  // The size is a whole number of screen pixels, as many across as down, so that the picture keeps its proportions to
  // the pixel and its border stays sharp. The settings are the catalog's, where they can be changed in Cargo.
  function fit() {
    var s = getComputedStyle(at), d = window.devicePixelRatio || 1, f = box.frame.style, size;
    if (d % 1 === 0) d = 1;   // (a whole px is whole screen pixels then; WebKit cuts half a px off the border's far sides)
    for (var i = 0; i < SETTINGS.length; i++) box.layer.style.setProperty(SETTINGS[i], s.getPropertyValue(SETTINGS[i]));
    f.width = f.height = "";
    size = parseFloat(getComputedStyle(box.frame).width) || 0;                                        // as catalog.css has it,
    size = Math.min(size, window.innerHeight - 2 * EDGE, at.getBoundingClientRect().width);           // and never more than there is room for
    box.size = Math.max(0, Math.floor(size * d + 0.01) / d);
    box.gap = parseFloat(getComputedStyle(box.layer).columnGap) || 0;
    f.width = f.height = box.size + "px";
  }
  function place() {
    var b = at.getBoundingClientRect(), d = window.devicePixelRatio || 1, s = box.size;
    if (!at.isConnected || !b.width) return;                                       // (the page is being changed: it stays where it is)
    var x = Math.min(bx + box.gap, b.right - s);                                   // right of the ball, at most to the box's right-hand line
    var y = by - s / 2;                                                            // level with the ball,
    if (b.height >= s) y = Math.max(b.top, Math.min(y, b.bottom - s));             // inside the box's lines,
    y = Math.max(EDGE, Math.min(y, window.innerHeight - EDGE - s));                // and whole in the window
    box.frame.style.transform = "translate3d(" + Math.round(x * d) / d + "px," + Math.round(y * d) / d + "px,0)";
  }
  function wake() { if (!raf && !off) raf = requestAnimationFrame(glide); }
  function glide() {   // a frame of the ball's way to the mouse, and the thumbnail with it (it stops when they are there)
    raf = 0;
    if (off || !at || !known) return;
    try {
      bx += (mx - bx) * GLIDE;
      by += (my - by) * GLIDE;
      if (Math.abs(mx - bx) < 0.1 && Math.abs(my - by) < 0.1) { bx = mx; by = my; } else wake();
      place();
    } catch (e) { stop(e); }
  }

  // ---- showing: the picture fades in over whatever shows, which stays whole under it until it is in ----------
  function has(el, cls) { return el.classList.contains(cls); }
  function zOf(el) { return parseInt(el.style.zIndex, 10) || 0; }
  function fadeOf(el) {   // ms: the fade catalog.css sets (the row's)
    var v = String(getComputedStyle(el).transitionDuration || "0").split(",")[0], n = parseFloat(v) || 0;
    return /ms\s*$/.test(v) ? n : n * 1000;
  }
  function cut(el) {   // gone at once, without a fade (it is out of sight, under a whole picture)
    el.classList.add(CUT);
    el.classList.remove(ON);
    el.classList.remove(HELD);
    void getComputedStyle(el).opacity;
    el.classList.remove(CUT);
  }
  function show(img) {   // img: the picture to show; null: none
    if (img === box.current) return;
    var list = box.list, i, o;
    clearTimeout(box.hold);
    box.hold = 0;
    if (!img) {
      for (i = 0; i < list.length; i++) { list[i].classList.remove(ON); list[i].classList.remove(HELD); }   // (each fades out from where it is)
    } else if (has(img, HELD)) {
      // still there, whole, under the picture(s) that began to fade in over it (the pointer came straight back):
      // those fade back out, showing it again
      for (i = 0; i < list.length; i++) {
        o = list[i];
        if (o !== img && zOf(o) > zOf(img)) { o.classList.remove(ON); o.classList.remove(HELD); }
      }
      img.classList.remove(HELD);
      img.classList.add(ON);
    } else {
      img.style.zIndex = String(++box.z);
      for (i = 0; i < list.length; i++) {
        o = list[i];
        if (o !== img && has(o, ON)) { o.classList.remove(ON); o.classList.add(HELD); }
      }
      img.classList.add(ON);
    }
    box.current = img;
    if (img) {
      var tries = 0;
      box.hold = setTimeout(function whole() {   // in whole: what was under it goes
        box.hold = 0;
        try {
          if (++tries < 40 && parseFloat(getComputedStyle(img).opacity) < 1) { box.hold = setTimeout(whole, 50); return; }   // (a slow computer: not yet)
          for (var k = 0; k < list.length; k++) if (list[k] !== img && has(list[k], HELD)) cut(list[k]);
        } catch (e) { stop(e); }
      }, fadeOf(img) + 50);
    }
  }
  function present() {   // the picture that is wanted, as soon as it is there (none: nothing)
    var img = box.want && box.want.__fxReady ? box.want : null;
    if (img) { fit(); place(); wake(); }
    show(img);
  }
  function point(row) {   // the pointer is now on this row (null: on none)
    if (!box) return;
    var cat = null, url = "";
    if (row && known && hover.matches) for (var i = 0; i < cats.length; i++) if (cats[i].contains(row)) cat = cats[i];
    if (cat) url = urlOf(row);
    if (url) at = cat;
    box.want = url ? pic(url) : null;
    present();
  }
  function clear() {   // nothing showing, at once
    if (!box) return;
    clearTimeout(box.hold);
    box.hold = 0;
    for (var i = 0; i < box.list.length; i++) cut(box.list[i]);
    box.current = box.want = null;
  }

  // ---- following the pointer: the row it is on is the row that lights up ---------------------------------------
  function rowAt(t) {
    if (t && t.nodeType === 3) t = t.parentNode;
    return t && t.closest ? t.closest(ROW) : null;
  }
  function hovered() {
    var rows = document.querySelectorAll(ROW);
    for (var i = 0; i < rows.length; i++) if (rows[i].matches(":hover")) return rows[i];
    return null;
  }
  function on(row) { if (row !== lastRow) { lastRow = row; point(row); } }
  function onMove(e) {
    if (off) return;
    try {
      var first = !known;
      known = true;
      mx = e.clientX;
      my = e.clientY;
      if (first || !at) { bx = mx; by = my; }   // (the ball starts where the mouse is first seen)
      if (first && cats.length) { lastRow = rowAt(e.target); point(lastRow); }   // (it may be on a row already)
      if (at) wake();
    } catch (x) { stop(x); }
  }
  function onOver(e) {
    if (off || !cats.length) return;
    try {
      if (!known || !e.relatedTarget) { known = true; mx = bx = e.clientX; my = by = e.clientY; }   // (it came into the window: there at once)
      on(rowAt(e.target));
    } catch (x) { stop(x); }
  }
  function onOut(e) {   // (the pointer left the window; a move to another element is an "over" there)
    if (off || !cats.length || e.relatedTarget) return;
    try { on(null); } catch (x) { stop(x); }
  }
  function lookAgain() {   // after a scroll or a resize, the rows move under a still pointer: the one it is on now
    wake();
    clearTimeout(settle);
    settle = setTimeout(function () {
      if (off || !cats.length) return;
      try { on(hovered()); } catch (x) { stop(x); }
    }, 150);
  }
  function onResize() {
    if (off || !box || !at) return;
    try { fit(); } catch (x) { return stop(x); }
    lookAgain();
  }

  // ---- finding the catalogs (also when Cargo puts the page in again) ---------------------------------------------
  function scan() {
    soon = 0;
    if (off) return;
    try {
      if (location.pathname !== lastPath) { lastPath = location.pathname; clear(); lastRow = null; }   // another page: nothing left showing from the last one
      var found = hover.matches ? document.getElementsByClassName("fx-catalog") : [], now = [], added = false, i, j;
      for (i = 0; i < found.length; i++) {
        if (editing(found[i]) || !usable(found[i])) continue;
        now.push(found[i]);
        if (cats.indexOf(found[i]) < 0) added = true;
      }
      if (now.length) {
        if (!box) box = make();
        if (!box.layer.isConnected && box.put++ < 20) document.body.appendChild(box.layer);   // (20: never fight over the page)
        if (getComputedStyle(box.layer).position !== "fixed") now = [];   // (not drawn by catalog.css: the pictures would lie in the page)
      }
      cats = now;
      if (!cats.length) {   // no catalog on this page: no layer
        at = lastRow = null;
        if (box) { clear(); box.layer.style.display = "none"; }
        return;
      }
      box.layer.style.display = "";
      if (cats.indexOf(at) < 0) at = cats[0];
      for (i = 0; i < cats.length; i++) {
        var rows = rowsOf(cats[i]);
        for (j = 0; j < rows.length; j++) { var url = urlOf(rows[j]); if (url) pic(url); }
      }
      if (added || (lastRow && !lastRow.isConnected)) { lastRow = hovered(); point(lastRow); }   // (the page came in under a still pointer)
    } catch (e) { stop(e); }
  }
  function stop(e) {   // whatever went wrong: no pictures, the catalog as it always is
    warn(e);
    off = true;
    clearInterval(timer);
    cancelAnimationFrame(raf);
    try { clearTimeout(box.hold); box.layer.parentNode.removeChild(box.layer); } catch (x) {}
    cats = [];
  }

  function start() {
    try {
      if (!document.body) return;
      base = scriptBase();
      for (var t in THUMBS) if (Object.prototype.hasOwnProperty.call(THUMBS, t)) MAP[key(t)] = THUMBS[t];
      hover = window.matchMedia("(hover: hover)");
      if (hover.addEventListener) hover.addEventListener("change", scan); else if (hover.addListener) hover.addListener(scan);
      document.addEventListener("mousemove", onMove, true);
      document.addEventListener("mouseover", onOver, true);
      document.addEventListener("mouseout", onOut, true);
      window.addEventListener("scroll", lookAgain, true);
      window.addEventListener("resize", onResize);
      lastPath = location.pathname;
      scan();
      // Cargo puts pages in (and changes them) as the visitor moves around the site: look again whenever the page changes
      new MutationObserver(function () { if (!soon && !off) soon = setTimeout(scan, 50); }).observe(document.body, { childList: true, subtree: true });
      timer = setInterval(scan, 400);   // (a page shown again without being put in anew)
    } catch (e) { stop(e); }
  }

  if (window.__fxThumbsLoaded) return;
  window.__fxThumbsLoaded = true;
  try { if (window.self !== window.top) return; } catch (e) { return; }   // (inside a frame, e.g. Cargo's editor: nothing)
  try {
    if (document.body) start();
    else document.addEventListener("DOMContentLoaded", start);
  } catch (e) { warn(e); }
})();
