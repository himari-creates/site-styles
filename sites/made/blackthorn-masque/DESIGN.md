---
colors:
  ground: "#0b010a"
  panel: "#250823"
  ink: "#f6eddf"
  head: "#f4d7a1"
  btn: "#8e122f"
  metal: "#b18c43"
  paper: "#eae0ce"
  quill: "#2f182d"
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
A dark room with one bright window. Keep at least a third of the screen as stone and shadow.
On a phone the title drops to 52px, body text to 17px or 19px, and one large thing still fills the width.

## Components
### Action
At rest: enamel set in a gilt frame with a glow at its foot. Hover brightens it. Pressed, it drops 1px. Disabled, it fades to half and says when it returns.
Keyboard focus draws a 4px outline that clears the edge.

### Field
A dark well in a gilt rim. Words are pale and sit still.
Keep a long answer inside by growing the field. On error leave the answer alone and say what is missing in a notice.

### Entry and menu
An entry is a candle, a pane, a pipe or a letter, whichever fits. A menu is a chandelier with a flame over the open place.
Hover, focus and touch give the same response. While loading, show the entry’s outline and name. An empty place says what comes next.

### Home
Use `k-home` at the same upper left spot on every inner page and name where it goes. It shares the action’s states.

### News and notice
`news()` drops one short sentence from the top for a few seconds. `notice()` brings up a longer one with its own way out.
Both use the card’s material. Move focus to a notice and return it afterwards.

### Solid
The chapel is the depth, and the visitor walks through it. A rose or a drawn object in front can also turn by drag, touch or arrow keys.
With reduced motion it keeps still until someone turns it.

## Structure
- `index.html` | The Blackthorn Masque | Handle the mask and open the invitation
- `#rooms` | The rooms | Visit each room by candlelight
- `#hours` | The evening | Set the clock to see each hour
- `#masks` | The masks | Choose a mask to wear
- `#dance` | Dance card | Claim dances and record partners
- `#reply` | Your reply | Sign and save the invitation

- `#rooms/0` | Great Hall | Visit the room and see its programme
- `#rooms/1` | Ballroom | Visit the room and see its programme
- `#rooms/2` | Chapel | Visit the room and see its programme
- `#rooms/3` | Orangery | Visit the room and see its programme
- `#rooms/4` | Sea Gallery | Visit the room and see its programme
- `#hours/0` | 7 pm | Set the clock
- `#hours/1` | 8 pm | Set the clock
- `#hours/2` | 9 pm | Set the clock
- `#hours/3` | 10 pm | Set the clock
- `#hours/4` | 11 pm | Set the clock
- `#hours/5` | Midnight | Set the clock
- `#hours/6` | 1 am | Set the clock
- `#hours/7` | 2 am | Set the clock

## Voice
Good: “Two places left on Saturday. Bring a coat.”
Bad: “Limited availability. Act now.”

## Proof
- Do leave the window uncovered. Don’t put a paragraph across it.
- Do grow one enormous rose. Don’t sprinkle twenty small ones.
- Do change the whole mix at once. Don’t tint one button by hand.

## Checklist
Check every word against the busiest part of its ground. Go through the site by keyboard, then by thumb at 390px.
Ask for reduced motion and make sure nothing has gone missing.
