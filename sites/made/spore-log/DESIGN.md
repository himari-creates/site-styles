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
Fit a stepped 56px mint sign into the lower right of the floor, clear of the working sprites.
Set “Back to depot” in FiveWide on data-home. Share switch states and keep the sign visible through long scenes.

### News and notice
Swap a short reply into the existing speech space. A longer notice takes an opaque two-tone window.
“Carry on” or Escape closes the window and restores the speaker’s target. Leave the street at full brightness.

### Solid
Turn a tiled volume by mouse, touch or keyboard. Reproject its near corners to whole pixels before drawing.
Use nearest-neighbour scaling. Reduced motion holds the selected pose and removes passing scenery.

## Structure
Home is the clearing. The cottage opens #add and wooden signs lead to #finds, #walks and #safety.
#add records a find in #finds. #walks gives times and trailheads. #safety covers observation and poisoning.
- `index.html` | Club clearing | Trail signs and mushroom cottage | Open a destination | Home
- `#finds` | Recent finds | Member observations | Log a find | Back to Spore Log
- `#walks` | Upcoming walks | Dates and meeting places | Read safety guide | Back to Spore Log
- `#safety` | Safety guide | Identification and emergency advice | Visit Poison Control | Back to Spore Log
- `#add` | Log a find | Observation form | Save find | Back to Spore Log
