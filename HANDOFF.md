# Handoff

For a fresh session picking up this repository. Read this first, then `README.md`, which describes every design on the
site in full. Written 2026-12-20, at the end of the session that added the ticking sound to the menu clock.

## The goal

This repository holds the custom CSS and JavaScript of the portfolio site https://ziangzhu.site (built in Cargo 3).
Cargo loads the files from jsDelivr, pinned to a commit, through lines in Cargo's site-wide HTML panel. The work is
design refinements, one request at a time, asked for by the user in conversation. The site as it stood on Dec 3 (commit
`55b6c53`) is final in the user's eyes ("perfect, and it goes on from there"): new work is added on top of it and never
reworks it.

The last session added a ticking sound to the clock in the site menu, with an ON / OFF switch. That work is finished,
merged and live. The user moved to a new session to work with Ultracode on (see "Ultracode" under Gotchas).

## What's done

Everything below is merged into the default branch, `claude/sharp-franklin-efcb9c`
([ziangzhu-design/site-design#1](https://github.com/ziangzhu-design/site-design/pull/1)), and live on the site.

- **Ticking sound** (`clocktick.js`, its own script with its own Cargo line): while the menu clock is up it ticks like a
  fine Swiss mechanical watch (the brief: human-centered, comforting, clean, mechanical, artisanal; "think of the
  movement of an IWC watch"). Eight beats a second (28,800 an hour, the beat of IWC's modern in-house movements), each
  beat the three tiny knocks of a lever escapement, made in the browser with Web Audio (no sound file), tick and tock
  alternating, never two exactly alike. Locked to the second hand: both read the visitor's own clock (one tick a second
  for devices that ask for less motion, as the hand then moves once a second).
- **Start and stop:** it can only start from the press on the hamburger that opens the menu (browsers allow no sound
  before a press). It comes up over 0.4 s as the clock arrives and dies away in 0.18 s on any close (X, Escape, a click
  outside, ABOUT / WORKS, the page going), with no click and nothing ringing on. Silent in a background tab and on
  screens 520px tall or less (the clock is hidden there).
- **Volume:** 0.4, then 0.08, then 0.04 (`VOLUME`), each time at the user's request.
- **The switch**, "TICKING ● ON" / "TICKING ○ OFF" right above the clock, from the user's mockup. OFF turns the sound
  off completely: it dies away in 0.18 s, the sound card is suspended, the menu stays open, and while OFF the hamburger
  does not even create the sound card. The choice is kept in `localStorage` (`fx-ticking`): on every page, after a
  reload, on the next visit and in other tabs. ON for a first visit.
- **Alignment:** TICKING starts at the clock's left edge; ON / OFF end exactly at its right edge, by the last stroke of
  the letters.
- **A line under the switch**, like the menu's own two lines.
- `README.md` describes all of it ("Ticking sound of the menu clock").
- **Cargo's HTML panel** holds these five lines, all on the merge commit (checked on the live site on 2026-12-20):

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@6f4d3e8b2a4c0ca5618de6e9e65baaa2e5566182/site.css">
<script src="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@6f4d3e8b2a4c0ca5618de6e9e65baaa2e5566182/site.js" defer></script>
<script src="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@6f4d3e8b2a4c0ca5618de6e9e65baaa2e5566182/pagefade.js"></script>
<script src="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@6f4d3e8b2a4c0ca5618de6e9e65baaa2e5566182/typewriter.js" defer></script>
<script src="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@6f4d3e8b2a4c0ca5618de6e9e65baaa2e5566182/clocktick.js" defer></script>
```

## Key decisions and why

- **Its own file and its own line.** The Dec 3 files stay byte for byte as they were, the sound can be removed by
  deleting one line, and if anything in it fails the site carries on silently. It does not hook into `site.js`: it
  watches the class `fx-clock-up` that `site.js` puts on `<html>` while the clock is up.
- **Made in the browser, no sound file.** Nothing to load, exact timing, and every beat slightly different, which is
  what makes it sound mechanical rather than looped. Beats are handed to the sound card 0.25 s ahead (`AHEAD`, every
  50 ms, `PASS`) and sound 15 ms late (`LAG`, the frame the hand is drawn in), so it keeps time while the page is busy.
- **Eight beats a second:** the hand sweeps, so a fast beat suits it, and every whole second the hand reaches falls on a
  beat.
- **A quick, smooth stop (0.18 s):** the brief asked for a stop that is neither abrupt nor leaves sound ringing on.
- **Very quiet (0.04):** the user asked twice for quieter. The site is a portfolio that employers look at, so the sound
  stays in the background.
- **OFF means off:** in the user's words, the switch is "to turn the ticking sound off completely". After the fade the
  sound card is suspended (`REST`, 1.5 s later), and while OFF none is created.
- **Type and colors of the switch:** TICKING uses Cargo's text style of ABOUT and WORKS (`cmsubtitlebasic`: Inter
  SemiBold, letter-spacing -0.054em) at the menu's size (`--fx-menu-font`), so it changes with them. ON / OFF are Inter
  Light from the same jsDelivr copy of Inter as the clock's digits ("FX Inter"). Its color is the menu's text color, so
  it follows the four color pairs.
- **ON and OFF fade through, not across:** ON fades out over 60% of `SWITCH_FADE` and OFF fades in after 40% of it.
  Right-aligned, a crossfade put the two words on top of each other.
- **Aligned by ink, not by box:** a box-aligned ON ended about 0.04em short of the clock's edge (N and F carry side
  space). `fitWords()` measures each word's last stroke on a canvas and moves the word over by the difference. The
  circle keeps its distance from the word, so it glides 0.38em as ON and OFF change places.
- **One line or two, by the window's shape:** Cargo's rem on a computer is 1.44% of the window's height, so the text
  grows with the height. TICKING, the circle and OFF share one line on phones and in windows about 7:4 or wider;
  otherwise the circle and ON / OFF go onto the line under TICKING.
- **The line is a real `<hr>`,** so Cargo's own rule styles apply to it exactly as to the menu's lines (a 2px top border
  in #D6C6B0 on `/` and `/home`, whose page CSS says so; a 1px fill elsewhere). `markRule()` tags it
  `data-fx-rule="border"` or `"fill"`, as `site.js` does for the menu's lines, so it takes the menu's colors. The
  spacing copies the menu's rhythm: 0.5rem under the switch's line, 0.5rem + 0.177em above the clock.

## Files changed

- `clocktick.js`: new, the whole feature. Settings at the top: `BEATS` 8, `VOLUME` 0.04, `FADE_IN` 400, `FADE_OUT` 180,
  `TONE` 1, `SWITCH` true, `SWITCH_FADE` 400.
- `README.md`: the "Ticking sound of the menu clock" section, and its line under "Loading it in Cargo".
- `HANDOFF.md`: this file. It changes no site file, so the Cargo lines stay on `6f4d3e8`.
- Not changed, and not to be changed unless the user asks: `site.css`, `site.js`, `pagefade.js` and `typewriter.js`
  (the same bytes as on Dec 3, `55b6c53`), and the clock's design (drawn in `site.js`, colored in `site.css`).

Commits: `7775d3b` (the sound), `540a3c3` (softer), `1cc7a8d` (the switch, quieter), `7d810e1` (README), `5b60b9b`
(alignment), `0fa3b7a` (the line), merged as `6f4d3e8`.

## Open TODOs

- **Real browsers:** everything was tested in Playwright's Chromium on the live site, with phones emulated. Not yet
  checked in Safari, in Firefox or on a real iPhone (Safari's audio, the iPhone's silent switch, the ink alignment under
  other font renderers). Only if the user asks or has a device at hand.
- **Ultracode:** it was not available in the old session. Turn it on at the start of the new one if the user wants it
  (see Gotchas).
- **Nothing else is pending.** No design request is open.

## The exact next step

Once the user has Ultracode on (they open `/config` in the new session, switch on Dynamic workflows, then send
`/effort ultracode` on its own; only they can do this, and `get_session` shows whether it took), ask for the next design
request. Change no file before then.

## Gotchas

### Working with the user
- Messages marked "(not website design)" or "(not site design)" are about something else (git, sessions, settings).
  Answer them in plain words, with no code at all: the user asked for that.
- **The hand-over format:** when a design change is finished, end with one sentence and then all the Cargo lines in one
  block, every line on the new full commit id, in the order above, for example: "Replace the five lines in Cargo's HTML
  panel with these. Only `clocktick.js` changed, but all five use the new commit, and `pagefade.js` still has no
  `defer`:". When the user asks for the lines, give exactly that block, not test scripts or reports (one was deleted at
  the user's request).
- Change only what was asked, and say plainly afterwards what changed and what did not: the user checks.
- The Dec 3 design is final: never touch the four Dec 3 files or the clock's design unless asked.
- **Colors:** #D6C6B0 tan, #5E6B4E olive, #A0522D sienna, #2B2A28 near-black. Menu pairs (background: text and lines):
  #5E6B4E: #D6C6B0, #D6C6B0: #5E6B4E, #2B2A28: #A0522D, #A0522D: #2B2A28; any other background keeps Cargo's design.
  New menu elements follow these pairs. **Type:** Inter.
- Pictures the user uploads (such as the switch mockup) do not carry over between sessions; the README describes the
  result.
- No pull request unless asked; the user merges.

### Loading through jsDelivr and Cargo
- Pin a full commit id, never a branch or a short id (jsDelivr caches those). After a push, check that jsDelivr serves
  each file identical to the repository (curl it, then cmp) before handing over lines.
- Every script has a guard (`__fxLoaded`, `__fxFadeLoaded`, `__fxTypewriterLoaded`, `__fxTickLoaded`): if a file's line
  is in the panel twice, only the first copy runs, so a stale line left above a new one silently wins.
- `pagefade.js` has no `defer` on purpose: it must run before the first paint, so pages loaded anew (ABOUT / WORKS)
  start in the right color.
- The live panel can be read without the Cargo editor: the site's HTML carries it in `<customhtml>` and in
  `__PRELOADED_STATE__` (`site.custom_html`).
- The repository is public (jsDelivr's `/gh/` serves only public repositories): keep private details out of files and
  commits.

### Cargo
- On a computer Cargo's rem is 1.44% of the window's height (on an iPhone 14 it is 11.808px). The menu's text is
  `clamp(2.25rem, 4vw, 4.5rem)`, so layouts change with the window's shape, not just its width.
- Rules: Cargo's base `hr` is a 1px fill (`rgba(0,0,0,0.6)`); the page CSS of `/` and `/home` makes it a 2px top border
  in #D6C6B0 (`!important`). `site.js` themes the menu's rules by `data-fx-rule` ("border" or "fill").
- `/` is currently the "UNDER MAJOR RECONSTRUCTION" page (Cargo's homepage); the works page with the typing titles is
  `/home`, and About is `/about-me`.
- The clock is an SVG in design units 1003 x 442; the right edge of its dark panel is the clock's right edge, where
  ON / OFF end.

### Testing (Playwright's Chromium is installed)
- Test on the live site by routing the jsDelivr URL of the file under test to the local file (`context.route` on
  `cdn.jsdelivr.net/gh/ziangzhu-design/site-design@*/clocktick.js`, fulfilled with the file on disk).
- Launch with `--autoplay-policy=user-gesture-required`, so sound behaves as in a real browser (nothing before a press).
- Cargo answers 403 to Playwright's own `route.fetch()`. To rewrite a page's HTML in a test, fetch it with curl and a
  browser User-Agent instead.
- The cursor's "grow over a link" class, `fx-link`, is on `.fx-cursor`, not on `<html>`.

### Git
- The default branch is `claude/sharp-franklin-efcb9c`, not `main` (`main` exists, at the same commit). Each session
  works on its own `claude/...` branch, and the user merges it into the default branch.
- A session cannot change repository settings such as the default branch: the proxy refuses those writes. The user does
  that on GitHub (Settings, General, Default branch).

### Ultracode
- It is a switch separate from the effort level (the old session ran at `max`). With it on, Claude plans each
  substantial task as a dynamic workflow of agents working in parallel, which uses noticeably more tokens.
- In the old cloud session, `/effort ultracode` answered "Ultracode needs dynamic workflows turned on (see /config)",
  even after the user said they had switched Dynamic workflows on, and `/effort [Ultracode]` (with brackets) was an
  unknown option. So: switch on Dynamic workflows in `/config` inside the session itself, then send `/effort ultracode`
  on its own, lowercase, without brackets (or open `/effort`, press Tab, then Enter). `get_session` shows
  `flag_settings.ultracode` and `ultracode_unavailable`.
