---
colors:
  ink: "#07304f"
  pane: "#f3faff"
  sky: "#2f9be8"
  land: "#6cbf2a"
  deep: "#063f78"
type:
  title: ["Istok Web", 120, 700, 1]
  heading: ["Istok Web", 52, 700, 1.05]
  body: ["Istok Web", 20, 400, 1.5]
  action: ["Istok Web", 20, 700, 1.2]
  label: ["Istok Web", 17, 700, 1.3]
spacing: [8, 18, 34, 72]
corners: {"glass":22,"tile":12}
---

# Frutiger Aero
Everything is wet and in daylight. Leave a third of the window as open sky.
On a phone the title drops to 52px, body text to 17px or 19px, and one large thing still fills the width.

## Components
### Action
At rest: a gel fitting with a white crown and a coloured glow at its foot. Hover brings the glow up. Pressed, it darkens and drops 2px. Disabled, it loses its gloss and says when it returns.
Keyboard focus draws a 4px outline that clears the edge.

### Field
A white well cut into the glass with a shadow along its top edge.
Keep a long answer inside by growing the field. On error leave the answer alone and say what is missing in a notice.

### Entry and menu
Each entry is a different thing in the scene: a float, a bead, a tile. The dock is a glass shelf of glossy squares, each with a white symbol from the kit’s one set and its name on a dark chip when open.
Hover, focus and touch give the same response. While loading, show the entry’s outline and name. An empty place says what comes next.

### Home
Use `k-home` at the same upper left spot on every inner page and name where it goes. It shares the action’s states.

### News and notice
`news()` drops one short sentence from the top for a few seconds. `notice()` brings up a longer one with its own way out.
Both use the card’s material. Move focus to a notice and return it afterwards.

### Solid
The scene is the depth. A thing in front of it can turn by drag, touch or arrow keys.
With reduced motion it keeps still until someone turns it.

## Structure
- `index.html` | Long Meadow | Explore the shore, choose a pitch or use the dock
- `#pitches` | Pitch map | Inspect all twenty tents and select a stay
- `#weather` | Forecast | Preview the air and lake conditions
- `#lake` | On the lake | Pick a surface activity or dive in
- `#under` | Under the lake | Discover the shallows
- `#book` | Book a stay | Choose dates and guests and save locally
- `#stay` | Your stay | Review the saved booking

## Voice
Good: “Two places left on Saturday. Bring a coat.”
Bad: “Limited availability. Act now.”

## Proof
- Do put long text on glass. Don’t set it on grass.
- Do change the whole weather with one setting. Don’t recolour one part by hand.
- Do leave sky empty. Don’t fill it with panes.

## Checklist
Check every word against the busiest part of its ground. Go through the site by keyboard, then by thumb at 390px.
Ask for reduced motion and make sure nothing has gone missing.
