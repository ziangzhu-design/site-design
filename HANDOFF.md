# Handoff

For a fresh session picking up this repository. Read this first, then `README.md`, which describes every design on the
site in full. Written 2026-12-21, at the end of the session that redesigned the project catalog on the works page and
gave its projects thumbnails that show on hover and follow the cursor.

## The goal

This repository holds the custom CSS and JavaScript of the portfolio site https://ziangzhu.site (built in Cargo 3).
Cargo loads the files from jsDelivr, pinned to a commit, through lines in Cargo's site-wide HTML panel. The work is
design refinements, one request at a time, asked for by the user in conversation. The site as it stood on Dec 3 (commit
`55b6c53`) is final in the user's eyes ("perfect, and it goes on from there"): new work is added on top of it and never
reworks it.

The last session redesigned the project catalog on the works page (/home) from the user's mockup: `catalog.css` plus new
content for the page, which the user pastes into Cargo themselves; at the user's request, a small addition to `site.js`
so that the cursor inverts over the catalog's lines; then a hover effect (a row lights up under the pointer); then, again
in `site.js`, the ball inverting over the whole of a lit row; then the projects' thumbnails, shown while a project's row
is lit (`thumbnails.js`, the pictures in `thumbs/`), then a border round them like the box's lines, then the thumbnails
at half that size and following the cursor. The catalog, its hover, the ball and the first version of the thumbnails
(888px, at the right of the box, no border) are live (seven lines on `6c893c9`); the border and the new size and place
were handed over together on 2026-12-21 (seven lines on `a1be6f6`), see "The exact next step".

## What's done

### Project catalog (2026-12-21)

