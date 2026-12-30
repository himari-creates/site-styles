---
colors:
  ground: "#000412"
  panel: "#03152f"
  ink: "#f7edde"
  head: "#fad49e"
  btn: "#8f122b"
  metal: "#b8883e"
  paper: "#ecdfcd"
  quill: "#0e223c"
type:
  title: ["Grenze Gotisch", 120, 500, 1]
  heading: ["Grenze Gotisch", 52, 500, 1.05]
  body: ["Grenze", 20, 400, 1.5]
  action: ["Grenze", 20, 700, 1.2]
  label: ["Grenze", 17, 700, 1.3]
spacing: [8, 18, 34, 72]
corners: {"frame":0,"door":26}
---

# Gothic
Midnight blue with one warm light in it. Keep at least a third of the screen as open sky and shadow.
On a phone the title drops to 52px, body text to 17px or 19px, and one large thing still fills the width.

## Components
### Action
At rest: enamel set in a gilt frame with a glow at its foot. Hover brightens it. Pressed, it drops 1px. Disabled, it fades to half and says when it returns.
Keyboard focus draws a 4px outline that clears the edge.

### Field
A dark well in a gilt rim. Words are pale and sit still.
Keep a long answer inside by growing the field. On error leave the answer alone and say what is missing in a notice.

### Entry and menu
An entry is a candle, a bud, a pipe or a letter, whichever fits. A menu is a chandelier with a flame over the open place.
Hover, focus and touch give the same response. While loading, show the entry’s outline and name. An empty place says what comes next.

### Home
One way home is always in reach: an entry in the menu, the site’s name or a button that says where it goes. This layout decides its place and size. Mark it `data-home`.

### News and notice
`news()` drops one short sentence from the top for a few seconds. `notice()` brings up a longer one with its own way out.
Both use the card’s material. Move focus to a notice and return it afterwards.

### Solid
The house has depth, and the visitor moves through it. A drawn object in front can also turn by drag, touch or arrow keys.
With reduced motion it keeps still until someone turns it.

## Structure
- `index.html` | See what is here | One great object, the main places | Arrive | Home
- `#entry` | Open one thing | The thing, its story, its action | Press it on the first page | The menu
- `#write` | Add your own | Field, choice, result | Press the empty place | The menu

## Voice
Good: “Two places left on Saturday. Bring a coat.”
Bad: “Limited availability. Act now.”

## Proof
- Do leave open sky round the great object. Don’t cover it with cards.
- Do light one title like wire. Don’t make every word glow.
- Do change the whole mix at once. Don’t tint one button by hand.

## Checklist
Check every word against the busiest part of its ground. Go through the site by keyboard, then by thumb at 390px.
Ask for reduced motion and make sure nothing has gone missing.
