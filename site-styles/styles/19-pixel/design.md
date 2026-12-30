---
colors:
  ink: "#100f32"
  mint: "#75e6cf"
  light: "#fff5cb"
  amber: "#ffbe52"
  rose: "#ef7989"
  shadow: "#252056"
type:
  title: ["FiveWide", 60, 400, 1]
  scene: ["FiveWide", 30, 400, 1.2]
  body: ["FiveWide", 20, 400, 1.5]
  action: ["FiveWide", 20, 400, 1.2]
spacing: [2, 4, 8, 16, 32]
corners: {"tile":0,"step":0,"glass":0}
---

# Pixel
Work in squares. Give each material a shadow, local colour and one edge light before adding a reflection.
Cut a corner by dropping a whole square. Keep CSS radii at zero. At double scale a 4px bevel is two source pixels.
FiveWide uses a five-column alphabet. Leave 8px around words and check fallback glyphs for names.

## Components
### Action
Set a mint face into a midnight socket with a bright top step. At rest leave a dark heel below.
Hover swaps the face to cream. Keyboard focus fills it amber. Pressed, it drops one step and hides the heel.
A disabled switch shows an unlit window and a reason in steady type.

### Field
Carve an ink recess for input. Print the prompt on the casing and the value in cream.
Focus lights the whole recess. Wrap long words by character when necessary. Keep the current line visible.
An error holds the typed value and names the first digit to correct in a speech space.

### Entry and menu
Light one window for each destination. Give the active sprite an actual button matching its moving bounds.
Hover swaps its palette, focus lights its contour and a press deepens the shade. Enter and tap open the same address.
Hold the last complete tiles during loading. An empty stop displays the next service.

### Home
One way home is always in reach: an entry in the menu, the site’s name or a button that says where it goes. This layout decides its place and size. Mark it `data-home`.

### News and notice
Swap a short reply into the existing speech space. A longer notice takes an opaque two-tone window.
“Carry on” or Escape closes the window and restores the speaker’s target. Leave the street at full brightness.

### Solid
Turn a tiled volume by mouse, touch or keyboard. Reproject its near corners to whole pixels before drawing.
Use nearest-neighbour scaling. Reduced motion holds the selected pose and removes passing scenery.

## Structure
- `index.html` | Choose a journey | Place name, lit destinations, departure signs | Arrive at the depot | Home
- `#ride` | Make a choice | Speaker, request, working object, result | Press a destination | The menu

## Voice
Good: “That fare stops at the bridge. Try the green ticket.”
Bad: “Selection out of range.”

## Proof
- Do enlarge by a whole factor. Don’t soften a diagonal with a blurred edge.
- Do break a long speech before the last word clips. Don’t cover the speaker’s hands.
- Do match hit areas after a resize. Don’t leave focus on an invisible sprite.

## Checklist
Freeze the scene at two viewport widths. Read the smallest destination, tab to it and try a wrong choice.
Check the return sign clears the active object at both widths with sound off.