Committed straight to the default branch, `claude/sharp-franklin-efcb9c`, as the user asked (they named it as the
branch the earlier sessions' designs were applied on); no pull request.

- **The design** (the user's mockup, 1694 x 1060): one box of rows, a row per project, the title on the left and its
  label small at the bottom right, tan lines round the box and between the rows. The user asked to keep the font and
  "the same text size for the title of the project only", to make it "an editable element in Cargo so I can adjust it
  manually", and for the box to fit "the browser and screen dimensions". `README.md` ("Project catalog on the works
  page") describes the result in full.
- **The content is Cargo text**, not built by a script: in /home's Code View the catalog is one
  `<div class="fx-catalog">` with a line per project, `<span class="cmtitlebasicalt-">Title<span
  class="cmtextbasicalt">Label</span></span>` (the README has the block). It replaces the old catalog (numbered titles,
  labels over short lines, and the two `<hr>` lines round it); the rest of the page content is unchanged, byte for byte.
  Rows, in order: Howitzer Patriot MFG (Branding), Project Huabian (Branding), Emotional Response Filter (Conceptual |
  UIUX), Architect (Typeface, linked to `architect_new` as before), Golden Record Experience (Editorial | UIUX),
  Home+Sentimental= (Editorial), NutraGo (Branding), MetGo (UIUX).
- **`catalog.css`**, pure CSS with its own Cargo line. Each row is the title's span as a `display: table`, its label a
  `table-cell` (`vertical-align: bottom`, with a bottom padding that puts the label's baseline on the title's last
  baseline). Rows overlap by the line's thickness so neighbors share one line.
- **Checked** in Playwright's Chromium on the live page with the content swapped in, at 1918 x 932, 1694 x 1060, 1440 x
  900, 2560 x 1300, 1280 x 720, 1024 x 1366, iPhone 14, iPhone SE, Pixel 7, iPad Mini and iPad landscape: no errors, no
  overflow, labels on the title's baseline within about 1px, every element above the catalog in exactly the same place,
  the box's top line exactly where the old top line was, the footer as far below the box as it was below the old bottom
  line; the cursor and the Architect link work. Edge cases (stray `<br>`s, empty or missing labels, a link or italics
  round a whole row or round a title and its label, Cargo's own border setting on a title, very long words) all hold.
- **The cursor over the box's lines** (asked for by the user after the first hand-over): `site.js` now treats the
  catalog's lines like `<hr>` rules, so the ball inverts within a few pixels of them, along them (`overCatalogLine`).
  Checked: every line and its reach at five window sizes, no flip 9px away or at the box's outside corners, text, labels,
  links and the page's own `<hr>` as before, nothing under the open menu or its darkened page, a link round a whole row,
  and no phantom lines without `catalog.css`.
- **Handed over** with the six lines and the full new /home content to paste in Code View (select all, paste). The
  lines were first handed over on `45b612b`, then on `80b7993` after the cursor change. **Live** (checked on
  2026-12-21): the user pasted the content and the six lines on `80b7993`. The content arrived identical but for one
  character: the non-breaking space that stood alone at the start of the line after the `<hr />` under the first
  sentence ("ZIANGZHU... is a multidisciplinary graphic designer") became an ordinary space, which collapses. So the
  blank line between that `<hr />` and "Who constructs bridges..." is gone, and the sentence and everything below sit
  one line higher (46.7px at 1918 x 932, 26px on an iPhone 14). The user was told, with the fix: in /home's Code View
  type `<br />` right after that `<hr />`. They did, as `<hr />` then ` <br />` on the next line, which gives exactly
  the old spacing (checked on the live page at 1918 x 932, 1440 x 900 and iPhone 14; nothing else in the content
  changed).
- **A row lights up on hover** (asked for next: "the box's color will turn into D6C6B0, and the text color inside the
  box will turn into 5E6B4E. The hover effect is a fade in and out"): the row under the pointer fills with #D6C6B0 and
  every word in it turns #5E6B4E, a 0.3s `ease` fade both ways, only on devices that hover. Checked frame by frame in
  Chromium: the colors after the fade (computed and in the pixels), a fade of about 280ms in and out with no jump, title,
  label, link and an italic word in step in every frame, the fill in step with the words and tan all along, every line
  tan in every frame, the neighbors untouched, row to row (one fades out as the next fades in), reversed half-way, all
  13 edge rows, a settings override in Cargo's CSS, no hover on iPhone 14, iPad Mini and Pixel 7, the layout identical
  to before at all 11 sizes, the cursor tests unchanged, and end to end with all six files from jsDelivr.
- **Handed over** with the six lines on `fc3a19b` (only `catalog.css` changed). **Live** (checked on 2026-12-21).
- **The ball over a lit row** (asked for next: "Yes, make the ball invert over the lit box too"; the plain white ball was
  faint on the tan): `site.js`'s `overLitRow()` makes it invert anywhere on the row under the pointer, from the moment
  the pointer is on it until it leaves, when the row's fill is drawn. Checked: 17 points round rows 2 and 3 at four
  window sizes (inside a lit row everything inverts; outside the box only the lines' reach, as before), exactly the old
  results with the old `catalog.css` (no fill), nothing beside a title without `catalog.css`, ten fill settings
  (transparent, zero alpha and invalid ones do not invert; any color that shows does), the flip at once on entering
  (fill still clear) and on leaving (fill still full), a scroll under a still pointer, all 13 edge rows, the open menu
  and its darkened page as before, the Architect link, and end to end with all six files from jsDelivr.
- **Handed over** with the six lines on `5f25a5d` (only `site.js` changed). **Live** (checked on 2026-12-21: all six
  lines on `5f25a5d`, the page content unchanged).
- **Project thumbnails on hover** (asked for next, with four 888 x 888 pictures: "when you hover over a box that is tied
  to a specific project, it shows the thumbnail of the project on the right side of the browser *within the catalog box
  (fades in and out). The thumbnail size must remain true to its size."; the first picture for Golden Record
  Experience, the second Architect, the third Emotional Response Filter, the last Home+Sentimental=). The first version
  showed them 888 x 888 against the box's right-hand line (the user's choice then: "Full size, window's right"), fading
  in and out with the row's light and crossfading from one project to the next. `thumbnails.js` (new, its own line,
  last) shows the pictures; `catalog.css` has their look. The pictures are in `thumbs/` (golden-record, architect,
  emotional-response-filter, home-sentimental `.webp`), loaded from jsDelivr on the same commit. Three are the uploads
  byte for byte. The Emotional Response Filter one came with a fully see-through first column and a 93% opaque bottom
  row (an export artifact: a 1px tan or olive stripe would have shown at its left edge): its ALPH chunk was dropped and
  the VP8X alpha flag cleared, the VP8 picture data byte for byte the same (decoded, every other pixel identical). All
  four are sRGB with no EXIF or XMP. Live: the seven lines on `6c893c9` are in Cargo's panel (checked 2026-12-21, the
  page's content unchanged).
- **A border round the thumbnails** (asked for next: "Add a border to the thumbnails in color D6C6B0, with a border
  weight similar to that of the project catalog boxes."): each picture has a border of the box's own line,
  `--fx-catalog-line` of `--fx-catalog-line-color` (2px of #D6C6B0), so it follows those settings, outside the picture,
  and it fades in and out with it. Handed over on `d77d983`, but never pasted: the next request came first.
- **Smaller thumbnails that follow the cursor** (asked for next: "Adjust the thumbnail images; they're too big and are
  blocking the project title. Make these images a bit smaller. Also, instead of placing the thumbnail to the right of
  the catalog boxes, have it follow the cursor (to the right of the cursor). Test it in a live browser, and make sure
  the image doesn't get distorted; keep the proportions right."): the pictures are 444 x 444 (half; 448 with the
  border), less in a window under about 930px high, 32px to the right of the ball and level with it, moving exactly as
  the ball does; always whole in the window, stopping with the border on the box's right-hand line. The fades, the
  crossfade, the border and the pictures are as before. `thumbnails.js` and the thumbnail part of `catalog.css` were
  rewritten for it, with one new setting, `--fx-catalog-thumb-gap`. The user was told the one thing that comes with
  "to the right of the cursor": with the pointer at the start of a title, the thumbnail covers the rest of that title.
  Asked whether it should wait past the title's end instead, the user chose "Keep it at the cursor".
  Checked on the live page with these files, in Chromium, in Firefox 162 and in WebKitGTK 2.52 (Safari's engine; real
  windows there, moved over with the system's mouse), at normal and double density:
  - the proportions: off the screen itself, at densities 0.9, 1, 1.1, 1.25, 1.5 and 2, every thumbnail as many screen
    pixels across as down, its whole border there, and the picture in it matching the user's file best unstretched
    (compared with copies 1 to 6 pixels wider, narrower, higher and lower); at double density in a 1918 x 932 window
    identical to the file, pixel for pixel. Pictures that are not square (1200 x 600, 600 x 1200, 200 x 200) keep their
    shape and are never enlarged;
  - the motion, frame by frame, slowly, quickly, in a zigzag, out of the box, at the top and the bottom of the window:
    never more than the rounding (half a pixel) off its place beside the ball, never cut off, never out of square;
  - the right picture on each of the four rows and none on the others in windows from 700 x 932 to 3440 x 1440; the
    stop at the right-hand line; the fades beginning in the same moment as the row's light, as long, the same curve; the
    page never showing through a crossfade; the pointer leaving the window and coming back elsewhere (no flight); the
    page scrolling under a still pointer; a window made smaller while it shows; the ball inverted over it (Chromium,
    Firefox); under the hamburger and the menu; nothing on phones and tablets, nothing in Cargo's editor, on the other
    pages, in print; missing and slow pictures; `data-fx-thumb`; every setting; nothing with an older or no
    `catalog.css`; the layout of the page identical at all 11 sizes; the hover, edge and cursor tests; end to end with
    all eleven files from jsDelivr.
- **Handed over** with the seven lines below on `a1be6f6`, to replace the seven on `6c893c9`: only `catalog.css` and
  `thumbnails.js` changed since then, the other files are as before; no page content to paste.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@a1be6f66ef73ee794ea99d3fdc513db06a5ba089/site.css">
<script src="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@a1be6f66ef73ee794ea99d3fdc513db06a5ba089/site.js" defer></script>
<script src="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@a1be6f66ef73ee794ea99d3fdc513db06a5ba089/pagefade.js"></script>
<script src="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@a1be6f66ef73ee794ea99d3fdc513db06a5ba089/typewriter.js" defer></script>
<script src="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@a1be6f66ef73ee794ea99d3fdc513db06a5ba089/clocktick.js" defer></script>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@a1be6f66ef73ee794ea99d3fdc513db06a5ba089/catalog.css">
<script src="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@a1be6f66ef73ee794ea99d3fdc513db06a5ba089/thumbnails.js" defer></script>
```

### Ticking sound of the menu clock (2026-12-20)

Merged into the default branch
([ziangzhu-design/site-design#1](https://github.com/ziangzhu-design/site-design/pull/1)) and live.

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
- **Cargo's HTML panel** held these five lines, all on the merge commit (checked on the live site on 2026-12-20 and
  again on 2026-12-21, before the catalog was handed over):

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@6f4d3e8b2a4c0ca5618de6e9e65baaa2e5566182/site.css">
<script src="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@6f4d3e8b2a4c0ca5618de6e9e65baaa2e5566182/site.js" defer></script>
<script src="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@6f4d3e8b2a4c0ca5618de6e9e65baaa2e5566182/pagefade.js"></script>
<script src="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@6f4d3e8b2a4c0ca5618de6e9e65baaa2e5566182/typewriter.js" defer></script>
<script src="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@6f4d3e8b2a4c0ca5618de6e9e65baaa2e5566182/clocktick.js" defer></script>
```

## Key decisions and why

### Project catalog
- **Cargo text plus a stylesheet, no script.** The user wanted to edit the catalog in Cargo, so the words, links and
  rows live in the page and `catalog.css` only styles them; nothing changes the page, and without the file the rows
  show as plain text. It is its own file and line, so the Dec 3 files stayed as they were (until the user asked for
  the cursor change in `site.js`, below).
- **The title's size is the base unit.** The title stays CM_Title_Basic_Alt at 8rem (2rem on phones), as asked, and
  every space is a share of it, measured from the mockup (title 80.26 image px): 0.4 from a line to the capitals above
  and below them, 0.226 from the left line to the title (its ink at about 0.29, as in the mockup), 0.4 from the label to
  the right line, the label 0.2355 of the title (Inter Regular: its ink matches 400, not Light; letter-spacing -0.054em,
  as measured). So the box fits any window as Cargo's text does. The mockup looks drawn at 64px titles, 15px labels and
  2px lines, viewed at 125%.
- **2px lines,** the page's own `<hr>` thickness and the mockup's at its own scale.
- **Phones:** a label of 0.2355 of a 2rem title would be about 5.6px, so on `.mobile` it is 0.5 of the title, and the
  title starts 0.4 from the line (0.226 looked cramped there).
- **A table, not flex or a float:** a table keeps all of a title's inline content (links, italics, spaces) in one
  anonymous cell; flex would drop the spaces round inline elements, and a floated label dropped under the title with an
  empty band when it did not fit beside it. With the table the title wraps instead and the label stays on its last line.
- **Robust to what Cargo's editor may do:** `display: table !important` (Cargo's border setting for text writes
  `display: inline-block` inline); `display: contents` (via `:has()`) on anything wrapped round a label together with
  title words; `<br>`s between rows or after a label hidden; links in the catalog never underlined (Cargo underlines
  links outside a text style and in CM_Text_Basic_Alt).
- **`Home+<wbr />Sentimental=`:** in windows about 4:3 or squarer that word is wider than its row, and it broke before
  the "=" (the old catalog did the same); the `<wbr />` makes it break after the "+". If Cargo's editor ever drops it,
  only that break changes.
- **Settings in Cargo:** Cargo puts its own CSS after `<customhtml>`, so a rule in Cargo's CSS editor wins over
  `catalog.css` at equal specificity: `.fx-catalog { --fx-catalog-line: 3px; }` works there (checked).
- **The cursor and the box's lines:** `site.js` inverted only over `<hr>` elements, and the lines are borders, so the
  user was asked and said yes to a change in `site.js` (a Dec 3 file). `overCatalogLine` mirrors `overRule` (same
  `RULE_REACH`, along the line only) and reads the rows' borders as drawn (`catalog.css`'s row selectors, the computed
  border widths), so it follows the settings and finds nothing without the stylesheet. Unlike `overRule` it first checks
  that the catalog is what the pointer is on (`elementFromPoint`): there are many more lines, and the open menu covers
  part of the box. The bar at the top is see-through and lets clicks through, so lines under it count, like text there.
- **The lines' color became a setting** (`--fx-catalog-line-color`, #D6C6B0) for the hover: they were `currentColor`,
  which would have turned them olive with a lit row's words (and the shared line olive at its edge). The cost: a new
  title color in Cargo's text style no longer recolors the lines; the README says to change the setting with it.
- **Hover only on `(hover: hover)`,** the same devices as the custom cursor (`site.js` stops on `(hover: none)`), so a tap
  on a phone or tablet never leaves a row lit; an iPad with a trackpad counts as touch.
- **0.3s `ease`,** the hamburger's color fade (`--fx-catalog-fade`). It stays for reduced motion: a color fade is not
  motion, and the clock's switch keeps its color fade there too (the hamburger's is dropped only because `.fx-nav` loses
  all its transitions).
- **Every element in a row gets the olive and the same transition** (`:hover *`), because labels and links carry their
  own Cargo colors; all transitions start in the same style change, so they stay in step (checked per frame, also for an
  italic word that only inherits its color, and when reversed half-way). `(0,3,0)` beats Cargo's text-style and link
  colors (`.page a.active` is `(0,2,1)`); an inline color set in Cargo's editor would still win.
- **The fill is the row's background,** which paints under its own borders, so a lit row is one solid tan box whose
  edges are the lines; the rows overlap by a line, and every line is tan, so no seam shows.
- **The ball over a lit row:** at first left as it was (plain white over the fill, faint on the tan); the user was asked,
  because it needs `site.js`, and said yes. `overLitRow()` decides by the row under the pointer, not by the fill's
  color: the cursor looks on each mouse move (and shortly after a scroll, click or key), the very moment the fill starts
  to fade in or out, so the color then is still the old one. The row is found with `elementFromPoint` plus `closest()`
  on `catalog.css`'s row selectors, so it is exactly the row that is `:hover`, and a row under the open menu or its
  darkened page is not found. It counts only when the fill is drawn: the device hovers (`catalog.css` lights rows only
  on `(hover: hover)`), the row is laid out as `catalog.css`'s box (`display: table`), and `--fx-catalog-hover-fill` is
  a color that shows (`showsColor()` lets the browser read it through a detached element's style: empty, invalid,
  `transparent` or zero alpha count as no fill, as they draw none). The flip is instant, as everywhere on the site; the
  inverted ball shows dark blue on the tan.

### Project thumbnails
- **One layer over the page, moved by the script.** `.fx-catalog-thumbs` is the last thing in the body and
  `position: fixed` (z-index 100: over the page, under the menu, the hamburger, the page fade and the ball), so it is
  placed in the window, as the ball is: a scroll does not move it at all, and nothing in the page changes. Inside the
  page it could not be: bodycopy has `contain: layout`, which makes a fixed element relative to it. The script hands
  the catalog's settings on to the layer (`SETTINGS`), so they are still set on `.fx-catalog` in Cargo.
- **It moves exactly as the ball does:** the ball covers a quarter of the way to the mouse in each frame (`site.js`,
  `cx += (x - cx) * 0.25`), and `glide()` runs the same formula from the same start, so the 32px between them never
  change, however fast the pointer goes. (If the ball's 0.25 is ever changed, change `GLIDE` too.) Only when the pointer
  comes into the window does the thumbnail start at the mouse at once, while the ball flies in from where it left: the
  thumbnail would have crossed the page as it faded in.
- **Where it stops:** at the right-hand line of the box (`min(ball + gap, line - size)`), then the cursor goes on over
  it; inside the box's top and bottom lines when the box is higher than it is; and always 16px (`EDGE`) from the top and
  bottom of the window, which counts more than the box.
- **What it covers:** the user asked for it to the right of the cursor, so at the start of a title it covers the rest of
  that title. The alternative was to hold it past the lit title's end until the cursor has passed it (for the two
  longest titles that is nearly where the first version stood, so it would not follow the cursor there). Offered both,
  the user chose to keep it at the cursor: decided, do not offer it again.
- **The size:** `min(444px, 33.1rem)`: half of 888, exactly 444 in the user's window (1918 x 932, where a rem is
  13.42px), and in lower windows in step with the titles (always about 2.6 rows). In Cargo's mobile view on a computer
  (a narrow window; a rem is larger there and the titles smaller) it is 13rem.
- **Never distorted:** the pictures have `width: auto; height: auto` under a maximum of the frame (so also never
  enlarged), and the frame is rounded down to whole device pixels, the same number across and down, and moved by whole
  device pixels (`Math.round(x * d) / d`). Without the rounding a 1.25 density could draw a picture one pixel wider than
  high, and the border blurred. At a whole density (1, 2) the size is whole CSS pixels: with 380.5px at 2x, WebKit cut
  the last half pixel off, and with it a quarter of the border on the right and at the bottom.
- **The border is each picture's own** (`box-sizing: border-box`, so the picture is the frame less two lines), not the
  frame's: it fades in and out with its picture, and in a crossfade the held picture keeps it whole under the new one,
  so it never dips.
- **With an older or no `catalog.css` nothing shows** (the layer counts only when the stylesheet makes it
  `position: fixed`; until then it is `display: none` and no picture is asked for).
- **A script for the pictures,** because the page content cannot hold them without a new paste, and `catalog.css` stays
  pure CSS. It finds the rows by their title's letters (no content change needed), and a row can name its own picture
  with `data-fx-thumb` (a name in `thumbs/`, an address, or `none`). It finds its own address through
  `document.currentScript`, so the pictures always come from the same commit as the script.
- **In step with the row's light:** the row is taken from the mouse events' own target (`mouseover`; a `mouseout` with no
  `relatedTarget` is the pointer leaving the window), the same hit test the browser uses for `:hover`, so the picture's
  fade starts in the same frame as the row's (checked: 0.2% apart in every frame). After a scroll or a resize it also
  looks at `:hover` 150ms later (Chromium sends the mouse events after a scroll too, checked).
- **The crossfade is managed by the script:** the new picture fades in on top (a rising z-index) while the old one is
  held whole under it (`fx-held`), and once the new one is in (the fade plus 50ms, and longer on a slow computer: until
  its opacity is 1) the old one is cut, without a fade, out of sight. Back to the held picture before that: the ones
  over it fade back out. Out and straight back in: it turns round where it is. Pure CSS (two simultaneous fades, or a
  delayed fade-out) dipped to the page between two pictures or jumped on a quick change of mind.
- **Ready before shown:** the pictures load as soon as the catalog is there (low priority, about 1.1 MB in all), and a
  picture shows only once it is decoded (`img.decode()`); a missing one never shows, and one still loading shows when
  it arrives if the pointer is still on its row.
- **Only on `(hover: hover)`,** the row's light's own condition: on phones and tablets nothing is built and nothing
  downloaded. Only with `catalog.css` drawing the box (rows as tables) and `--fx-catalog-thumb` set and not `none`.
- **The pointer goes through it** (`pointer-events: none`), so the rows under it still take the hover and clicks, and
  the cursor sees the row (the ball stays inverted over the thumbnail).

### Ticking sound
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

### Project catalog
- `catalog.css`: new, the whole feature. Settings at the top: `--fx-catalog-line` 2px, `--fx-catalog-line-color`
  #D6C6B0, `--fx-catalog-space` 0.4, `--fx-catalog-indent` 0.226, `--fx-catalog-label` 0.2355 (phones: label 0.5,
  indent 0.4), `--fx-catalog-hover-fill` #D6C6B0, `--fx-catalog-hover-text` #5E6B4E, `--fx-catalog-fade` 0.3s,
  `--fx-catalog-thumb` min(444px, 33.1rem) (the mobile view 13rem), `--fx-catalog-thumb-gap` 32px. The hover rules are
  the `@media (hover: hover)` block, and the thumbnails' look the block after it, at the end.
- `thumbnails.js`: new, the thumbnails' script. Settings at the top: `THUMBS` (title to picture); `GLIDE` and `EDGE`
  under it.
- `thumbs/`: new, the four pictures.
- `README.md`: `catalog.css`, `thumbnails.js` and `thumbs/` in "Files", the "Project catalog on the works page" section
  (with "A row lights up" and "A project's thumbnail"), and both lines under "Loading it in Cargo".
- `site.js`: `overCatalogLine()` and `lineWidth()`, then `overLitRow()` and `showsColor()`, added next to `overRule()`,
  and one call to each in `overText()`; nothing else in it changed.
- `HANDOFF.md`: this file, in its own commits. They change no site file, so the Cargo lines stay on `a1be6f6`.
- Not changed: `site.css`, `pagefade.js`, `typewriter.js` (still the Dec 3 bytes) and `clocktick.js`.
- In Cargo (by the user, not in this repository): /home's content, and the sixth and seventh lines in the HTML panel.

Commits: `45b612b` (`catalog.css` and the README), `80b7993` (the cursor over the catalog's lines: `site.js` and the
README), `fc3a19b` (the hover: `catalog.css` and the README), `5f25a5d` (the ball over a lit row: `site.js` and the
README), `6c893c9` (the thumbnails: `thumbnails.js`, `thumbs/`, `catalog.css` and the README), `d77d983` (the
thumbnails' border: `catalog.css` and the README), `a1be6f6` (smaller, and following the cursor: `thumbnails.js`,
`catalog.css` and the README).

### Ticking sound
- `clocktick.js`: new, the whole feature. Settings at the top: `BEATS` 8, `VOLUME` 0.04, `FADE_IN` 400, `FADE_OUT` 180,
  `TONE` 1, `SWITCH` true, `SWITCH_FADE` 400.
- `README.md`: the "Ticking sound of the menu clock" section, and its line under "Loading it in Cargo".
- `HANDOFF.md`: the handoff notes, in their own commit (`566c36e`). They change no site file, so the Cargo lines stayed
  on `6f4d3e8`.
- Not changed, and not to be changed unless the user asks: `site.css`, `site.js`, `pagefade.js` and `typewriter.js`
  (the same bytes as on Dec 3, `55b6c53`, until the catalog session added to `site.js`), and the clock's design (drawn
  in `site.js`, colored in `site.css`).

