/* Clock tick - loaded into Cargo through jsDelivr, as its OWN script (see README.md).
   While the clock in the site menu is up, it ticks like a fine Swiss mechanical watch: the beat of the movement, eight
   times a second (28,800 beats an hour, the beat of IWC's modern in-house movements), each beat the three tiny knocks of
   a lever escapement ringing briefly through the steel - alternately "tick" and "tock", and never two exactly alike.
   The beats are locked to the clock's second hand (both read the same time, the visitor's own clock), so each whole
   second the hand reaches falls on a beat. For visitors who ask for less motion the hand moves once a second, and
   then the clock ticks once a second, with the hand.
   The press on the hamburger that opens the menu is what lets the browser make a sound (no sound before that). The
   ticking comes up softly as the clock arrives and dies away quickly and smoothly as soon as the menu is closed - by
   the X, Escape, a click outside, a link in the menu, or the page going - with nothing ringing on after.
   Right above the clock is its switch, "TICKING  (circle) ON": in the type of ABOUT and WORKS and the menu's colors, it
   slides in and out with the clock, with a line under it like the menu's own lines; TICKING starts where the clock
   starts and ON / OFF end where it ends. A click on the circle turns the ticking off completely (it dies away and the
   sound card stops; the circle empties, OFF fades in) and on again, and the visitor's choice is remembered (in their
   browser) on every page and the next visit.

   The sound is made right here in the browser (there is no sound file to load). It stands on its own: apart from its
   switch (its own layer, with its own style) it never changes the page, the clock, the menu or the hamburger, nor
   anything site.js, pagefade.js or typewriter.js do - it listens for the class fx-clock-up that site.js puts on <html>
   while the clock is up. Whatever goes wrong, the site carries on, silently, exactly as before. Plain ES5, so it
   parses everywhere. */
