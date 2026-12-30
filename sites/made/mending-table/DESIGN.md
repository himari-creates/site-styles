---
colors:
  paper: "#eff1f0"
  sheet: "#f9faf9"
  graphite: "#2b2d33"
  rubbed: "#50535b"
  crayon: "#2f73a8"
type:
  title: ["Londrina Solid", 120, 900, 1]
  heading: ["Londrina Solid", 52, 900, 1.05]
  body: ["Kalam", 20, 400, 1.5]
  action: ["Kalam", 20, 700, 1.2]
  label: ["Kalam", 17, 700, 1.3]
spacing: [8, 18, 34, 72]
corners: {"sheet":0}
---

# One Pencil
White paper with room round every drawing. One blue pencil, used sparingly.
On a phone the title drops to 52px, body text to 17px or 19px, and one large thing still fills the width.

## Components
### Action
At rest: a pencilled edge with light blue hatching. Hover hatches it a second time. Pressed, the shading goes dark. Disabled, only faint construction lines remain.
Keyboard focus draws a 4px outline that clears the edge.

### Field
A drawn box with paper inside. Writing appears in the neat hand.
Keep a long answer inside by growing the field. On error leave the answer alone and say what is missing in a notice.

### Entry and menu
Draw the entry itself and write its name on or under it. A menu is a set of drawn tabs, the open one shaded.
Hover, focus and touch give the same response. While loading, show the entry’s outline and name. An empty place says what comes next.

### Home
Use `k-home` at the same upper left spot on every inner page and name where it goes. It shares the action’s states.

### News and notice
`news()` drops one short sentence from the top for a few seconds. `notice()` brings up a longer one with its own way out.
Both use the card’s material. Move focus to a notice and return it afterwards.

### Solid
Draw the subject as a wireframe and hatch each face by its angle. Turn it by drag, touch or arrow keys and the hatching follows.
With reduced motion it keeps still until someone turns it.

## Structure
- `index.html` | Find a repair | Illustrated table | Arrive | Home
- `#past` | Browse example repairs | Repair notes | Notebook | Home
- `#bring` | Tell volunteers | Intake form | Bring an item | Home
- `#lamps` | Prepare for a visit | Lamps guide | Drawing | Home
- `#bring/lamps` | Send a report | Preselected item | Guide | Home
- `#toasters` | Prepare for a visit | Toasters guide | Drawing | Home
- `#bring/toasters` | Send a report | Preselected item | Guide | Home
- `#zips` | Prepare for a visit | Zips guide | Drawing | Home
- `#bring/zips` | Send a report | Preselected item | Guide | Home
- `#radios` | Prepare for a visit | Radios guide | Drawing | Home
- `#bring/radios` | Send a report | Preselected item | Guide | Home
- `#chairs` | Prepare for a visit | Chairs guide | Drawing | Home
- `#bring/chairs` | Send a report | Preselected item | Guide | Home

## Voice
Good: “Two places left on Saturday. Bring a coat.”
Bad: “Limited availability. Act now.”

## Proof
- Do shade with strokes. Don’t use a grey fill.
- Do leave construction lines in. Don’t add a paper texture photograph.
- Do use blue once a screen. Don’t colour the drawing.

## Checklist
Check every word against the busiest part of its ground. Go through the site by keyboard, then by thumb at 390px.
Ask for reduced motion and make sure nothing has gone missing.
