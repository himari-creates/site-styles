---
colors:
  ground: "#f5f1f7"
  patch: "#d4e0f6"
  ink: "#11271f"
  soft: "#3c5a4e"
  button: "#b04363"
  wash: "#84a5e0"
  light: "#dcc8e9"
  accent: "#d96886"
type:
  title: ["Federo", 120, 400, 1]
  heading: ["Federo", 52, 400, 1.05]
  body: ["Alegreya Sans", 20, 400, 1.5]
  action: ["Alegreya Sans", 20, 700, 1.2]
  label: ["Alegreya Sans", 17, 700, 1.3]
spacing: [8, 18, 34, 72]
corners: {"stroke":0}
---

# Impressionism
Bare canvas and one great picture. Leave a third of every screen unpainted.
On a phone the title drops to 52px, body text to 17px or 19px, and one large thing still fills the width.

## Components
### Action
At rest: one loaded stroke. Hover swells and lifts the stroke, and wet light follows the pointer. Pressed, it drops 2px. Disabled, it goes thin and pale and says why.
Keyboard focus draws a 4px outline that clears the edge.

### Field
A smooth band of thin paint. It warms when someone is writing on it.
Keep a long answer inside by growing the field. On error leave the answer alone and say what is missing in a notice.

### Entry and menu
An entry is a painting in its own shape with a name beside it. A menu is a line of words, the open one on a dab of colour. Choices are painted segment bars.
Hover, focus and touch give the same response. While loading, show the entry’s outline and name. An empty place says what comes next.

### Home
One way home is always in reach: an entry in the menu, the site’s name or a button that says where it goes. This layout decides its place and size. Mark it `data-home`.

### News and notice
`news()` drops one short sentence from the top for a few seconds. `notice()` brings up a longer one with its own way out.
Both use the card’s material. Move focus to a notice and return it afterwards.

### Solid
The strokes have real thickness and catch the light. A subject drawn in strokes can turn by drag, touch or arrow keys, with each stroke following its form.
With reduced motion it keeps still until someone turns it.

## Structure
- `index.html` | See what is here | One great object, the main places | Arrive | Home
- `#entry` | Open one thing | The thing, its story, its action | Press it on the first page | The menu
- `#write` | Add your own | Field, choice, result | Press the empty place | The menu

## Voice
Good: “Two places left on Saturday. Bring a coat.”
Bad: “Limited availability. Act now.”

## Proof
- Do let the edge stay ragged. Don’t put a frame or a rounded box round it.
- Do vary the shapes: a strip, a column, an oval. Don’t use a row of matching rectangles.
- Do keep words on bare canvas. Don’t write across the strokes.

## Checklist
Check every word against the busiest part of its ground. Go through the site by keyboard, then by thumb at 390px.
Ask for reduced motion and make sure nothing has gone missing.
