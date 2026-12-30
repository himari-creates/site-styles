---
colors:
  wall: "#cfd2d8"
  ink: "#14111b"
  soft: "#3d3946"
  beam: "#1f5cff"
  night: "#08080c"
type:
  title: ["Dela Gothic One", 120, 400, 1]
  heading: ["Dela Gothic One", 52, 400, 1.05]
  body: ["Schibsted Grotesk", 20, 500, 1.5]
  action: ["Schibsted Grotesk", 20, 700, 1.2]
  label: ["Schibsted Grotesk", 17, 700, 1.3]
spacing: [8, 18, 34, 72]
corners: {"cut":18}
---

# Prism
A pale wall and very little on it. The glass does the decorating.
On a phone the title drops to 52px, body text to 17px or 19px, and one large thing still fills the width.

## Components
### Action
At rest: a cut bar with eight bevels. Hover leans the light across the facets. Pressed, it sinks into its shadow. Disabled, it goes cloudy and keeps its words.
Keyboard focus draws a 4px outline that clears the edge.

### Field
A shallow frosted tray. The centre doesn’t bend anything, so the answer stays sharp.
Keep a long answer inside by growing the field. On error leave the answer alone and say what is missing in a notice.

### Entry and menu
An entry lives on the wall in big type and opens when glass passes over it. A menu is one long bar with a cut piece sitting on the open place.
Hover, focus and touch give the same response. While loading, show the entry’s outline and name. An empty place says what comes next.

### Home
One way home is always in reach: an entry in the menu, the site’s name or a button that says where it goes. This layout decides its place and size. Mark it `data-home`.

### News and notice
`news()` drops one short sentence from the top for a few seconds. `notice()` brings up a longer one with its own way out.
Both use the card’s material. Move focus to a notice and return it afterwards.

### Solid
Turn a piece of glass by drag, touch or arrow keys. Its bend, bevels and shadow must all agree.
With reduced motion it keeps still until someone turns it.

## Structure
- `index.html` | See what is here | One great object, the main places | Arrive | Home
- `#entry` | Open one thing | The thing, its story, its action | Press it on the first page | The menu
- `#write` | Add your own | Field, choice, result | Press the empty place | The menu

## Voice
Good: “Two places left on Saturday. Bring a coat.”
Bad: “Limited availability. Act now.”

## Proof
- Do put large dark shapes behind glass. Don’t lay glass on an empty ground.
- Do let light make the rainbow. Don’t paint a rainbow gradient on a button.
- Do keep one great pane. Don’t scatter ten small ones.

## Checklist
Check every word against the busiest part of its ground. Go through the site by keyboard, then by thumb at 390px.
Ask for reduced motion and make sure nothing has gone missing.