(function () {
  "use strict";
  if (window.__fxTickLoaded) return;
  window.__fxTickLoaded = true;

  // ---- what can be set here ------------------------------------------------------------------------------
  var BEATS = 8;         // beats a second while the second hand sweeps: 8 = 28,800 an hour, the beat of IWC's modern
                         // in-house movements (6 = 21,600, a vintage watch; 5 = 18,000, a slow hand-wound calibre)
  var VOLUME = 0.04;     // how loud the ticking is, 0 to 1: 0.04 is quiet, in the background - a fine watch nearby
                         // (0.02 almost nothing, 0.08 clearly there; each doubling is a clear step louder)
  var FADE_IN = 400;     // ms the ticking takes to come up as the clock arrives
  var FADE_OUT = 180;    // ms the ticking takes to die away once the menu is closed
  var TONE = 1;          // 1 = as made; lower is deeper and warmer (0.9), higher is finer and brighter (1.1)
  var SWITCH = true;     // the TICKING ON / OFF switch above the clock (false: no switch, the ticking is always on)
  var SWITCH_FADE = 400; // ms the switch takes to fade between ON and OFF
  // ----------------------------------------------------------------------------------------------------------

  var LAG = 15;          // ms: the screen shows the hand a frame after its time is read, so each beat sounds that much later
  var AHEAD = 0.25;      // s of beats handed to the sound card in advance (so it keeps time even if the page is busy)
  var PASS = 50;         // ms between those hand-overs
  var KINDS = 6;         // differently made ticks, and as many tocks: no two beats in a row are the same
  var WAKE = 4000;       // ms the sound card stays ready after a press on the hamburger that brought no clock
  var REST = 1500;       // ms after the ticking has died away before the sound card is let go

  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC || !window.MutationObserver) return;            // no sound in this browser: nothing changes
  var root = document.documentElement;
  var motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  var ctx = null, out = null, sounds = null;   // the sound card, the volume, the made beats ([ticks, tocks])
  var on = false;          // the ticking is meant to be heard (coming up, or up)
  var loop = 0;            // the hand-over timer: runs while there is ticking (also while it dies away)
  var endAt = 0;           // while dying away: the sound-card time after which nothing more is played
  var lastAt = -1;         // sound-card time of the last beat handed over
  var booked = [];         // beats handed over and not yet over: { src, at }
  var lastKind = [-1, -1], leaving = false, leaveTimer = 0, restTimer = 0, wasUp = false;
  var KEY = "fx-ticking";  // where the visitor's choice is kept (localStorage): "off", or "on"
  var allowed = !SWITCH || readChoice();   // the visitor wants the ticking (the switch is ON)
  var sw = null;           // the switch's button, once it is made

  function warn(e) { try { console.warn("[fx] clock tick:", e); } catch (x) {} }
  function quiet(p) { if (p && p.then) p.then(null, function () {}); }   // a refused resume() or suspend() is no error here

  // ---- the sound --------------------------------------------------------------------------------------------
  // One beat, as sound samples (sr a second). A lever escapement makes three tiny knocks a few thousandths of a second
  // apart: the roller jewel unlocking the pallet fork, the impulse, and the escape wheel tooth dropping onto the pallet
  // stone (the clearest). Each rings briefly through the movement and the steel case: these are the rings,
  // [pitch Hz, how long it rings ms, how loud]. A "tock" is the other pallet stone: a touch lower, softer and later.
  var RINGS = [
    [760, 3.5, 0.18], [1180, 5, 0.3], [1730, 4, 0.15], [2470, 6, 0.65], [2890, 4.5, 0.35], [3320, 5, 0.9], [3480, 4, 0.4],
    [4390, 4, 0.8], [5120, 3.2, 0.45], [5680, 3, 0.55], [6450, 2.4, 0.35], [7370, 2.2, 0.35], [8420, 1.7, 0.18], [9580, 1.4, 0.15]
  ];
  function beatSamples(sr, tock, tone) {
    var n = Math.round(sr * 0.06), mix = new Float32Array(n), force = new Float32Array(n), i, j, k, end = 0;
    function jit(a) { return (Math.random() * 2 - 1) * a; }
    // the knocks: [at ms, strength, width ms, how much of it is scrape rather than knock]
    var knocks = [[0.4 + jit(0.12), 0.3, 0.1, 0.25], [2.8 + jit(0.25), 0.1, 1.2, 1], [(tock ? 7.6 : 6.9) + jit(0.25), 1, 0.14, 0.2]];
    for (k = 0; k < knocks.length; k++) {
      var kn = knocks[k], at = Math.round(kn[0] / 1000 * sr), w = Math.max(2, Math.round(kn[2] / 1000 * sr));
      for (i = 0; i < w && at + i < n; i++) {
        var h = 0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / w);
        force[at + i] += kn[1] * h * ((1 - kn[3]) / (w / 2) + kn[3] * jit(1) * 2.8 / Math.sqrt(w));
        end = Math.max(end, at + i + 1);
      }
    }
    for (j = 0; j < RINGS.length; j++) {
      var f = RINGS[j][0] * tone * (tock ? 0.955 : 1) * (1 + jit(0.012)), tau = RINGS[j][1] / 1000;
      var g = RINGS[j][2] * (1 + jit(0.15)) * (tock && j < 3 ? 1.3 : 1);
      if (f > sr * 0.45) continue;
      var r = Math.exp(-1 / (tau * sr)), th = 2 * Math.PI * f / sr, c = 2 * r * Math.cos(th), r2 = r * r, s = Math.sin(th) * g, y1 = 0, y2 = 0;
      var stopAt = Math.min(n, end + Math.ceil(8 * tau * sr));   // after that the ring has faded to nothing (-70 dB)
      for (i = 0; i < stopAt; i++) { var y = force[i] + c * y1 - r2 * y2; y2 = y1; y1 = y; mix[i] += y * s; }
    }
    for (i = 0; i < n; i++) mix[i] += force[i] * 0.06;        // a breath of the knock itself, for a clean edge
    biquad(mix, sr, false, 350, 0.707);                         // nothing below the watch (no rumble)
    biquad(mix, sr, true, Math.min(9000 * tone, sr * 0.45), 0.707);   // and soft at the very top (no hiss)
    var peak = 0, fadeN = Math.round(sr * 0.008);
    for (i = 0; i < n; i++) {
      if (i > n - fadeN) mix[i] *= 0.5 - 0.5 * Math.cos(Math.PI * (n - i) / fadeN);   // ends on silence
      if (Math.abs(mix[i]) > peak) peak = Math.abs(mix[i]);
    }
    var level = (tock ? 0.9 : 1) * (1 + jit(0.07)) / (peak || 1);
    for (i = 0; i < n; i++) mix[i] *= level;
    return mix;
  }
  function biquad(x, sr, low, f0, q) {
    var w0 = 2 * Math.PI * f0 / sr, cs = Math.cos(w0), al = Math.sin(w0) / (2 * q), a0 = 1 + al, a1 = -2 * cs, a2 = 1 - al;
    var b0 = low ? (1 - cs) / 2 : (1 + cs) / 2, b1 = low ? 1 - cs : -(1 + cs), b2 = b0, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (var i = 0; i < x.length; i++) {
      var y = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
      x2 = x1; x1 = x[i]; y2 = y1; y1 = y; x[i] = y;
    }
  }
  // ---- end of the sound -------------------------------------------------------------------------------------

  // The beats are made ahead, a few at a time in quiet moments after the page has loaded, so the press on the hamburger
  // never waits for them (made at 48,000 samples a second; the browser converts that to the sound card's own rate).
  var SR = 48000, made = [[], []];
  function makeOne() { var t = made[0].length <= made[1].length ? 0 : 1; made[t].push(beatSamples(SR, t === 1, TONE)); }
  function allMade() { return made[0].length >= KINDS && made[1].length >= KINDS; }
  function prepare() {
    var idle = window.requestIdleCallback ? function (cb) { window.requestIdleCallback(cb, { timeout: 3000 }); }
      : function (cb) { setTimeout(function () { cb(null); }, 100); };
    (function slice() {
      if (allMade()) return;
      idle(function (dl) {
        try {
          do { makeOne(); } while (!allMade() && dl && dl.timeRemaining() > 5);
          slice();
        } catch (e) { warn(e); }
      });
    })();
  }
  function makeSounds() {
    while (!allMade()) makeOne();                             // a press before they were all made: the rest now
    return made.map(function (set) {
      return set.map(function (d) {
        var b = ctx.createBuffer(1, d.length, SR);
        if (b.copyToChannel) b.copyToChannel(d, 0); else b.getChannelData(0).set(d);
        return b;
      });
    });
  }

  // ---- keeping time with the second hand ----------------------------------------------------------------------
  // The sound-card time at which a beat has to start to be HEARD at clock time ms (milliseconds, as Date.now() - the
  // same clock the second hand reads), allowing for the time the sound takes to come out of the speakers.
  function cardTime(ms) {
    var perfNow = performance.now(), perf = ms - (Date.now() - perfNow);
    var guess = ctx.currentTime + (perf - perfNow) / 1000 - (ctx.outputLatency || 0) - (ctx.baseLatency || 0);
    var ts = ctx.getOutputTimestamp ? ctx.getOutputTimestamp() : null;
    if (ts && ts.contextTime > 0 && ts.performanceTime > 0) {
      var t = ts.contextTime + (perf - ts.performanceTime) / 1000;
      if (Math.abs(t - guess) < 1) return t;
    }
    return guess;
  }
  // ...and the other way round: the clock time at which sound-card time t is heard
  function clockTime(t) { var now = Date.now(); return now + (t - cardTime(now)) * 1000; }

  // Hand the beats of the next moment to the sound card. Beat k is heard at clock time k x (1000 / BEATS) ms (+ LAG):
  // every one of them where the sweeping hand is at an exact eighth of a second, every eighth one on a whole second.
  function book() {
    try {
      var now = ctx.currentTime, i;
      for (i = booked.length - 1; i >= 0; i--) if (booked[i].at < now - 0.1) booked.splice(i, 1);
      if (on && !wanted()) { stop(); return; }                // never misses the clock going away
      if (!on && (now > endAt + 0.1 || ctx.state !== "running")) { rest(); return; }   // died away (or silent anyway): done
      if (ctx.state !== "running" || !ctx.currentTime) return;   // not allowed yet, or interrupted: wait
      var step = motionQuery && motionQuery.matches ? 1000 : 1000 / BEATS;
      var last = on ? now + AHEAD : Math.min(now + AHEAD, endAt);
      var from = clockTime(now + 0.004) - LAG, to = clockTime(last) - LAG;
      for (var k = Math.ceil(from / step); k * step <= to; k++) {
        var at = cardTime(k * step + LAG);
        if (at > now && at > lastAt + step / 2000) play(at, k);
      }
    } catch (e) { warn(e); silence(); }
  }
  function play(at, k) {
    var kind = k % 2 ? 1 : 0, set = sounds[kind], i = Math.floor(Math.random() * set.length);
    if (i === lastKind[kind]) i = (i + 1) % set.length;
    lastKind[kind] = i;
    var src = ctx.createBufferSource();
    src.buffer = set[i];
    src.playbackRate.value = 1 + (Math.random() - 0.5) * 0.01;   // the slightest life in the pitch
    src.connect(out);
    src.onended = function () { try { src.disconnect(); } catch (e) {} };
    src.start(at);
    booked.push({ src: src, at: at });
    lastAt = at;
  }

  // ---- on and off -----------------------------------------------------------------------------------------------
  function fade(to, ms) {
    var g = out.gain, now = ctx.currentTime, v = g.value;
    g.cancelScheduledValues(now);
    g.setValueAtTime(v, now);
    if (to > 0) g.linearRampToValueAtTime(to, now + ms / 1000);
    else g.setTargetAtTime(0, now, ms / 4600);                // dies away evenly: a hundredth of the volume (-40 dB) at the end
    return now + ms / 1000;
  }
  function start() {
    if (!ctx || !sounds) return;                              // never allowed by a press: stays silent
    on = true;
    clearTimeout(restTimer);
    if (ctx.state !== "running") quiet(ctx.resume());
    fade(VOLUME, FADE_IN);
    if (!loop) loop = setInterval(book, PASS);
    book();
  }
  function stop(ms) {
    on = false;
    if (!ctx) return;
    var end = fade(0, ms == null ? FADE_OUT : ms);
    endAt = end - Math.min(0.02, (end - ctx.currentTime) / 4);   // the very end of the fade is near silence: no beat starts in it
    for (var i = booked.length - 1; i >= 0; i--) {
      if (booked[i].at > endAt) { try { booked[i].src.stop(0); } catch (e) {} booked.splice(i, 1); }   // beats after the end: taken back
    }
    lastAt = booked.length ? booked[booked.length - 1].at : -1;
    if (!loop) loop = setInterval(book, PASS);
  }
  function rest() {
    clearInterval(loop);
    loop = 0;
    clearTimeout(restTimer);
    restTimer = setTimeout(sleep, REST);
  }
  function sleep() {
    if (!ctx || on || loop) return;
    if (ctx.state === "running" && ctx.suspend) quiet(ctx.suspend());   // the sound card rests until the next press
  }
  function silence() {                                        // only if something went wrong: everything off at once
    try {
      on = false;
      clearInterval(loop);
      loop = 0;
      if (out) { out.gain.cancelScheduledValues(0); out.gain.value = 0; }
      for (var i = 0; i < booked.length; i++) { try { booked[i].src.stop(0); } catch (e) {} }
      booked = [];
      lastAt = -1;
    } catch (e) {}
  }

  // The browser only lets a page make a sound after a press, so the sound card is readied by the press on the hamburger.
  function unlock() {
    if (!ctx) {
      ctx = new AC();
      out = ctx.createGain();
      out.gain.value = 0;
      out.connect(ctx.destination);
      sounds = makeSounds();
    }
    if (ctx.state !== "running") quiet(ctx.resume());
    var s = ctx.createBufferSource();                         // a silent sound inside the press: older iPhones need it
    s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    s.connect(ctx.destination);
    s.start(0);
    if (!on && !loop) { clearTimeout(restTimer); restTimer = setTimeout(sleep, WAKE); }
  }

  function clockUp() { return root.classList.contains("fx-clock-up"); }
  function clockSeen() {                                      // site.css hides the clock on a short screen
    var d = document.querySelector(".fx-clock-dock");
    return !!d && getComputedStyle(d).display !== "none";
  }
  function wanted() { return allowed && clockUp() && !leaving && !document.hidden && clockSeen(); }
  function update() {
    try {
      var want = wanted();
      if (want && !on) start(); else if (!want && on) stop();
    } catch (e) { warn(e); silence(); }
  }

  // A link followed from the open menu (ABOUT, WORKS ...): the page is about to change, so the ticking dies away now
  // rather than being cut off when the page goes. If no new page comes after all, it carries on.
  function followsLink(e) {
    if (!e.isTrusted || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return false;
    var a = e.target.closest("a[href]");
    if (!a || a.hasAttribute("download")) return false;
    var tg = (a.getAttribute("target") || "").toLowerCase();
    if (tg && tg !== "_self" && tg !== "_top" && tg !== "_parent") return false;
    var h = (a.getAttribute("href") || "").trim();
    if (!h || h.charAt(0) === "#" || /^(javascript|mailto|tel):/i.test(h)) return false;
    var u = new URL(h, location.href);
    return !(u.hash && u.href.split("#")[0] === location.href.split("#")[0]);
  }
  // Readied as early in the press as the browser allows: as a mouse button or key goes down (starting the sound card
  // takes a moment the first time, and this way it happens before the click opens the menu, never holding it up), or
  // as a finger lifts. The click itself readies it too, for browsers that only count that.
  function press(e) {
    try {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest(".fx-nav-burger")) {
        if (!allowed) return;                                 // switched off: no sound card at all
        if ((e.type === "pointerdown" && e.pointerType !== "mouse") || (e.type === "keydown" && e.key !== "Enter" && e.key !== " ")) return;
        unlock();
        return;
      }
      if (on && e.type === "click" && followsLink(e)) {
        leaving = true;
        update();
        clearTimeout(leaveTimer);
        leaveTimer = setTimeout(function () { leaving = false; update(); }, 3000);
      }
    } catch (err) { warn(err); }
  }

  // ---- the switch above the clock: TICKING  (circle) ON / OFF ---------------------------------------------------
  // TICKING is in the type of ABOUT and WORKS (Cargo's text style cmsubtitlebasic: Inter SemiBold, letter-spacing
  // -0.054em) at the menu's text size (--fx-menu-font); ON / OFF the same size and spacing in Inter Light; the circle is
  // as tall as the letters. All in the menu's text color (--fx-menu-ink: the four color pairs of site.js). It is its own
  // layer, placed and sliding exactly like the clock (the measures of .fx-clock-dock in site.css), and keeps the clock's
  // own room free beneath it. TICKING starts at the clock's left edge; ON / OFF end at its right edge - their last
  // stroke, not just their box (fitWords) - and the circle keeps the same distance from the word, so it glides a little
  // as OFF (wider) and ON take each other's place. Where one line would not fit the clock's width with a clear gap (the
  // menu's text is big), the circle and ON / OFF go onto a second line, still ending at the clock's right edge.
  function readChoice() { try { return localStorage.getItem(KEY) !== "off"; } catch (e) { return true; } }
  function saveChoice(v) { try { localStorage.setItem(KEY, v ? "on" : "off"); } catch (e) {} }
  var SWITCH_CSS = [
    // Inter Light, for ON / OFF: from the same copy of Inter as the clock's digits (jsDelivr, npm @fontsource/inter)
    '@font-face { font-family: "FX Inter"; font-style: normal; font-weight: 300; font-display: swap;',
    '  src: url("https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.0/files/inter-latin-300-normal.woff2") format("woff2"); }',
    '.fx-tick {',
    '  position: fixed;',
    '  right: var(--fx-menu-pad, 1.5rem);',
    '  bottom: calc(var(--fx-menu-pad, 1.5rem) + 0.5rem + env(safe-area-inset-bottom, 0px));',
    '  width: calc(var(--fx-clock-w, max(var(--fx-menu-w, 30%), 280px)) - 2 * var(--fx-menu-pad, 1.5rem));',
    '  max-width: calc(100vw - 2 * var(--fx-menu-pad, 1.5rem));',
    '  z-index: 2147482990;',
    '  pointer-events: none;',
    '  direction: ltr;',
    '  text-align: left;',
    '  font-size: var(--fx-menu-font, clamp(2.25rem, 4vw, 4.5rem));',
    '  line-height: 1.1;',
    '  color: var(--fx-menu-ink, #D6C6B0);',
    '  -webkit-font-smoothing: antialiased;',
    '  -moz-osx-font-smoothing: grayscale;',
    '  visibility: hidden;',
    '  opacity: 0;',
    '  transform: translateX(calc(100% + 2 * var(--fx-menu-pad, 1.5rem)));',
    '  transition: transform var(--fx-menu-ms, 0.5s) cubic-bezier(0.22, 0.8, 0.2, 1), opacity 0.3s ease, visibility 0s linear var(--fx-menu-ms, 0.5s);',
    '}',
    'html.fx-clock-up .fx-tick {',
    '  visibility: visible;',
    '  opacity: 1;',
    '  transform: none;',
    '  transition: transform var(--fx-menu-ms, 0.5s) cubic-bezier(0.22, 0.8, 0.2, 1), opacity 0.3s ease, visibility 0s;',
    '}',
    // TICKING, a clear gap at least, then the circle and ON / OFF pushed to the clock's right edge (onto the line under
    // TICKING if they do not fit beside it)
    '.fx-tick-row { display: flex; flex-wrap: wrap; align-items: flex-start; column-gap: 0.75em; row-gap: 0; }',
    // (Cargo's text style gives TICKING its font, weight and spacing, as it does ABOUT and WORKS; these are only a backup)
    ':where(.fx-tick-label) { font-family: Inter, sans-serif; font-weight: 600; letter-spacing: -0.054em; }',
    '.fx-tick .fx-tick-label {',
    '  display: block; margin: 0 !important; padding: 0 !important;',
    '  font-size: 1em !important; line-height: 1.1 !important; color: inherit !important;',
    '  white-space: nowrap; pointer-events: auto;',
    '}',
    '.fx-tick .fx-tick-switch {',
    '  all: unset; box-sizing: border-box; display: inline-flex; align-items: center; height: 1.1em; margin-left: auto;',
    '  font-size: 1em; line-height: 1.1; color: inherit; white-space: nowrap; cursor: pointer; pointer-events: auto;',
    '  -webkit-tap-highlight-color: transparent;',
    '}',
    '.fx-tick .fx-tick-switch:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }',
    '.fx-tick-dot {',
    '  box-sizing: border-box; flex: none; width: 0.75em; height: 0.75em; margin-right: 0.364em; border-radius: 50%;',
    '  border: max(1px, 0.03em) solid currentColor; background-color: currentColor;',
    '  transition: background-color ' + SWITCH_FADE + 'ms ease, transform ' + SWITCH_FADE + 'ms ease;',
    '}',
    '.fx-tick-switch[aria-checked="false"] .fx-tick-dot { background-color: transparent; }',
    // ON is narrower than OFF: the circle moves up to it, keeping the same distance from the word (--fx-tick-d: fitWords)
    '.fx-tick-switch[aria-checked="true"] .fx-tick-dot { transform: translateX(var(--fx-tick-d, 0em)); }',
    '.fx-tick-state { display: inline-grid; justify-items: end; }',
    '.fx-tick-state > span {',
    '  grid-area: 1 / 1; font-family: "FX Inter", Inter, sans-serif; font-weight: 300; letter-spacing: -0.054em; line-height: 1.1;',
    '  transition: opacity ' + Math.round(SWITCH_FADE * 0.6) + 'ms ease;',
    '}',
    '.fx-tick-switch[aria-checked="true"] .fx-tick-off, .fx-tick-switch[aria-checked="false"] .fx-tick-on { opacity: 0; }',
    // the words fade through: the one going fades out at once, the one coming fades in as the other has all but gone
    // (the two never stand on top of each other); the circle fills or empties, and moves, over the whole time
    '.fx-tick-switch[aria-checked="true"] .fx-tick-on, .fx-tick-switch[aria-checked="false"] .fx-tick-off { transition-delay: ' + Math.round(SWITCH_FADE * 0.4) + 'ms; }',
    // the last stroke of each word exactly on the clock's right edge (N and F end a little inside their box: fitWords)
    '.fx-tick-on { transform: translateX(var(--fx-tick-on-x, 0em)); }',
    '.fx-tick-off { transform: translateX(var(--fx-tick-off-x, 0em)); }',
    // The line under the switch is an <hr> like the menu's own two, so Cargo draws it exactly as it draws them (its hr
    // style: 2px on the home and works pages, 1px elsewhere), as wide as they are and 0.5rem under the letters' line,
    // like the menu's last line under WORKS; and as far above the clock as the menu's first line is above ABOUT's
    // capitals (0.5rem + 0.177em). In the menu's colors as theirs are (site.css does this for the menu's own lines).
    '.fx-tick .fx-tick-rule { margin-bottom: calc(0.5rem + 0.177em) !important; }',
    'html.fx-menu-themed .fx-tick .fx-tick-rule { border-color: var(--fx-menu-ink) !important; color: var(--fx-menu-ink) !important; }',
    'html.fx-menu-themed .fx-tick .fx-tick-rule[data-fx-rule="fill"] { background-color: var(--fx-menu-ink) !important; }',
    // the clock's own room under it (its picture is 442 / 1003 as tall as it is wide)
    '.fx-tick-room { height: 0; padding-top: 44.068%; }',
    '@media (max-height: 520px) { .fx-tick { display: none; } }',
    '@media (prefers-reduced-motion: reduce) { .fx-tick { transition: none; } .fx-tick-dot { transition: background-color ' + SWITCH_FADE + 'ms ease; } }',
    '@media print { .fx-tick { display: none; } }'
  ].join("\n");
  var box = null, following = false;
  function makeSwitch() {
    try {
      if (!SWITCH || box || !document.body) return;
      var st = document.createElement("style");
      st.setAttribute("data-fx", "tick");
      st.textContent = SWITCH_CSS;
      (document.head || root).appendChild(st);
      box = document.createElement("div");
      box.className = "fx-tick";
      box.setAttribute("data-fx", "tick");
      box.innerHTML =
        '<div class="fx-tick-row">' +
        '<span class="fx-tick-label cmsubtitlebasic" aria-hidden="true">TICKING</span>' +
        '<button type="button" class="fx-tick-switch" role="switch" aria-label="Ticking sound">' +
        '<span class="fx-tick-dot" data-fx-reflect aria-hidden="true"></span>' +   // (data-fx-reflect: the cursor inverts over it, as over the hamburger)
        '<span class="fx-tick-state" aria-hidden="true"><span class="fx-tick-on">ON</span><span class="fx-tick-off">OFF</span></span>' +
        '</button></div>' +
        '<hr class="fx-tick-rule" aria-hidden="true">' +
        '<div class="fx-tick-room" aria-hidden="true"></div>';
      sw = box.querySelector(".fx-tick-switch");
      showChoice();
      sw.addEventListener("click", toggle);
      var row = box.firstChild;
      // A click on the switch (or on TICKING beside it) is a click in the menu, not outside it: the menu stays open
      row.addEventListener("click", function (e) { e.stopPropagation(); });
      // Cargo's own menu page, if that is the menu, closes on a press outside it: its presses are kept from it too
      ["pointerdown", "mousedown", "touchstart"].forEach(function (type) {
        row.addEventListener(type, function (e) { if (!document.querySelector(".fx-menu.fx-open")) e.stopPropagation(); });
      });
      // The page behind stays put while the menu is open, with the pointer over the switch too
      ["wheel", "touchmove"].forEach(function (type) {
        row.addEventListener(type, function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
      });
      document.body.appendChild(box);
      followClock();
      fitWords();
      markRule();
      // measured again once Inter Light is in (asked for now, so it is there before the menu opens)
      if (document.fonts && document.fonts.load) {
        document.fonts.load('300 1em "FX Inter"').then(fitWords, function () {});
        if (document.fonts.ready) document.fonts.ready.then(fitWords, function () {});
      }
    } catch (e) { warn(e); }
  }
  // As wide as the clock also when Cargo's own menu page is the menu (site.js then gives the clock that page's width)
  function followClock() {
    var dock = document.querySelector(".fx-clock-dock");
    if (!box || following || !dock) return;
    following = true;
    var copy = function () {
      var w = dock.style.getPropertyValue("--fx-clock-w");
      if (w) box.style.setProperty("--fx-clock-w", w); else box.style.removeProperty("--fx-clock-w");
    };
    copy();
    new MutationObserver(copy).observe(dock, { attributes: true, attributeFilter: ["style"] });
  }
  // ON / OFF end exactly at the clock's right edge, by their last stroke: Inter's N and F end a little inside their box
  // (and browsers differ on the letter-spacing after a last letter), so each word's ink is measured and the word moved
  // by the difference; the circle then keeps the same distance from ON as from OFF. In em, so it holds at any size.
  var pen = null;
  function fitWords() {
    try {
      if (!box) return;
      var on = box.querySelector(".fx-tick-on"), off = box.querySelector(".fx-tick-off"), cs = getComputedStyle(on);
      var fs = parseFloat(cs.fontSize), wOn = on.getBoundingClientRect().width / fs, wOff = off.getBoundingClientRect().width / fs;
      if (!fs || !wOn || !wOff) return;                       // not laid out (hidden on a short screen): next time
      if (!pen) pen = document.createElement("canvas").getContext("2d");
      if (!pen) return;
      pen.font = "300 100px " + cs.fontFamily;
      var ls = parseFloat(cs.letterSpacing) / fs || 0;
      var ink = function (w) {                                 // from the word's start to its last stroke, in em
        var r = pen.measureText(w).actualBoundingBoxRight;
        return typeof r === "number" ? r / 100 + (w.length - 1) * ls : NaN;
      };
      var xOn = wOn - ink("ON"), xOff = wOff - ink("OFF");
      if (!isFinite(xOn) || !isFinite(xOff) || Math.abs(xOn) > 0.3 || Math.abs(xOff) > 0.3) return;   // not measurable here
      box.style.setProperty("--fx-tick-on-x", xOn.toFixed(4) + "em");
      box.style.setProperty("--fx-tick-off-x", xOff.toFixed(4) + "em");
      box.style.setProperty("--fx-tick-d", (wOff - wOn + xOn - xOff).toFixed(4) + "em");
    } catch (e) { warn(e); }
  }
  // Which way Cargo draws the line on this page - a border (home and works pages) or a filled strip (elsewhere) - so it
  // is colored the same way as the menu's own lines (site.js marks theirs the same way)
  function markRule() {
    try {
      var hr = box && box.querySelector(".fx-tick-rule");
      if (!hr) return;
      var kind = parseFloat(getComputedStyle(hr).borderTopWidth) > 0 ? "border" : "fill";
      if (hr.getAttribute("data-fx-rule") !== kind) hr.setAttribute("data-fx-rule", kind);
    } catch (e) { warn(e); }
  }
  function showChoice() { if (sw) sw.setAttribute("aria-checked", allowed ? "true" : "false"); }
  // A click on the circle: OFF - the ticking dies away (and stays off); ON - it comes up again. This press is also what
  // lets the browser play it, if the menu was opened while it was off.
  function toggle() {
    try {
      allowed = !allowed;
      saveChoice(allowed);
      showChoice();
      if (allowed) unlock();
      update();
    } catch (e) { warn(e); silence(); }
  }

  try {
    if (document.body) makeSwitch(); else document.addEventListener("DOMContentLoaded", makeSwitch);
    // The same choice in another tab of the site: follow it here too
    window.addEventListener("storage", function (e) {
      if (!SWITCH || (e.key !== KEY && e.key !== null)) return;
      allowed = readChoice();
      showChoice();
      update();
    });
    // On window, before anything else on the page: the hamburger's own handlers keep its presses to themselves
    ["pointerdown", "mousedown", "keydown", "touchend", "click"].forEach(function (type) { window.addEventListener(type, press, true); });
    wasUp = clockUp();
    new MutationObserver(function () {
      var up = clockUp();
      if (up === wasUp) return;
      wasUp = up;
      if (up) { followClock(); fitWords(); markRule(); }
      if (!up) { leaving = false; clearTimeout(leaveTimer); }
      update();
    }).observe(root, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("visibilitychange", update);    // another tab: the ticking pauses, and comes back with the page
    window.addEventListener("resize", function () { if (on || clockUp()) update(); });
    window.addEventListener("pagehide", function () { if (on) stop(40); });
    window.addEventListener("pageshow", function (e) { if (e.persisted) update(); });
    if (document.readyState === "complete") prepare(); else window.addEventListener("load", prepare);
  } catch (e) { warn(e); }
})();
