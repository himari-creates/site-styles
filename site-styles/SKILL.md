---
name: site-styles
description: Browse the Site Styles board or build a website with a numbered kit. Use when someone requests a style by number, name or mood, a named format, or a site with a distinctive visual style.
---

# Site Styles

Each kit supplies the fonts, surfaces and controls. Invent the layout, drawings, words and interactions for this particular subject.

## Choose a kit

Run commands from the directory containing this file with Node.js 22 or newer. Use a quoted absolute path for `DIR`.

- **Browsing** — Open [the board](board/index.html) to search by number, name or feeling. Each print opens a live site. “See its parts” reveals the kit. Show [the layouts](board/ui.html) for page arrangements or the board’s Formats section for ways to move through a site. Stop here for a browsing request.
- **Known style** — Run `node scripts/start.mjs STYLE DIR` with an empty or new destination. Quote multiword names. Retro means 19, Gothic 18 and Frutiger Aero 16.
- **Feeling** — Search with `node scripts/start.mjs --list "FEELING"`, then start by number.
- **Open choice** — Run `node scripts/start.mjs --free`. Pick the least expected of the six that suits the subject. Start with `node scripts/start.mjs --free STYLE DIR` so future draws remember the choice.
- **Named format** — Browse with `node scripts/start.mjs --formats`. Append `--as "NAME"` to the start command. For a format alone, run `node scripts/start.mjs --as "NAME"` to see it with six candidate styles, then use the open-choice command with the same format. A requested format takes priority over the suggested layout.

For an existing build, use its kit and edit in place. For a new build, read the printed pin and look at the kit picture named by the starter. The finished examples in `board/sites/` are for browsing only.

## Plan the site

In `ideas.md`, name the audience, what brings them back, the real entries and what someone does in each section, in order. Pick one object that embodies the subject or holds the collection. Make it big and let people handle it. Use [solid.md](kit/solid.md) for depth, or write a line beginning `No solid:` with the reason depth would get in the way.

Use the suggested navigation and opening in `UI.md` first. If another arrangement serves the task better, note why in `ideas.md`. Swap, mix and resize sections freely. [The layout library](ui/ui.json) has the other examples. Vary neighbouring sections and change scale. Avoid a stock top bar and split opening. Two sites from the same kit should have different compositions.

Replace Structure in the generated `DESIGN.md` with the site’s actual pages or sections. Keep the five fields in each row, including the exact file or hash address and the way home.

## Build with the kit

Write in `index.html`, `site.css` and `site.js`. Keep the copied kit files intact. The site must open straight from disk without a build, server or network. Save visitor input locally and explain where it stays.

- **Parts** — Use the `k-` parts in `KIT.md` for headings, buttons, cards, fields, menus and choices. Set their variables and options. Make the kit’s distinctive scene, pane, window or character work. Replace sample content, colours, objects and games with the site’s own.
- **Scene** — Carry the ground to the edges. Draw scenery in code with layers, shading and shadows. Light new objects from the same side. Generate only separate cut-outs when drawing won’t do. Avoid a flat backdrop or enclosing the whole site inside a book, box or device.
- **Words** — Supply the complete collection. Use plain language, sturdy weights, strong contrast, sentences at least 19px, actions 18px and labels 16px. Keep lines within 65 characters. Reserve rules for drawings, charts and real tables.
- **Controls** — Put each control beside its effect. Name the action, such as “Pull a petal”. Use `k-choice` for alternatives and `k-slider` for continuous movement. Centre symbols precisely. Avoid arrows, chevrons, carets, pagers, dots, underlines, eyebrows, spaced capitals, counters, padded numbers, breadcrumbs and icons beside the site name.
- **Navigation** — Use `routes.js` for instant page changes or anchors on a long page. Mark a plainly named way home with `data-home`. Keep Back for history and preserve the visitor’s place on reload.
- **Feedback** — Use `news()` for short results and `notice()` for errors or longer messages. Keep the page still and clear behind overlays. A bare × or Escape closes them. Avoid browser alerts.
- **Motion** — Give objects weight as people move them. Provide keyboard, touch and reduced-motion behaviour. Recompose for phones.

## Check and hand over

Run `node scripts/look.mjs DIR` and inspect the saved sheets. Check the opening, inner pages and phone views. Can you recognise the style halfway down? Is the next action clear? Does anything overlap or get clipped? Try the main interaction, Home, Back and reload yourself.

Repair issues and rerun until the tool reports “Ready” and the pages look right. Explain any false positive or check that could not run. Only when the user asks for a review, run `node scripts/review.mjs DIR` after the visual check. It shares the sheets and references with a separate Codex session.

Give the site path, what to try and one honest sentence beginning `Still weak:`.
