---
colors:
  stock: "#f8f1dc"
  umber: "#382416"
  lake: "#225574"
  route: "#c02c17"
type:
  title: ["Fell", 78, 400, 1.02]
  heading: ["Fell", 46, 400, 1.1]
  body: ["Book", 21, 400, 1.42]
  action: ["Stamp", 21, 600, 1.15]
  note: ["Pen", 26, 400, 1.31]
  hand: ["Hand", 21, 400, 1.48]
spacing: [3, 8, 16, 28, 48]
corners: {"sheet":0,"tag":6,"spine":12}
---

# Contour
Cut the relief in umber and let the water find its own level in blue. Red belongs to the traveller’s route.
Leave 3px of unprinted cotton around a name. Allow 48px at a binding for the page to rise into its 12px curve.
A loose sheet stays square. A frequently handled survey tag wears down to a 6px corner.

## Components
### Action
At rest a keyed object sits in its engraved shadow. Give a movable tool a stamped stock label at its foot.
Hover warms the paper. Keyboard focus leaves a blue impression round the cut. Pressed, the shadow closes.
For a disabled tool print what is missing beside the empty socket.

### Field
Keep the surveyor’s question upright and give the visitor a pale ochre patch 16px deep at either side.
On focus the stock clears to cream. Let long entries wrap freely, with dates on their own line if needed.
Return an error on a loose slip. Preserve the whole entry and put the cursor at the first missing fact.

### Entry and menu
A landmark owns its name and elevation. A voice in the margin can open a particular entry at that landmark.
Raise the reserve on hover, ink the cut on focus and settle it when pressed. Enter and touch follow the same route.
While loading keep the last contour visible. An empty index offers a known place to search for.

### Home
One way home is always in reach: an entry in the menu, the site’s name or a button that says where it goes. This layout decides its place and size. Mark it `data-home`.

### News and notice
A short correction takes a dark red ink block at the top. A longer notice sits on its own cotton slip.
Focus the slip. “Continue” or Escape puts the visitor back at the last landmark without dimming the map.

### Solid
Project successive contours from actual heights. Clip the far slope behind the nearer ridge as the relief turns.
Drag across the relief by touch or mouse. Offer keyboard turns and leave vertical scrolling free.
Reduced motion sets the bearing immediately. Reposition live names after every change of scale.

## Structure
- `index.html` | Locate a record | Survey title, relief, names, index | Unfold the survey | Home
- `#landmark` | Read the local record | Place, height, objects, visitors’ writing | Press a named feature | The menu

## Voice
Good: “The north path ends here. The last two walkers came up from the lake.”
Bad: “Route data unavailable.”

## Proof
- Do interrupt a contour for a name. Don’t engrave through the letters.
- Do move a crowded name into the index. Don’t lose the landmark when the ridge turns.
- Do keep the book’s ink dark in snow or night light. Don’t let sky colours tint a visitor’s entry.

## Checklist
Choose a distant place, rotate the relief and open a record from the index at phone width.
Write a long entry, reload, take the last tag home and check the map bearing with Back.
