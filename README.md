# site-design

Custom CSS/JS for https://ziangzhu.site (Cargo 3), loaded through jsDelivr.

## Files
- `site.css` - styles
- `site.js` - behavior
- `pagefade.js` - the page change fade (a separate, optional script: see below)
- `typewriter.js` - the typing title sentences on the home page (a separate, optional script: see below)
- `clocktick.js` - the ticking sound of the clock in the menu and its ON / OFF switch (a separate, optional script:
  see below)
- `catalog.css` - the look of the project catalog on the works page (a separate stylesheet: see below)
- `thumbnails.js` - the projects' thumbnails in the catalog, shown while a project's row is lit (a separate, optional
  script: see below), and `thumbs/` - the thumbnails themselves

## What's in it
- **Navigation bar** - fixed to the top with a hamburger on the right. The hamburger changes
  color to stand out from the page background (the list is `HAMBURGER_COLORS` at the top of
  `site.js`): olive page -> tan hamburger, tan page -> olive hamburger, near-black page ->
  sienna hamburger, sienna page -> near-black hamburger. Any other background keeps it white.
  The page content starts below the bar (a small gutter), and the page background behind that
  gutter is matched to Cargo's wallpaper color.
- **Site menu** - the hamburger opens and closes the "site menu" page designed in Cargo (set as an
  Overlay in Cargo: right-click the page in the Pages panel > Overlay). Clicking it turns the
  hamburger into an X and the page slides in from the right over a darkened page; clicking the X
  (or Escape) slides it back out.
  - **Opening:** `site.js` clicks a link that was made in Cargo's own editor (Cmd+K > Link to Page >
    site menu, on a pinned page): found by its address (`/site-menu`), or by its text, `MENU`. It
    never builds an address of its own - Cargo takes a plain address for an ordinary page and jumps
    to it. After the click it watches the address for about two seconds; if Cargo went to the menu
    as an ordinary page, or ignored the click, that is undone (exactly as far as Cargo's router took
    it) and the built-in menu is shown instead, with a line in the browser console saying why. With
    no such link at all the built-in menu opens straight away.
  - **Closing:** a link `CLOSE` inside the menu page (Cmd+K > Navigate > Close Overlay; an icon works
    if its aria-label or title says "close") if there is one, else Escape, else a click outside it.
    It never follows a link to a page. The names are `CARGO_MENU` at the top of `site.js`; the slide
    animation is in `site.css` (the overlay's id `E3223264275`, `--fx-menu-ms`). Keep the overlay's
    own transition in Cargo on the default.
  - **The built-in copy** (`MENU_HTML` in `site.js`, look in `--fx-menu-*` in `site.css`) is also what
    shows if Cargo's menu does not open, so the button never goes dead. After a failed attempt the
    built-in menu is used straight away for a minute (kept in `sessionStorage`).
  - **Text size:** big - `--fx-menu-font` at the top of `site.css` (36px on a phone, 58px at 1440px
    wide, 72px at most); it replaces the size of Cargo's text style.
  - **Links:** ABOUT goes to `/about-me` and WORKS to `/home` (`MENU_LINKS` at the top of `site.js`; the
    word `WORK` also matches, whole words only, in any capitals). A link looks exactly like the text round
    it: the same color and no underline. In the built-in menu they are real links. In Cargo's own menu page
    the words are Cargo's text, which `site.js` never edits or restyles: it lays a real, invisible link
    exactly over each word in a layer of its own, so they work with a click or tap, the keyboard (Tab,
    Enter, with a focus ring), screen readers, middle- and ctrl-click and the context menu. If you make
    real links in Cargo instead (select the word, Cmd+K > Link to Page), those are left alone and look the
    same (no underline, the text's own color).
  - **Colors:** they follow the site background (the `.wallpaper`), with the same pairs as the
    hamburger (`HAMBURGER_COLORS`): the menu takes the background's own color and its text and lines
    take the partner color - #5E6B4E background: #D6C6B0 text and lines, #D6C6B0: #5E6B4E,
    #2B2A28: #A0522D, #A0522D: #2B2A28. Any other background leaves the menu as designed in Cargo.
- **Clock in the menu** - at the bottom of the site menu, drawn from the artwork: an analog face
  (olive tile, twelve tan dots on one true circle at the hour positions, centered in the tile, near-black hour and minute hands with round tails, a thin tan second hand)
  next to a near-black panel with the digital time (`02:35PM`) and the date (`DEC 1st`), set in
  Inter Semibold. It shows the visitor's own local time; the hands sweep continuously (once a second
  for visitors whose device asks for less motion). It has a very soft, centered drop shadow
  (`--fx-clock-shadow` at the top of `site.css`), slides in and out with the menu, never takes a
  click, and is hidden on screens 520px tall or less. A longer date ("OCT 10th") is made just small
  enough to fit. The time, line and date sit a little smaller in the middle of their panel for more
  breathing room (`--fx-clock-text-scale` at the top of `site.css`: 1 = the artwork's size, smaller = more
  space), and the dot beside the date fades out and in (`--fx-clock-blink`, 2s; steady for visitors who
  ask for less motion, paused while the menu is closed). The font is Inter 600 from jsDelivr's copy of the npm package `@fontsource/inter`
  (SIL Open Font License), declared as "FX Inter" in `site.css`. The drawing is built in `site.js`
  (design units 1003 x 442, measured from the artwork); the colors are in `site.css`.
  The clock's colors change with the color of the menu (the site background): olive menu - tan face, olive
  dots, sweeping hand and middle dot (this is also the set for any background that is not one of the four
  colors, since the menu is olive then); tan menu - the artwork's own colors (olive face, tan dots); near-black
  menu - sienna face, near-black dots, sweeping hand and middle dot, tan hour and minute hands, olive center
  block, tan digital panel with olive time, line, date and dot; sienna menu - the same with a near-black face
  and sienna dots, sweeping hand and middle dot. They are the `--fx-clock-*` colors in `site.css` (site.js
  puts the menu's color on `<html>` as `data-fx-menu-bg`).
- **Ticking sound of the menu clock** (`clocktick.js`) - while the clock in the menu is up, it ticks like a fine Swiss
  mechanical watch: the beat of the movement, eight times a second (28,800 beats an hour, the beat of IWC's modern
  in-house movements), each beat the three tiny knocks of a lever escapement (unlocking, impulse, drop) ringing
  briefly through the steel - soft and clean, alternately "tick" and "tock", and never two exactly alike. The sound
  is made in the browser; there is no sound file to load.
  - **In step with the second hand:** the beats and the hand read the same time (the visitor's own clock), so each
    whole second the hand reaches falls on a beat, and the sweep and the ticking stay together however long the menu
    is open. For visitors whose device asks for less motion the hand moves once a second, and then the clock ticks
    once a second, with the hand.
  - **On and off:** the press on the hamburger that opens the menu is what lets the browser play a sound (browsers
    allow no sound before a press), so it never starts by itself. The ticking comes up softly as the clock arrives
    (0.4 seconds) and, as soon as the menu is closed - by the X, Escape, a click outside, a link in the menu (ABOUT /
    WORKS) or the page going - it dies away quickly and smoothly (0.18 seconds), with no click and nothing ringing on
    after. It is silent while the tab is in the background (it comes back with the tab) and wherever the clock is
    hidden (screens 520px tall or less). On an iPhone the silent switch mutes it, as it does any web page sound.
  - **The switch:** right above the clock, "TICKING", then a circle and ON. A click on the circle (or on ON / OFF
    beside it) turns the ticking off completely: it dies away as on closing (0.18 seconds) and the sound card stops
    altogether, while the menu stays open; the circle empties to a thin ring and ON gives way to OFF (0.4 seconds: ON
    fades out, then OFF fades in, so the two words never stand on top of each other). Another click fills the circle,
    ON fades back in and the ticking comes up again. The visitor's choice is remembered in their browser
    (`localStorage`, `fx-ticking`): on every page, after a reload and on the next visit, and in their other tabs of
    the site. While it is OFF the hamburger does not even start the sound card. It is ON for a first visit.
    - **Type:** TICKING is in the type of ABOUT and WORKS - Cargo's text style (`cmsubtitlebasic`: Inter SemiBold,
      letter-spacing -0.054em) at the menu's text size (`--fx-menu-font`) - so it changes with them. ON / OFF are the
      same size and spacing in Inter Light (from the same jsDelivr copy of Inter as the clock's digits), and the
      circle is as tall as the letters.
    - **Colors:** the menu's text color, so it follows the same pairs as the menu: #5E6B4E menu - #D6C6B0, #D6C6B0 -
      #5E6B4E, #2B2A28 - #A0522D, #A0522D - #2B2A28; on any other background the menu's own #D6C6B0.
    - **Line:** under the switch, a line like the menu's own two above it: it is an `<hr>` as they are, so Cargo draws
      it the way it draws them on each page (2px on the home and works pages, 1px elsewhere), as wide as they are and
      as the clock, and in the menu's colors as they are (the four pairs; Cargo's own color on any other background).
      It sits 0.5rem under the switch's line, as the menu's last line sits under WORKS, and as far above the clock as
      the menu's first line is above the capitals of ABOUT (0.5rem + 0.177em).
    - **Place:** it slides in and out with the clock and is always as wide as it: TICKING starts at the clock's left
      edge, and ON / OFF end exactly at its right edge - by the last stroke of the letters, not just their box (N and
      F end a little inside it, so each word is measured in the browser and set over by the difference). The circle
      keeps the same distance from the word, so as the narrower ON and the wider OFF take each other's place it glides
      0.38em, with the fade. Where TICKING, the circle and OFF fit on one line with a clear gap they share one line;
      otherwise the circle and ON / OFF go onto the line under TICKING, still ending at the clock's right edge, spaced
      like ABOUT and WORKS. Cargo's text size on this site follows the window's height (on a computer 1rem is 1.44% of
      it), so it is the window's shape that decides: one line on a phone and in a window about 7:4 or wider (most
      monitors and Windows laptops, a 1440 x 900 MacBook Air in Chrome); two lines in a squarer one (a newer MacBook's
      window, by 1 or 2%). It works with the keyboard (Tab, then Space or Enter; a focus ring like the menu's) and
      with screen readers (a switch named "Ticking sound"), and the cursor grows over it like over a link.
  - **What can be set:** at the top of `clocktick.js`: `BEATS` (8; 6 = 21,600 an hour, a vintage watch; 1 = one
    slow tick a second), `VOLUME` (0.04, quiet, in the background; from 0 to 1), `FADE_IN` (400ms), `FADE_OUT`
    (180ms), `TONE` (1; lower is deeper and warmer, e.g. 0.9, higher is finer and brighter, e.g. 1.1), `SWITCH`
    (true; false = no switch, always on) and `SWITCH_FADE` (400ms).
  - **It stands on its own:** it is its own script with its own line in the HTML panel. Apart from adding its switch
    (a layer of its own above the clock, with its own style) it never changes the clock, the menu, the hamburger or
    the page, nor anything `site.js`, `pagefade.js` or `typewriter.js` do: it listens for the clock being up (the
    class `fx-clock-up` that `site.js` puts on `<html>`). If anything in it goes wrong, or the browser cannot play
    sound, the site carries on silently, exactly as before. To switch it all off, remove its line.
- **Page change fade** (`pagefade.js`) - clicking a link to another page of the site fades a plain rectangle, in the
  color of the page being opened, over the whole screen and away again: the old page eases into the color (0.14
  seconds), the page changes underneath, and the color eases away to show the new page (0.22 seconds), each with a
  soft start and a soft landing. The color is the new page's background (its wallpaper color in Cargo): #D6C6B0,
  #2B2A28, #5E6B4E, #A0522D, or whatever the page is. For those moments it covers everything on the screen, the
  hamburger too (never the cursor).
  - **Not for the older white-layout pages.** Pages with a white (or near-white) background, or with no background
    of their own in Cargo (Cargo shows those on plain white), are the older design: going to them or from them the
    page simply changes, with no rectangle. Today that is /welcome, /project, /muse, /metgo-concept and
    /home+sentimental. Once they are deleted this rule has nothing left to do; the limit is `WHITE` in `pagefade.js`
    (every color channel at least 235). If such a page's color is not known yet when it is clicked (it is normally
    looked up ahead, see below), the rectangle goes again the moment the page turns out to be white.
  - **It waits for the new page.** The color stays until the new page has come in, is showing, has stopped changing
    and the pictures in view have loaded (it waits for those 0.35 seconds at most), so the old page never shows again
    half-way and nothing pops in afterwards - and then it goes straight away. However slow the page, it goes at the
    latest 1.2 seconds after it started. A whole change usually takes about half a second to a second, most of it
    Cargo loading the page.
  - **No white flash.** On every page change Cargo shows plain white behind the new page for a moment while it fades
    the page's background in (with the back button too). While that happens the page's own color is kept behind it,
    so the screen never flashes white. The back and forward buttons get only this, no rectangle.
  - **ABOUT and WORKS in the menu** make the browser load the whole page anew (that is how Cargo opens these links;
    WORKS on the home page loads the home page again). The color comes up over the old page, the new page is loaded
    under it, and the color goes once the new page is ready. For this the script is loaded without `defer` (see
    "Loading it in Cargo"); with `defer` it still works, but one white frame can show as the new page starts.
  - **How the color is known:** from Cargo, where Cargo itself reads the page from - for the pages the current page
    links to, a moment after it has come in (small requests, two at a time), and for any link the pointer comes onto.
    It is remembered in the visitor's browser (`localStorage`, `fx-page-colors`) and kept up to date from the page
    itself whenever it is open, so each page is asked for only once. Visitors whose browser asks to save data are not
    looked ahead for. If the color cannot be read, the rectangle starts in the current page's color and turns into
    the new page's as it goes. A page can also be given a fixed color: list it in `PAGE_COLORS` at the top of
    `pagefade.js` (`"/about-me": "#D6C6B0"`).
  - **When it starts:** with a mouse as the button goes down (a click takes about a tenth of a second, so the color is
    already coming up when the page changes); with touch or the keyboard with the click, a little quicker (0.09
    seconds). A page Cargo already has (opened before in the same visit) can appear at once, before the color is all
    the way up: then the color is simply there and the new page fades in from it, so a page is never seen
    half-covered. A press that does not become a click (dragging, moving away) takes the color away at once, and a
    long run of clicks cannot keep it up beyond about 2.5 seconds.
  - **It can never stay.** It goes at the latest 1.2 seconds after it started on a page change, 3 seconds while a
    whole new page is still loading, and 1 second while a mouse button is held on a link; a watchdog clears it; and
    its stylesheet takes it away 5 seconds after it came up, even if the script has stopped. It never holds back,
    changes or cancels a click, never changes the address or the page, and does not change `site.js`, the hamburger,
    the menu, the clock or the cursor. Everything in it is wrapped, so whatever goes wrong the page carries on as if
    it were not there. To switch it off, remove its line from the HTML panel; nothing else changes.
  - **Left alone (no rectangle):** the older white-layout pages (above), links to other sites, new-tab clicks (ctrl /
    cmd / shift), downloads and files, `#anchor` links, links to the page already showing (except a plain link that
    loads it again, as above), the menu page, links inside an svg or in text being edited, the back and forward
    buttons, the very first load of the site, and visitors who ask for less motion (they still get no white flash).
    Cargo overlays other than the site menu open without changing the address: list them in `SKIP_PATHS` at the top
    of `pagefade.js`.
  - **Timing:** `FADE_IN`, `FADE_OUT` and `MAX_WAIT` at the top of `pagefade.js` (the two fades can also be set in a
    stylesheet: `:root { --fx-fade-in: 140ms; --fx-fade-out: 220ms; }`).
  - If Cargo has a page transition of its own switched on, turn it off, so the rectangle is the only one.
- **Typing titles on the home page** (`typewriter.js`) - on /home the two title sentences, "ZIANGZHU... is a
  multidisciplinary graphic designer" and "Who constructs bridges between curiosities, identities, and aesthetics.",
  type themselves out letter by letter, each letter fading in (170ms): each sentence in one second, with an
  uneven, human rhythm (a little different every time: small hesitations, a quick run of letters now and then, a
  breath after a comma and at a line break). The first sentence types as the page appears, the second right after
  it (0.18 seconds later), or, on a phone, when it is scrolled to. The image above the first sentence fades in at
  the same time, over one and a half seconds (`IMAGE_FADE`); if it is still loading, it waits for it (at most 3 seconds,
  `IMAGE_WAIT`), so it never pops in half-way. Afterwards the image is left exactly as Cargo made it.
  - **Nothing moves:** every letter keeps its place from the start (it is only see-through until its turn), so the
    layout never shifts; when a sentence is done, its text is put back exactly as Cargo made it.
  - **Every visit:** it types again each time the home page is opened, also when coming back from another page or
    through the menu. Visitors who ask for less motion just see the text.
  - **Which sentences:** `SENTENCES` at the top of `typewriter.js`, written as they read on the page (capitals,
    spaces, punctuation and line breaks do not matter: the sentences are found by their letters). The timing is
    `DURATION` (1000ms per sentence), `FADE` and `PAUSE` there too. If a sentence is changed in Cargo, change it
    there as well - a sentence that is not found is simply left as it is.
  - **It stands on its own:** it is its own script with its own line in the HTML panel; it does not touch
    `site.js`, `pagefade.js`, the hamburger or the menu, and if anything in it goes wrong the text simply shows as
    usual. To switch it off, remove its line.
- **Project catalog on the works page** (`catalog.css`) - on /home the projects are listed in one box, from the
  user's design: a row for each project, its title on the left and its label (Branding, Typeface, ...) small at the
  bottom right, on the baseline of the title's last line. Lines in the titles' tan (#D6C6B0), 2px like the page's other
  lines, run round the box and between the rows.
  - **Sizes:** the title keeps its Cargo text style and size, CM_Title_Basic_Alt (Inter Bold, 8rem; 2rem on phones),
    and everything else is measured from it, in the design's proportions: 0.4 of the title's size from a line to the
    capitals above and below them (so the capitals sit in the middle of their row), 0.226 from the left-hand line to
    the title, 0.4 from the label to the right-hand line, and the label 0.2355 of the title's size (Cargo's text style
    CM_Text_Basic_Alt, Inter Regular, its letters as close together as the title's: -0.054em). On phones (Cargo's
    mobile view) the label is half the title's size and the title starts 0.4 from the line, to stay readable. The box
    is as wide as the page's text at every window size. Its top line sits exactly where the line above the old catalog
    was, and the footer is as far below its bottom line as it was below the old one, so the spacing of the page round
    it is kept.
  - **Long titles** wrap where the window is too narrow for them beside their label, and the label stays on the last
    line. Cargo's text size follows the window's height (on a computer 1rem is 1.44% of it), so it is the window's shape
    that decides: every title is on one line in a window about 7:4 or wider (1918 x 932, 1366 x 768); in a squarer one
    (1440 x 900, 1694 x 1060) "Emotional Response Filter" and "Golden Record Experience" take two lines, and at about
    4:3 (an iPad held sideways) "Howitzer Patriot MFG" and "Home+Sentimental=" too. A word too long for its row
    breaks rather than running out of the box; "Home+Sentimental=" breaks after the "+" (a `<wbr />` in it marks the
    place).
  - **A row lights up** under the pointer: it fills with tan (#D6C6B0), over its lines too, so it becomes one solid
    tan box, and every word in it - title, label, link - turns olive (#5E6B4E). It fades in over 0.3 seconds (as the
    hamburger's color does), and fades back out when the pointer leaves; going from row to row, one fades out as the
    next fades in. The words fade in step with the fill, and the lines stay tan throughout. Only on a computer (a
    pointer that hovers, as for the custom cursor): on a phone or tablet a tap leaves no row lit. A fade of color is not
    motion, so it stays for visitors who ask for less motion, as the clock's switch keeps its color fade.
  - **A project's thumbnail** (`thumbnails.js`, its look in `catalog.css`): while a project's row is lit, the project's
    thumbnail shows to the right of the cursor and follows it. It is 32px from the cursor and level with it, and it
    glides exactly as the ball does (`GLIDE` in `thumbnails.js` is the ball's own 0.25 of the way per frame), so the two
    move as one. It fades in and out with the row's light (0.3 seconds, in step with it), and going from one project
    to the next the new thumbnail fades in over the old one, which stays whole under it until it is in, so the page
    never shows through between them. When the page scrolls under a still pointer it stays beside the pointer, and
    changes with the row that comes under it.
    - **How far it goes:** it is always whole. To the right it stops with its border on the box's right-hand line (the
      cursor can go on over it, and the ball inverts there too); it stays inside the box's top and bottom lines, and
      at least 16px from the top and the bottom of the window. Coming back into the window somewhere else, it fades in
      there; it does not fly over.
    - **How big it is:** 444 x 444, half of the pictures' own 888 x 888, so that on a Retina screen every pixel of the
      picture is a pixel of the screen. In a window less than about 930px high it shrinks in step with the titles
      (33.1rem: about 2.6 rows); in a computer's window made as narrow as a phone's it is 13rem. It is never larger
      than the window, the box or the picture itself, and it is rounded to whole screen pixels, as many across as down.
    - **Its proportions** are always the picture's own: a picture that is not square is fitted whole into that size,
      never stretched, never cut and never enlarged.
    - **Its border** is a line like the box's: the same 2px of tan (`--fx-catalog-line` and `--fx-catalog-line-color`
      set both), outside the picture (so 448 x 448 in all), fading in and out with it.
    - **What it covers:** it lies over the rows, under the menu and the cursor, and the pointer still reaches the rows
      under it. Being on the cursor's right, it covers what is there: with the pointer at the start of a title, the
      rest of that title; with the pointer past the title's end, nothing of it.
    - **The pictures:** Golden Record Experience shows `thumbs/golden-record.webp`, Architect `thumbs/architect.webp`,
      Emotional Response Filter `thumbs/emotional-response-filter.webp` and Home+Sentimental=
      `thumbs/home-sentimental.webp`; the other rows show none. Only on a computer, as the row's light: phones and
      tablets never even download the pictures. They are the user's WebP files as given; the one of Emotional Response
      Filter came with a see-through left edge (1px) and a slightly see-through bottom row, and only that see-through
      part was taken out (the picture itself is unchanged, not compressed again), so that nothing shows through at its
      edge.
    - **Which picture:** `THUMBS` at the top of `thumbnails.js`, by each project's title as it reads in the catalog
      (capitals, spaces and punctuation do not matter, the label is not part of it): a name of a picture in `thumbs/`,
      or a full address (https://...) of any picture. If a title is changed in Cargo, change it there as well, or name
      the picture on the row itself in Code View: `<span class="cmtitlebasicalt-" data-fx-thumb="architect.webp">`
      (`data-fx-thumb="none"`: no thumbnail on that row).
    - **It stands on its own:** its own script with its own line in the HTML panel, after `catalog.css`, which it needs
      (without `catalog.css`, or with `--fx-catalog-thumb: none`, it shows nothing). It changes nothing in Cargo's page:
      its pictures are in one layer of their own over it (`.fx-catalog-thumbs`, last in the body). It does nothing in
      Cargo's editor, and if anything in it goes wrong the catalog simply shows as usual. To switch it off, remove its
      line.
  - **Editing it in Cargo:** the catalog is ordinary text in the page: open /home in Cargo and switch to Code View. It
    is one `<div class="fx-catalog">` with one line per project, each label inside its title's span:

    ```html
    <div class="fx-catalog">
    <span class="cmtitlebasicalt-">Howitzer Patriot MFG<span class="cmtextbasicalt">Branding</span></span>
    <span class="cmtitlebasicalt-">Project Huabian<span class="cmtextbasicalt">Branding</span></span>
    <span class="cmtitlebasicalt-">Emotional Response Filter<span class="cmtextbasicalt">Conceptual | UIUX</span></span>
    <span class="cmtitlebasicalt-"><a href="architect_new" rel="history">Architect</a><span class="cmtextbasicalt">Typeface</span></span>
    <span class="cmtitlebasicalt-">Golden Record Experience<span class="cmtextbasicalt">Editorial | UIUX</span></span>
    <span class="cmtitlebasicalt-">Home+<wbr />Sentimental=<span class="cmtextbasicalt">Editorial</span></span>
    <span class="cmtitlebasicalt-">NutraGo<span class="cmtextbasicalt">Branding</span></span>
    <span class="cmtitlebasicalt-">MetGo<span class="cmtextbasicalt">UIUX</span></span>
    </div><br />
    ```

    Change the words in Cargo's editor as usual. To link a title, select its words (only the title) and Cmd+K > Link
    to Page, as Architect is linked to /architect_new. To add, remove or reorder projects, copy, delete or move a whole
    line in Code View. The rows also hold together if Cargo leaves line breaks between them or after a label, if a
    label is empty or left out, if a link is put round a whole row or round a title and its label together (links in
    the catalog are never underlined), and if Cargo's own border setting is used on a title.
  - **What can be set:** at the top of `catalog.css`: `--fx-catalog-line` (2px) and `--fx-catalog-line-color`
    (#D6C6B0), for the box's lines and the thumbnails' border alike, `--fx-catalog-space` (0.4), `--fx-catalog-indent`
    (0.226), `--fx-catalog-label` (0.2355; on phones 0.5, with an indent of 0.4), for a lit row
    `--fx-catalog-hover-fill` (#D6C6B0), `--fx-catalog-hover-text` (#5E6B4E) and `--fx-catalog-fade` (0.3s, the
    thumbnails' fade too), and for the thumbnails their size `--fx-catalog-thumb` (`min(444px, 33.1rem)`, the picture
    inside its border; `none` for no thumbnails) and their distance from the cursor `--fx-catalog-thumb-gap` (32px).
    They can also be set in Cargo's CSS editor, whose CSS comes after this file and so wins:
    `.fx-catalog { --fx-catalog-line: 3px; }`, `.fx-catalog { --fx-catalog-hover-text: #a0522d; --fx-catalog-fade:
    0.5s; }`, `.fx-catalog { --fx-catalog-thumb: 520px; }` (a plain size like this one stays the same in every window;
    `min(520px, 38.8rem)` also shrinks with the titles), and for phones `.mobile .fx-catalog { --fx-catalog-label:
    0.6; }`. The lines' color is a setting of its own (it used to be the titles' color), so that the lines stay tan
    while a lit row's words turn olive; changing the titles' color in Cargo's text style no longer changes the lines -
    change `--fx-catalog-line-color` with it.
  - **The cursor** inverts over the titles and labels as over any text, grows over a linked title, and inverts over the
    box's lines as over the page's other lines: within a few pixels of a line, along it (`site.js`, `overCatalogLine`;
    the lines are the borders of the rows, not `<hr>` rules). Only where the catalog is what the pointer is on, so a
    line under the open menu does not count. Over a lit row the ball inverts anywhere on it, so it never sits white on
    the tan (`site.js`, `overLitRow`): from the moment the pointer is on the row, as its fill starts to fade in, until
    the moment it leaves. Only when the fill is drawn: with `catalog.css` there and `--fx-catalog-hover-fill` a color
    that shows (not `transparent`). A thumbnail changes none of this: the pointer goes through it to the row under it,
    so over the thumbnail and its border the ball is inverted too.
  - **It stands on its own:** pure CSS, with its own line in the HTML panel; it changes nothing in Cargo's page and no
    other file. Without it the rows show as plain Cargo text, each label under its title (and no thumbnails show).
- **Custom cursor** - white breathing ball (mouse devices only) that grows over clickable
  things and inverts over text, images, Cargo's own clock, the clock in the menu, the hamburger,
  horizontal rules, and the lines and the lit row of the project catalog on the works page. Over
  expandable images (where the browser would show its zoom-in / zoom-out cursor) it morphs into
  a square, with the same breathing and inverting. The color flip is instant (no fade between the
  white and the inverted ball); only the cursor's first appearance, its growth over links and the
  circle-to-square change are animated. It also looks inside Cargo's own components
  (gallery, columns, clock), which keep part of their content in an open "shadow" layer.

## Loading it in Cargo
Paste these two lines into Cargo's site-wide HTML panel, replacing `COMMIT` with the latest
commit id (a fixed id avoids stale cached copies):

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@COMMIT/site.css">
<script src="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@COMMIT/site.js" defer></script>
```

The page change fade is a separate, optional third line (its own file, so it can be added or removed without
touching the two above). It has no `defer`: it runs before the page is first drawn, so a page loaded anew (ABOUT /
WORKS in the menu) starts in the right color. It is small, and until the page has been read in it only adds its own
stylesheet. With `defer` it works too, except that one white frame can show at the start of a page loaded anew.

```html
<script src="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@COMMIT/pagefade.js"></script>
```

The typing titles are another separate, optional line:

```html
<script src="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@COMMIT/typewriter.js" defer></script>
```

The ticking sound of the menu clock is another separate, optional line:

```html
<script src="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@COMMIT/clocktick.js" defer></script>
```

The project catalog on the works page has its own stylesheet, on a line of its own; the catalog in the page needs it
(without it the rows show as plain text):

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@COMMIT/catalog.css">
```

The projects' thumbnails in the catalog are another separate, optional line, after the catalog's stylesheet (they need
it). The pictures are fetched from the same commit, in its `thumbs/` folder:

```html
<script src="https://cdn.jsdelivr.net/gh/ziangzhu-design/site-design@COMMIT/thumbnails.js" defer></script>
```
