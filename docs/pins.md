# Maintaining the wall

Open [the board](../site-styles/board/index.html) directly in a browser. The installed skill is self-contained. The live examples are in `site-styles/board/sites/`. Only people browsing the board open those sites. Builds use the kit in `styles/`, its pin and its design guide. `board/kits/` has a page for each kit with every part live. The optional reviewer sees two covers and one of three middle photographs in `board/middles/`. The one-line builds in `sites/one-line/` and earlier work in `sites/more/` stay in the repository.

## Adding a pin

Keep the assigned NN-name, even if another number is still in progress. Run this command from the repository root against a finished directory outside the checkout.

```sh
node tools/board.mjs "../finished sites/22-moss-garden"
```

Include `pin.md`, `design.md`, `material.css`, `style.css`, optional `style.js`, `material.js` and `extras.json`, `cover.png` and a runnable `index.html` with relative assets. A nested `site/index.html` also works. Match the existing directory name to replace a pin. Replacement removes stale assets and component sheets. Include `components/` only if still in use.

The importer converts the supplied cover to a 1000px JPEG, keeps runtime assets with the example and copies the reusable material separately. It keeps local typefaces and their licences, replacing local scene references in material CSS with gradients or a CSS variable. Check those substitutions when adding unfamiliar textures.

Follow [pin 3](../site-styles/styles/03-mochi/pin.md) for the four front matter fields and ten sections. End with 60 to 90 words under `## When it grows` on how the material holds a collection, a long read, writing, navigation, gaps and mistakes. The importer can infer missing front matter from the folder and World section. Keep sample copy and layout out of the pin. Name actual objects, explain how they work and describe a transformation. The board uses the front matter.

Run `node tools/board.mjs` after editing pins or examples in place. This keeps existing covers. Add `--refresh-covers` to replace **all** covers with desktop screenshots, including any supplied artwork. Edit the generator to change the wall.

## Making the kit

Each style folder holds the kit that `start.mjs` copies.

- `material.css` has the fonts, colours and raw surfaces.
- `style.css` imports it, sets the variables from [parts.css](../site-styles/kit/parts.css) and gives every `k-` part its material.
- `style.js` is optional. It draws parts that CSS can’t. Register each with `Kit.part('.k-button', (element) => { … })`.
- `extras.json` holds `how`, a paragraph of instructions, and `parts`, the pieces only this style has.
- `kit.jpg` is a picture of every part. Codex looks at it first.

Run `node tools/sheets.mjs 28 --shots 28` to rebuild one sheet and its picture, or leave out the numbers for all of them. The shared markup is in `kit/parts.json`.

## Writing design.md

Write 45 to 70 lines beside `pin.md`. Read the actual CSS and handle the example first. Compare [Broadsheet](../site-styles/styles/09-broadsheet/design.md) and [Contraption](../site-styles/styles/23-contraption/design.md). An import takes the bundle’s guide or preserves the existing one. All 29 pins have guides. Use [the template](../site-styles/design-template.md) for new pins. It also serves as a fallback for incomplete imports.

Use the small front matter dialect below. Indent roles two spaces. Use double-quoted six-digit hex values found in material.css and copy exact @font-face family names. Each type tuple holds family, size in CSS pixels, weight and unitless leading. Give each distinct size a role. Include phone variants. For fluid type document the range in the guide and inspect the measured sizes at each width. Set sturdy body text at 19px or larger, actions at 18px or larger and short labels at 16px or larger. Declare spacing steps in pixels and name corner radii for the things that have them. Replace all sample values.

Write five to seven level-three components. Give each a physical anatomy, variants, applicable states and an operation. Share states explicitly when one component borrows another’s body. Say what breaks first at phone width, what wraps, what scrolls and how access wins. Write a usable sentence and a bad one in the same situation. Finish with three observable pairs and a checklist someone can actually perform.

In Structure, write one bullet per page, address in backticks relative to the opening file, followed by four pipe-separated fields. Use exact file or hash addresses. On a build replace the example routes, names and objects before writing HTML. Keep recurring components in the same place. The starter test checks every supplied guide. Run with `REQUIRE_DESIGNS=1` to require the full set during handoff.

