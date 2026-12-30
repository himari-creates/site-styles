---
colors:
  cocoa: "#4a1a0c"
  milk: "#fff6ee"
  butter: "#ffdb70"
  jelly: "#dc2b52"
  choc: "#4f240f"
type:
  title: ["Cherry Bomb One", 120, 400, 1]
  heading: ["Cherry Bomb One", 52, 400, 1.05]
  body: ["Zen Maru Gothic", 20, 700, 1.5]
  action: ["Zen Maru Gothic", 20, 700, 1.2]
  label: ["Zen Maru Gothic", 17, 700, 1.3]
spacing: [8, 18, 34, 72]
corners: {"mochi":46,"crust":33}
---

# Lunch
Gingham to every edge and one enormous dish. Smaller things gather round it.
On a phone the title drops to 52px, body text to 17px or 19px, and one large thing still fills the width.

## Components
### Action
At rest: jelly with bubbles in it and a wet highlight. Hover swells it a little. Pressed, it squashes flat and springs back. Disabled, it turns to plain mochi and says why.
Keyboard focus draws a 4px outline that clears the edge.

### Field
Milk inside a baked crust. The words are heavy and brown.
Keep a long answer inside by growing the field. On error leave the answer alone and say what is missing in a notice.

### Entry and menu
Each entry is its own food with its own silhouette. The main menu is a burger whose layers are the links. A pie or a bento holds a choice worth the middle of the page.
Hover, focus and touch give the same response. While loading, show the entry’s outline and name. An empty place says what comes next.

### Home
One way home is always in reach: an entry in the menu, the site’s name or a button that says where it goes. This layout decides its place and size. Mark it `data-home`.

### News and notice
`news()` drops one short sentence from the top for a few seconds. `notice()` brings up a longer one with its own way out.
Both use the card’s material. Move focus to a notice and return it afterwards.

### Solid
Stack the dish in layers that come apart by drag, touch or arrow keys: bun, filling, bun. Each layer keeps its shadow.
With reduced motion it keeps still until someone turns it.

## Structure
- `index.html` | See what is here | One great object, the main places | Arrive | Home
- `#entry` | Open one thing | The thing, its story, its action | Press it on the first page | The menu
- `#write` | Add your own | Field, choice, result | Press the empty place | The menu

## Voice
Good: “Two places left on Saturday. Bring a coat.”
Bad: “Limited availability. Act now.”

## Proof
- Do cook the subject its own dish. Don’t reuse the burger.
- Do let one face be enormous. Don’t put a face on every word.
- Do keep paragraphs on mochi. Don’t set them on gingham.

## Checklist
Check every word against the busiest part of its ground. Go through the site by keyboard, then by thumb at 390px.
Ask for reduced motion and make sure nothing has gone missing.
