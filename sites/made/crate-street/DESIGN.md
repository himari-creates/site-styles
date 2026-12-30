---
colors:
  floor: "#202044"
  slab: "#fbf6e6"
  ink: "#1d1833"
  well: "#e5ddc4"
  c1: "#ff704f"
  c2: "#54e4be"
  c3: "#c69aff"
type:
  title: ["Rubik", 120, 900, 1]
  heading: ["Rubik", 52, 900, 1.05]
  body: ["Rubik", 20, 400, 1.5]
  action: ["Rubik", 20, 700, 1.2]
  label: ["Rubik", 17, 700, 1.3]
spacing: [8, 18, 34, 72]
corners: {"block":5,"key":12,"slab":15}
---

# Blocks
A bright floor to every edge and one enormous thing built on it.
On a phone the title drops to 52px, body text to 17px or 19px, and one large thing still fills the width.

## Components
### Action
At rest: a block that stands proud of the floor. Hover lifts it. Pressed, it sinks level. Disabled, it sits low and pale and says why.
Keyboard focus draws a 4px outline that clears the edge.

### Field
A deep well cut into a slab, with bold words in it.
Keep a long answer inside by growing the field. On error leave the answer alone and say what is missing in a notice.

### Entry and menu
An entry is a block picture or a coloured block with its name. The menu is made of blocks that mean something on this site.
Hover, focus and touch give the same response. While loading, show the entry’s outline and name. An empty place says what comes next.

### Home
Use `k-home` at the same upper left spot on every inner page and name where it goes. It shares the action’s states.

### News and notice
`news()` drops one short sentence from the top for a few seconds. `notice()` brings up a longer one with its own way out.
Both use the card’s material. Move focus to a notice and return it afterwards.

### Solid
Everything is already solid. Give one cube, tower or picture that can be turned, stacked or toppled by drag, touch or arrow keys.
With reduced motion it keeps still until someone turns it.

## Structure
- `index.html` | Choose a destination | Toy railway and market sign | Arrive | Home
- `#stalls` | Find a cook | Searchable menu board | Tonight’s stalls | Crate Street
- `#map` | Locate a pitch | Four market lanes | Stall map | Crate Street
- `#music` | Pick a set | Stage and lineup | Live music | Crate Street
- `#plan` | Arrange dinner | Shared order and meeting details | Food plan | Crate Street
- `#stall-1` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-2` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-3` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-4` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-5` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-6` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-7` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-8` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-9` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-10` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-11` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-12` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-13` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-14` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-15` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-16` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-17` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-18` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-19` | Visit a stall | Menu and local notes | Select a pitch | Crate Street
- `#stall-20` | Visit a stall | Menu and local notes | Select a pitch | Crate Street

## Voice
Good: “Two places left on Saturday. Bring a coat.”
Bad: “Limited availability. Act now.”

## Proof
- Do build short words from blocks. Don’t build a sentence.
- Do mix colours from the subject. Don’t ship the sample yellow.
- Do set reading on a slab. Don’t set a paragraph on the floor.

## Checklist
Check every word against the busiest part of its ground. Go through the site by keyboard, then by thumb at 390px.
Ask for reduced motion and make sure nothing has gone missing.