```markdown
---
colors:
  ground: "#RRGGBB"
  ink: "#RRGGBB"
  action: "#RRGGBB"
type:
  title: ["Display face", 64, 700, 1]
  body: ["Reading face", 20, 500, 1.45]
  action: ["Label face", 18, 700, 1.2]
spacing: [4, 12, 24, 48]
corners: {"material":0}
---

# Name
What makes these objects belong together? Give the gaps and edges physical reasons.

## Components
### Action
Name its parts, variants, rest, hover, keyboard focus, pressed and disabled appearance.
### Field
Give writing a surface. Cover long labels, overflow and error recovery.
### Entry and menu
Explain how entries differ, what opens them and what fills loading and empty places.
### Home
One way home is always in reach: an entry in the menu, the site’s name or a button that says where it goes. This layout decides its place and size. Mark it `data-home`.

### News and notice
Distinguish short and long feedback. Describe dismissal and focus.
### Solid
Say what the hand, keyboard and touch operate. Include reduced motion.

## Structure
- `index.html` | Purpose | Reading order and contents | Way in | Home
- `#place` | Purpose | Reading order and contents | Way in | Home label

## Voice
Good: Write one line a visitor could use.
Bad: Show the tempting mistake.

## Proof
- Do specify a visible result. Don’t leave a vague alternative.
- Do test a crowded case. Don’t rely on the short version.
- Do protect access. Don’t hide the cost of decoration.

