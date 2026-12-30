---
colors:
  paper: "#eee7d5"
  ink: "#201e19"
  action: "#a32c1b"
type:
  title: ["UnifrakturMaguntia", 96, 400, 0.96]
  headline: ["Playfair Display", 64, 900, 0.99]
  subhead: ["Playfair Display", 32, 900, 1.1]
  body: ["Source Serif 4", 20, 700, 1.42]
  caption: ["Source Serif 4", 20, 400, 1.3]
  action: ["Oswald", 20, 600, 1.1]
spacing: [4, 10, 20, 32, 48]
corners: {"sheet":0,"stamp":0}
---

# Broadsheet
One press, two inks. Let the importance of the news decide how much paper it gets.
Keep the fold under the ink. Set a 20px gutter and leave 48px between unrelated stories.

## Components
### Action
At rest a square vermilion impression carries paper lettering and 10px side bearings.
Hover deepens the ink. Keyboard focus adds a heavy ink edge and a second impression. Pressed, it straightens.
Disabled type reads “Edition closed” in black on stock. Leave the block in place.

### Field
Set the question in Oswald above a pale piece of stock with 20px to write inside.
Focus colours its whole margin. An error opens a proof slip and returns the cursor.
Long addresses wrap. Add room for another line before shrinking any letters.

### Entry and menu
A woodcut, headline and opening sentence share one link. A brief loses the cut.
Hover darkens the engraving. Focus embraces the whole story. Enter or tap opens it.
An empty column gives the next press time. Loading holds the cut’s space with a pale proof.

### Home
One way home is always in reach: an entry in the menu, the site’s name or a button that says where it goes. This layout decides its place and size. Mark it `data-home`.

### News and notice
A black extra with reversed type rises from the foot. A correction takes a folded proof.
Keep the underlying edition bright. Escape dismisses the proof and restores focus.

### Solid
Engrave each visible face. Keep hatch lines clipped to the rotating form.
Drag by mouse or touch across the cut. Keyboard turns by facets. Print each stop still for reduced motion.

## Structure
- `index.html` | Gather the edition | Name, lead, briefs and notices | Open the paper | Home
- `#report` | Read a dispatch | Headline, cut, account and reply | Press its cut | Front page

## Voice
Good: “The last ferry left at six. We’ll print the new times tomorrow.”
Bad: “Service availability update.”

## Proof
- Do give the lead the largest headline. Don’t repeat that size on every brief.
- Do let a long name break at a space. Don’t crop the last surname on a phone.
- Do lift the crease behind a hard word. Don’t rely on low contrast to suggest age.

## Checklist
On phones collapse secondary columns first. Scroll the whole edition and wrap headlines.
At 390px and double text size, tab to each cut and press the front page stamp.
Keep contrast and reading order even if a second column must go.