Commits: `7775d3b` (the sound), `540a3c3` (softer), `1cc7a8d` (the switch, quieter), `7d810e1` (README), `5b60b9b`
(alignment), `0fa3b7a` (the line), merged as `6f4d3e8`.

## Open TODOs

- **The new thumbnails in Cargo:** the user replaces the seven lines on `6c893c9` with the seven on `a1be6f6`; until
  then the first version is live (888px, at the right of the box, no border).
- **Safari and phones:** the thumbnails were tested in Chromium, Firefox and WebKitGTK (Safari's engine on Linux, not
  Safari itself); everything else in Chromium only, with phones emulated. Not yet checked in Safari or on a real iPhone
  (the ball's inverting, Safari's audio, the iPhone's silent switch, the ink alignment and the catalog's baselines under
  other font renderers). WebKitGTK here draws the inverted ball white, on the live site as well as with these files: it
  does not paint `mix-blend-mode` on such a layer, so it says nothing about Safari. Only if the user asks or has a
  device at hand.
- **Ultracode:** see Gotchas, if the user brings it up.

## The exact next step

Check whether the smaller, following thumbnails are live: fetch https://ziangzhu.site/home with a browser User-Agent
and look for `site-design@a1be6f66ef73ee794ea99d3fdc513db06a5ba089/` on all seven lines in `<customhtml>` (it is in the
HTML, see Gotchas), `thumbnails.js` the last. If they changed anything else in Cargo, re-read the page before working
on it. Then ask for the next design request.