## Checklist
Open each address directly and find the way home.
Try long labels, empty results, keyboard and touch. When beauty and access conflict, change the art.
```

## Updating formats

Edit [formats.md](../site-styles/formats.md) using a level-two heading with name and family separated by a pipe, a summary on the next line, guidance and a source. Draw its moving parts in `tools/wall.mjs` and place the toy on both the wide and phone walls. Run `node tools/board.mjs --wall` from the repository root to regenerate just the HTML.

## Building from an installed copy

Use Node 22 or later. Run the commands from `site-styles/` with an absolute destination path. Keep the same directory through the last look. Replace DIR with a quoted path such as `"C:\My sites\Garden"` or `"/home/me/My sites/Garden"`.

- `node scripts/start.mjs --list FEELING` searches the wall. Append DIR to draw a matching pin. To choose directly, run `node scripts/start.mjs STYLE DIR` with a name or number.
- Run `node scripts/start.mjs --formats [FEELING]` to browse formats. Append `--as "NAME"` to a start command to request one. A format alone with `--as "NAME"` shows it and six styles. Choose among them with `--free STYLE DIR --as "NAME"`. Otherwise start deals three formats from different families, excluding the last draw.
- Start copies the whole kit into an empty directory with `KIT.md`, `DESIGN.md` and a starter `index.html`. It prints the kit’s instructions, the path of its picture, the pin and three formats. The site’s own work goes in `index.html`, `site.css` and `site.js`. Kit files stay as they are. In `ideas.md` establish who comes, the entries and pages, then five ways to arrange them. Replace Structure in `DESIGN.md` with this site’s pages.
- Build the subject or the collection in space before the pages. Inspect the turn with `node scripts/look.mjs DIR --solid`. Look drags, then tries scrolling if needed. Mark custom geometry with `data-solid`. A marked model must demonstrate depth. If a new build needs to omit the model, start a line in `ideas.md` with `No solid:` and give a specific reason for review. Older sites without `ideas.md` or a claim get a note. See [solid.md](../site-styles/kit/solid.md) or use Zdog 1.1.3 (MIT) or your own geometry. Test hand, keyboard, reduced motion and offscreen sleep. Keep actions on objects, at least 52px tall with 18px words. Look flags small bare actions in the top corners. No arrows, pagers, stock top bars or floating capsules. Check canvas drawings by eye.
- Load `kit.css` and `routes.js`. Call `const go = routes(id => { /* show the matching page now */ return {title: document.querySelector('h1').textContent, focus: document.querySelector('main')} })` after the markup. The empty ID opens home. Use hash links or `go(id, button)`, and `<a href="#" data-home>All islands</a>` for the opening. A separate file can link to `index.html` with `data-home` and no hash router. Reserve `data-back` for history. A cross only dismisses an overlay. Keep trigger IDs stable. Give the page its full height before returning so reload and Back can restore scroll. Leave focus alone on first load. On navigation, return the new focus target. Keyboard users see its focus ring. Swap instantly, including the menu marker. Animate only the subject in hand.
- Load `controls.js` for `adjust(surface, accessibleName, draw, {min, max, step, value, at})`. Supply a drawn surface. The optional `at(x,y)` maps fractional coordinates to a fraction along the control, horizontal by default. `draw(value, input)` updates the picture and can set aria-valuetext on the returned hidden range. Prefer direct handling. Never show a stock slider or a thin track and dot. Give inputs a solid surface. Separate words with space or colour. Reserve rules for graphics, staves and data tables. Give actions 18px words. Use sturdy strokes. Sentences need 19px on every screen. Short captions and labels can go down to 16px. Look estimates stroke thickness from rendered ink, including text strokes and close shadows. Check unusual faces by eye.
- Style `.news` and `.notice` in the material. `news(text)` announces briefly at the top. `notice(textOrNode, title)` returns a modal dialog without dimming. Tap the paper, press Escape or use its cross to close. Content can include a form with method dialog. Feedback may also replace reserved space. New writing joins the page.
- Save source files as UTF-8 with `<meta charset="utf-8">` first inside `<head>`. Escape non-ASCII script literals and separate title parts with a hyphen. If a separator became 路, restore the text from a clean copy or replace the damaged separator before saving. Changing the charset alone cannot repair saved characters. Avoid routing source through shell redirection that may change the encoding.
- `node scripts/look.mjs DIR` uses Chrome, Chromium or Edge. If discovery fails, set the CHROME_PATH environment variable to the full executable path. The page sheets show desktop, wide and phone. Read down the rows to follow a scroll. Opening frames read left to right across two rows of four desktop frames.
- `node scripts/review.mjs DIR` sends the two dealt covers and current sheets to a fresh read-only Codex session using ChatGPT login, gpt-6.3-astra and medium effort. When the style is known, the reviewer also sees its object notes and a separately labelled source cover to check the two-object limit. Pass several directories together for a comparison. Each successful critique counts once per directory. After a first “not yet”, address every suggestion, run look, inspect the sheets and review again. Stop at two critiques, make the final fixes and run look. Pass the last repairs in your own words to `node scripts/look.mjs DIR --changed "WHAT YOU DID"`. Include its verdict sentence in the handover. Report remaining weaknesses.

If either check cannot run, open the owner message with the printed failure and reason. A completed look exits with 0 for Ready and 1 for faults. Exit 2 means the check could not finish. Repair faults and rerun before handover.

The deal, contact sheets and critiques live in a `site-styles` folder under XDG_STATE_HOME if set, otherwise LOCALAPPDATA on Windows or `.local/state` in the home directory elsewhere, keyed by the real directory path. Look prints the sheet directory. For an existing site without a deal, the first review draws references. Starting over in an emptied destination resets its old sheets and reviews.

Look samples the opening and up to eight more destinations, prioritising direct addresses. Mark distinct triggers with `data-place` and give them unique names. Look also tries ordinary local controls, sampling up to five unmarked destinations if room remains. It photographs up to four positions per page, from top to bottom, in the document or a marked `data-scroller`. Check nested routes, drags and unusual controls by hand. Geometry and image detail are clues. Inspect the frames even when the fault list is empty.

## Reading the new checks

A broken way home is a fault. On each sampled inner page look finds something that names the way home, such as a menu entry, the site’s name or a button, presses it and checks the destination. Where it sits and what it looks like is up to the site. With a design guide it also tries extra local addresses on desktop and phone within the time budget, even when several entries share one photograph. Prefer `data-home` to mark the intended link, especially if several links go home. The mark never excuses a missing label or a wrong landing. Keep real Back for history. Check by eye that every main place is in view from home and that every other place is two steps away.

Design drift is a note. Look compares visible CSS text faces, rounded sizes and solid colours against the guide, and discovered addresses against Structure. It samples hover, keyboard focus and pressed styling on up to six kinds of control. It looks for disabled controls and empty views (`data-empty`, `.empty` or `data-state="empty"`) when promised. A canvas, a font fallback or a state that only appears after writing still needs a human check. An unsampled address is no proof that a route is broken.

## Checking a change

Install Chrome and make `playwright-core` available to Node. From the repository root, run the suites one at a time. This command gives each suite seven minutes.

```
node -e "process.env.REQUIRE_DESIGNS='1'; const fs=require('node:fs'),cp=require('node:child_process'); for (const f of fs.readdirSync('tests').filter(f=>/^test_.*[.][mc]js$/.test(f)).concat('sites.cjs')) cp.execFileSync(process.execPath,['tests/'+f],{stdio:'inherit',timeout:420000,killSignal:'SIGKILL'})"
```

These cover the wall, imports, starts, live examples, pin repairs, layout checks, 3D geometry and gestures, contact sheets, routes, keyboard focus and the review command using a local stand-in. For an actual critique use the signed-in command above on a working copy.
