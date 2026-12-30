---
colors:
  floor: "#fccf28"
  slab: "#fbf6e6"
  ink: "#1d1833"
  well: "#e5ddc4"
  c1: "#df2225"
  c2: "#1251cc"
  c3: "#008441"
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
One way home is always in reach: an entry in the menu, the site’s name or a button that says where it goes. This layout decides its place and size. Mark it `data-home`.

### News and notice
`news()` drops one short sentence from the top for a few seconds. `notice()` brings up a longer one with its own way out.
Both use the card’s material. Move focus to a notice and return it afterwards.

### Solid
Everything is already solid. Give one cube, tower or picture that can be turned, stacked or toppled by drag, touch or arrow keys.
With reduced motion it keeps still until someone turns it.

## Structure
- `index.html` | See what is here | One great object, the main places | Arrive | Home
- `#entry` | Open one thing | The thing, its story, its action | Press it on the first page | The menu
- `#write` | Add your own | Field, choice, result | Press the empty place | The menu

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
