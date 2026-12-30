---
name: site-styles
description: Numbered website styles, each a working kit of parts. Use for a style number, style name, feeling, format or a request for the board, and whenever a website should look like something in particular. Retro is 19, Gothic is 18, Frutiger Aero is 16.
---

# Build a site from a numbered kit

Every style is a kit: fonts, materials and real parts, already made of the right stuff. Your work is the idea, the words, the drawings and the layout.

## Start

Run `node scripts/start.mjs STYLE DIR` with a number or name and an empty folder. For a named format add `--as "NAME"`. Search with `--list FEELING` or `--formats [FEELING]`. With no style given, run `node scripts/start.mjs --free` and choose the least expected one that suits the subject. To browse, offer `board/index.html`.

It copies the kit and prints its instructions. Look at the picture it names. Never copy from `board/sites`. Those are finished sites by somebody else.

## Use the kit

- Headings, buttons, fields, cards, choices, switches and menus are the kit's `k-` parts. Use them everywhere. Never draw a plain or different one next to them.
- Set the look through the kit's variables and options. Write layout in `site.css` and behaviour in `site.js`. Leave kit files alone.
- Use what only this style has. That's where its character is. If the kit has a living scene, a window, a pane or a character, make it big and make it work.
- Whatever you add must be made of the same stuff and lit from the same side.
- The kit fixes the material. It doesn't fix the layout. Two sites from one kit must not look alike. The kit's samples show how a part works. Their words, pictures, colours, menu and games are never this site's. Make its own.

## Lay it out

`start.mjs` deals a running order: a shape for the site, a way round, an opening, some stretches and an ending, each with working HTML in `UI.md`. They're examples of good structure and they work in every style.

**Start with the suggested navigation and opening.** If another structure fits the task better, use it and note why in `ideas.md`. Don’t default to a top bar followed by a headline on the left and a picture on the right.

Choose sections by what people need to do:

- Swap any that doesn't suit. All 42 are in `ui/ui.json`, and `board/ui.html` shows them live.
- Mix two, change the proportions, turn one round, or make your own. `ui.css` holds their positions and sizes.
- Then make it belong here: real words, real numbers, this site's own objects.

Nothing about layout is fixed. Where a button sits, how many there are, how wide it is, whether the menu is a bar, a dock, a rail or a door: the job decides. A pair of buttons is fine. So are a long page, a plain card and a menu that stays put. What isn't fine is the same answer everywhere. Before writing, list the stretches in order in `ideas.md` with what someone does in each. No two neighbours should have the same skeleton, and no page should be a title, a picture on one side and a card on the other out of habit.

Put controls next to what they change, and show the change. Write a button as what happens: "Pull a petal", not "Submit".

## Think of the site

Also in `ideas.md`: who comes, why they'd return, the real entries. Pick one great object that is the subject itself or holds the whole collection. Make it big and let people handle it. `solid.md` has a 3D kit. If depth would get in the way, write `No solid:` and the reason. Draw with care: many parts, shading, a shadow.

Give real content. No three samples standing in for fifty. Change scale: a few things enormous, the rest small, some room left empty. A long page is welcome when each stretch earns it.

The site opens straight from disk: no server, no build step, nothing from the network. Keep what people write in local storage and say so where it matters. List the pages or stretches in `DESIGN.md` under Structure.

## What the owner can't stand

**Never.** Arrows, chevrons, carets, pagers or dots. Underlined text, resting or on hover. Eyebrow labels, small spaced capitals, counters, padded numbers, breadcrumbs. An icon beside the site's name. A symbol off the centre of its button or tile. Lines above, below or between text. A whole site inside a box, book or device. Browser alerts.

**Ground.** The scene or ground runs to every edge, and it isn't one flat picture behind everything.

**Words.** Sentences 19px or larger, labels 16px, sturdy weights, strong contrast, no more than 65 characters across. Lines belong in drawings, charts and real tables. Write plainly, about this subject only.

**Moving about.** Pages swap at once with `routes.js`, or the menu jumps down one long page. Home is always in reach by name. Back and reload keep the place. Small overlays close with a bare × or Escape, and the page behind them stays clear, never dimmed or blurred.

**Controls.** Choices with several answers use `k-choice`. Use `k-slider` only when something truly slides. `news()` for short results, `notice()` for errors and longer ones. They come over the page and never make it longer.

**Motion.** Things move when handled, with weight. Everything works with reduced motion, by keyboard and by thumb. Compose again for phones.

**Scenery** is drawn in code. Generate only separate cut-out objects, and only when drawing won't do.

## Check once

Run `node scripts/look.mjs DIR`. Open the sheets it saves and look at them as a stranger would. Ask three things:

1. Would I know this style from the middle of any page? Do two pages or two neighbouring stretches share one layout?
2. Is the first window something people would save a picture of? Can people see what to do in every one after it?
3. Does anything overlap, get cut off or look unfinished?

Fix what you find and what it lists, then run it again. Stop when it says “Ready” and your own answer is yes. If you believe a finding is wrong, say which and why.

A second opinion is there for when the user asks for a review: `node scripts/review.mjs DIR`.

Finish with where the site is, what people can do there, and one honest sentence starting “Still weak:”.