## Gotchas

### Working with the user
- Messages marked "(not website design)" or "(not site design)" are about something else (git, sessions, settings).
  Answer them in plain words, with no code at all: the user asked for that.
- **The hand-over format:** when a design change is finished, end with one sentence and then all the Cargo lines in one
  block, every line on the new full commit id, in the order above (`site.css`, `site.js`, `pagefade.js`,
  `typewriter.js`, `clocktick.js`, `catalog.css`, `thumbnails.js`), for example: "Replace the five lines in Cargo's
  HTML panel with these. Only `clocktick.js` changed, but all five use the new commit, and `pagefade.js` still has no
  `defer`:". Steps in Cargo itself (such as page content to paste) come before that sentence. When the user asks for
  the lines, give exactly that block, not test scripts or reports (one was deleted at the user's request).
- Change only what was asked, and say plainly afterwards what changed and what did not: the user checks.
- The Dec 3 design is final: never touch the four Dec 3 files or the clock's design unless asked. (`site.js` has two
  additions since, both asked for on 2026-12-21: the cursor over the catalog's lines, and over a lit row.)
- **Colors:** #D6C6B0 tan, #5E6B4E olive, #A0522D sienna, #2B2A28 near-black. Menu pairs (background: text and lines):
  #5E6B4E: #D6C6B0, #D6C6B0: #5E6B4E, #2B2A28: #A0522D, #A0522D: #2B2A28; any other background keeps Cargo's design.
  New menu elements follow these pairs. **Type:** Inter.
- Pictures the user uploads (such as the switch mockup) do not carry over between sessions; the README describes the
  result. The project thumbnails are the exception: they are in `thumbs/`.
- No pull request unless asked; the user merges.

### Loading through jsDelivr and Cargo
- Pin a full commit id, never a branch or a short id (jsDelivr caches those). After a push, check that jsDelivr serves
  each file identical to the repository (curl it, then cmp) before handing over lines.
- Every script has a guard (`__fxLoaded`, `__fxFadeLoaded`, `__fxTypewriterLoaded`, `__fxTickLoaded`,
  `__fxThumbsLoaded`): if a file's line is in the panel twice, only the first copy runs, so a stale line left above a
  new one silently wins.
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
- **Order of styles:** `<customhtml>` (the HTML panel's lines) is the first thing in `<body>`, and Cargo's own site CSS
  (the text styles) comes after it. So at equal specificity Cargo's CSS wins over this repository's stylesheets.
- **Text styles** are classes on spans (CM_Title_Basic_Alt is `.cmtitlebasicalt-`, CM_Text_Basic_Alt
  `.cmtextbasicalt`), each `display: block`, with a `.mobile` rule for phones (`body.mobile`, Cargo's mobile view, also
  on a portrait tablet such as 1024 x 1366; not on an iPad held sideways). Links inside each style have their own rule
  (`.cmtitlebasicalt- a` is not underlined; `.cmtextbasicalt a` and `bodycopy a` are).
- **Page content** is stored as HTML (Code View shows it). It is in the site's HTML twice: inside `<bodycopy>` and in
  `__PRELOADED_STATE__` (`pages.byId.<page id>.content`; /home is `G2902109730`). Cargo keeps custom HTML in it (a
  `<style>` block on `/`, `data-` attributes in the menu), and its documentation says classes of one's own can be used;
  the `fx-catalog` class came through the user's paste intact. Cargo's editor once wrote an inline `display:
  inline-block; border-width: 0rem; ...` onto a title span (its border setting for text).
- **A non-breaking space alone on a line can be lost** on the way into Cargo: in the pasted /home content the one at
  the start of a line, between an `<hr />` and a `<column-set>`, came back as an ordinary space (which collapses, so its
  blank line went), while those next to words came through. In content handed over, make a blank line with `<br />`, as
  Cargo itself does, not with a lone `&nbsp;`; after a paste, diff the live content against what was given.
- Inter's metrics (for lining things up by the letters): ascent 0.969, descent 0.241, capitals 0.727 of the size. In a
  line of height 1.2 the capitals start 0.2367 below its top and the baseline is 0.236 above its bottom.

### Testing (Playwright's Chromium is installed)
- Test on the live site by routing the jsDelivr URL of the file under test to the local file (`context.route` on
  `cdn.jsdelivr.net/gh/ziangzhu-design/site-design@*/clocktick.js`, fulfilled with the file on disk).
- Launch with `--autoplay-policy=user-gesture-required`, so sound behaves as in a real browser (nothing before a press).
- Cargo answers 403 to Playwright's own `route.fetch()`. To rewrite a page's HTML in a test, fetch it with curl and a
  browser User-Agent instead.
- The cursor's "grow over a link" class, `fx-link`, is on `.fx-cursor`, not on `<html>`.
- To test new page content, rewrite both copies of it in the fetched HTML (`<bodycopy>` and `__PRELOADED_STATE__`;
  escape `</` in the JSON) and add the new line to both copies of the HTML panel (`<customhtml>` and
  `site.custom_html`), then route `https://ziangzhu.site/home` to that HTML. Full-page and element screenshots show the
  fixed hamburger wherever it fell, sometimes over the content: that is the screenshot, not the page.
- To test a whole new set of lines, put them all on a made-up commit (`TESTCOMMIT`) in both copies of the HTML panel and
  route every `site-design@TESTCOMMIT/...` request to the working copy (the thumbnails included).
- Playwright's `waitUntil: 'networkidle'` also waits for slow pictures: to test a picture that loads late, go to the page
  with `'domcontentloaded'`.
- A picture's see-through edges: decode it on a canvas and look at the alpha of its first and last rows and columns.
- The thumbnail's pixels: the hamburger (fixed, in `nav.fx-nav`) is drawn over it near the top right of the window, so
  leave the nav's rects out when comparing. To take away a style a test added, keep the handle `addStyleTag` returns:
  the last `<style>` in the document is Cargo's.
- Screen densities that are not whole (1.1, 1.25, 1.5, zoom): Playwright's `deviceScaleFactor` draws them a pixel off;
  start Chromium with `--force-device-scale-factor=1.25` and use `viewport: null` for what a real screen shows.
- **Firefox and WebKit:** Playwright's own builds cannot be downloaded here. What worked: Firefox and geckodriver from
  conda-forge; WebKitGTK and `webkit2gtk-driver` from Ubuntu's packages; each on its own Xvfb screen, driven over
  WebDriver, the mouse moved with `xdotool` and the screen read with ffmpeg's `x11grab`. The page came through a small
  local proxy that answers `http://ziangzhu.site/home` with today's page, the seven lines pointing at the working copy,
  and passes everything else on. For WebKit give that proxy to MiniBrowser itself (`--proxy=http://...`): the driver's
  own proxy setting makes it speak TLS to the proxy, and all of Cargo's files fail. Firefox needs the container's
  certificate through `distribution/policies.json`. WebKit draws in software there, 5 to 20 frames a second, so wait for
  the ball to come to rest before measuring, and read the fades from `document.getAnimations()`, not from frames.

### Git
- The default branch is `claude/sharp-franklin-efcb9c`, not `main` (`main` exists, at `6f4d3e8`, behind it; it is not
  used). Until 2026-12-20 each session worked on its own `claude/...` branch and the user merged it; on 2026-12-21 the
  user asked for the work to go straight onto `claude/sharp-franklin-efcb9c`. Ask the user which they want.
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
