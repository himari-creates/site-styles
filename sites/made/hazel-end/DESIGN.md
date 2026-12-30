---
colors:
  wall: "#eceeeb"
  lead: "#1c1f22"
  blue: "#3568cc"
  amber: "#eeb23a"
type:
  title: ["Grenze Gotisch", 120, 700, 1]
  heading: ["Grenze Gotisch", 52, 700, 1.05]
  body: ["Alegreya Sans", 20, 500, 1.5]
  action: ["Alegreya Sans", 20, 700, 1.2]
  label: ["Alegreya Sans", 17, 700, 1.3]
spacing: [8, 18, 34, 72]
corners: {"pane":6,"card":10}
---

# Stained Glass
Pale wall, one great window. Give the light on the floor 200px of nothing to land on.
On a phone the title drops to 52px, body text to 17px or 19px, and one large thing still fills the width.

## Components
### Action
At rest: a leaded pane with pale or dark words, whichever suits the glass. Hover lights it. Pressed, it dims for a moment. Disabled, the glass turns grey and the words say why.
Keyboard focus draws a 4px outline that clears the edge.

### Field
A sheet of pale opal in a thin lead rim. Words sit still and dark on it.
Keep a long answer inside by growing the field. On error leave the answer alone and say what is missing in a notice.

### Entry and menu
An entry is a pane cut for its subject. A menu is a row of lancets in one frame, the open one lit from behind.
Hover, focus and touch give the same response. While loading, show the entry’s outline and name. An empty place says what comes next.

### Home
Use `k-home` at the same upper left spot on every inner page and name where it goes. It shares the action’s states.

### News and notice
`news()` drops one short sentence from the top for a few seconds. `notice()` brings up a longer one with its own way out.
Both use the card’s material. Move focus to a notice and return it afterwards.

### Solid
Fold a window on its hinge or turn a lantern made of panes by drag, touch or arrow keys. The colour on the floor follows.
With reduced motion it keeps still until someone turns it.

## Structure
- `index.html` | Open the three windows | Orchard triptych | Arrive | Home
- `#apples` | Compare apples | Fourteen illustrated tasting notes | Our apples | Back to Hazel End
- `#year` | Follow the seasons | Twelve monthly notes | The orchard year | Back to Hazel End
- `#picking` | Reserve a visit | Saturday slots and visitor details | Saturday picking | Back to Hazel End


## Voice
Good: “Two places left on Saturday. Bring a coat.”
Bad: “Limited availability. Act now.”

## Proof
- Do draw the subject in lead lines. Don’t hang a photograph beside a pattern.
- Do let colour fall on bare wall. Don’t put text in the brightest patch.
- Do use calm glass behind a paragraph. Don’t set one on red.

## Checklist
Check every word against the busiest part of its ground. Go through the site by keyboard, then by thumb at 390px.
Ask for reduced motion and make sure nothing has gone missing.
