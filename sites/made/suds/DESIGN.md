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
Each entry is its own food with its own silhouette. A menu is a row of mochi, and the open one has turned to jelly.
Hover, focus and touch give the same response. While loading, show the entry’s outline and name. An empty place says what comes next.

### Home
Use `k-home` at the same upper left spot on every inner page and name where it goes. It shares the action’s states.

### News and notice
`news()` drops one short sentence from the top for a few seconds. `notice()` brings up a longer one with its own way out.
Both use the card’s material. Move focus to a notice and return it afterwards.

### Solid
Stack the dish in layers that come apart by drag, touch or arrow keys: bun, filling, bun. Each layer keeps its shadow.
With reduced motion it keeps still until someone turns it.

## Structure
- `index.html` | Suds | Tap the washer or choose a service
- `#machines` | Machines | Select one of twelve drums to see its size, price and finish time
- `#prices` | Prices | Fill a piggy bank with the cost of washing and drying
- `#stains` | Stain guide | Change the stain on a hanging shirt and read its treatment
- `#service` | Service wash | Pack a basket and prepare a counter ticket saved on this device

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
