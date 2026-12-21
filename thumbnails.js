/* Thumbnails - loaded into Cargo through jsDelivr, as its OWN script (see README.md).
   On the works page (/home), while the pointer is on a project's row in the catalog (catalog.css), the project's
   thumbnail shows at the right of the catalog's box: it fades in as the row lights up and out as the row goes back,
   and from one project's thumbnail to the next it crossfades. Where it sits and how big it is (888px, as the
   pictures are) is set in catalog.css. The pictures are in this repository's thumbs folder.

   Only where there is a pointer that hovers (a computer), as the row's light: phones and tablets never even download
   the pictures. It changes nothing in Cargo's page but its own layer of pictures, laid over the box, and it does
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
  var script = document.currentScript;   // (known only now, while this file runs)
  var MAP = {}, base = "", cats = [], hover = null, lastRow = null, lastPath = "", off = false, soon = 0, settle = 0, timer = 0;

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

  // ---- a catalog's layer of pictures, laid over its box (catalog.css places it) ------------------------------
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
  function make(cat) {
    var layer = document.createElement("div"), frame = document.createElement("div");
    layer.className = LAYER;
    layer.setAttribute("aria-hidden", "true");
    frame.className = FRAME;
    layer.appendChild(frame);
    cat.appendChild(layer);
    cat.__fxThumbsMade = (cat.__fxThumbsMade || 0) + 1;
    return { el: cat, layer: layer, frame: frame, pics: {}, list: [], current: null, want: null, z: 0, hold: 0 };
  }
  function drop(c) {
    clearTimeout(c.hold);
    if (c.layer.parentNode) c.layer.parentNode.removeChild(c.layer);
  }
  function pic(c, url) {   // the picture, loading as soon as the catalog is there, so that it is ready when the pointer comes
    var img = c.pics[url];
    if (img) return img;
    img = document.createElement("img");
    img.alt = "";
    img.decoding = "async";
    img.draggable = false;
    img.setAttribute("fetchpriority", "low");
    img.addEventListener("load", function () {
      var ready = function () {
        img.__fxReady = true;
        if (c.want === img && !off) { try { show(c, img); } catch (e) { stop(e); } }   // (the pointer was there before the picture)
      };
      if (img.decode) img.decode().then(ready, ready); else ready();   // (shown only once it can be drawn whole)
    });
    img.src = url;
    c.frame.appendChild(img);
    c.pics[url] = img;
    c.list.push(img);
    return img;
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
  function show(c, img) {   // img: the picture to show; null: none
    if (img === c.current) return;
    var list = c.list, i, o;
    clearTimeout(c.hold);
    c.hold = 0;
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
      img.style.zIndex = String(++c.z);
      for (i = 0; i < list.length; i++) {
        o = list[i];
        if (o !== img && has(o, ON)) { o.classList.remove(ON); o.classList.add(HELD); }
      }
      img.classList.add(ON);
    }
    c.current = img;
    if (img) {
      c.hold = setTimeout(function () {   // in whole: what was under it goes
        c.hold = 0;
        try { for (var k = 0; k < list.length; k++) if (list[k] !== img && has(list[k], HELD)) cut(list[k]); } catch (e) { stop(e); }
      }, fadeOf(img) + 50);
    }
  }
  function point(row) {   // the pointer is now on this row (null: on none)
    for (var i = 0; i < cats.length; i++) {
      var c = cats[i], want = null;
      if (row && hover.matches && c.el.contains(row)) { var url = urlOf(row); if (url) want = pic(c, url); }
      c.want = want;
      show(c, want && want.__fxReady ? want : null);
    }
  }
  function clear(c) {   // nothing showing, at once
    clearTimeout(c.hold);
    c.hold = 0;
    for (var i = 0; i < c.list.length; i++) cut(c.list[i]);
    c.current = c.want = null;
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
  function onOver(e) {
    if (off || !cats.length) return;
    try { var row = rowAt(e.target); if (row !== lastRow) { lastRow = row; point(row); } } catch (x) { stop(x); }
  }
  function onOut(e) {   // (the pointer left the window; a move to another element is an "over" there)
    if (off || !cats.length || e.relatedTarget) return;
    try { lastRow = null; point(null); } catch (x) { stop(x); }
  }
  function lookAgain() {   // after a scroll or a resize, the rows move under a still pointer: the one it is on now
    clearTimeout(settle);
    settle = setTimeout(function () {
      if (off || !cats.length) return;
      try { var row = hovered(); if (row !== lastRow) { lastRow = row; point(row); } } catch (x) { stop(x); }
    }, 150);
  }

  // ---- finding the catalogs (also when Cargo puts the page in again) ---------------------------------------------
  function scan() {
    soon = 0;
    if (off) return;
    try {
      if (location.pathname !== lastPath) {   // another page: nothing left showing from the last one
        lastPath = location.pathname;
        for (var a = 0; a < cats.length; a++) clear(cats[a]);
        lastRow = null;
      }
      cats = cats.filter(function (c) { if (c.el.isConnected && c.layer.parentNode === c.el) return true; drop(c); return false; });
      if (!hover.matches) return;
      var found = document.getElementsByClassName("fx-catalog"), made = false;
      for (var i = 0; i < found.length; i++) {
        var cat = found[i], c = null;
        for (var j = 0; j < cats.length; j++) if (cats[j].el === cat) c = cats[j];
        if (editing(cat) || !usable(cat) || (!c && cat.__fxThumbsMade > 20)) {   // (20: never fight Cargo over its page)
          if (c) { drop(c); cats.splice(cats.indexOf(c), 1); }
          continue;
        }
        if (!c) { c = make(cat); cats.push(c); made = true; }
        var rows = rowsOf(cat);
        for (var r = 0; r < rows.length; r++) { var url = urlOf(rows[r]); if (url) pic(c, url); }
      }
      if (made) { lastRow = hovered(); point(lastRow); }   // (the page came in under a still pointer)
    } catch (e) { stop(e); }
  }
  function stop(e) {   // whatever went wrong: no pictures, the catalog as it always is
    warn(e);
    off = true;
    clearInterval(timer);
    for (var i = 0; i < cats.length; i++) { try { drop(cats[i]); } catch (x) {} }
    cats = [];
  }

  function start() {
    try {
      if (!document.body) return;
      base = scriptBase();
      for (var t in THUMBS) if (Object.prototype.hasOwnProperty.call(THUMBS, t)) MAP[key(t)] = THUMBS[t];
      hover = window.matchMedia("(hover: hover)");
      var changed = function () { if (off) return; if (!hover.matches) { lastRow = null; try { point(null); } catch (x) { stop(x); } } scan(); };
      if (hover.addEventListener) hover.addEventListener("change", changed); else if (hover.addListener) hover.addListener(changed);
      document.addEventListener("mouseover", onOver, true);
      document.addEventListener("mouseout", onOut, true);
      window.addEventListener("scroll", lookAgain, true);
      window.addEventListener("resize", lookAgain);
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
