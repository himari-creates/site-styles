---
colors:
  blue: "#0e4191"
  deep: "#082e73"
  chalk: "#f1f8eb"
  trace: "#9ad6ff"
  pencil: "#ffdb55"
  stock: "#ffefc5"
type:
  title: ["Hand", 72, 400, 1]
  body: ["Hand", 24, 400, 1.32]
  dimension: ["Barlow", 22, 400, 1.1]
  action: ["Hand", 28, 400, 1.1]
  amendment: ["Caveat", 32, 400, 1.1]
spacing: [6, 12, 24, 48, 120]
corners: {"sheet":0,"mask":0,"chalkJoin":2}
---

# Blueprint
Expose the object in white on blue. Keep yellow wax for changes the draughtsperson can still make.
Work to 24px squares with a stronger division at 120px. Clear half a square either side of a measurement.
A knife cuts sharp corners in the mask. Compressed chalk leaves a round join on the drawing.

## Components
### Action on the drawing
At rest press directly on the outlined part. A separate operation lives on a slant-cut yellow paper mask.
Hover strengthens the chalk. Keyboard focus lights the contour in yellow or turns a yellow mask white.
Pressed marks deepen into the blue. A disabled part keeps its outline and a note naming the missing joint.

### Field for a dimension
Set dimensions in Barlow on sawdust stock. Leave the unit visible after the value changes.
On focus expose the full writing surface. Break long specifications between material and size.
For an error circle the affected joint in pencil and keep both the entered and allowed measures readable.

### Entry and menu by assembly
One working drawing holds all major assemblies. Distinguish a section by its cut grain and a plan by its footprint.
Use part states throughout. Touch the part or press Enter to open its own drawing.
Loading holds the footprint in tracing blue. Empty space shows the intended fit in chalk.

### Home
One way home is always in reach: an entry in the menu, the site’s name or a button that says where it goes. This layout decides its place and size. Mark it `data-home`.

### News and notice in pencil
Change a measured total in place. Let a pencil query on loose stock cover the disputed joint for a longer notice.
Escape uncovers the joint and gives it focus. Keep the remainder of the plan exposed.

### Solid joint
Build joints on local axes. Separate by drag, touch or keyboard and keep hatching attached to the rotating face.
Reduced motion shows the two working positions. On a phone move notes below the section before scaling it.
Scroll the cut list as a document. Keep every dimension attached to its part.

## Structure
- `index.html` | Find an assembly | Project, drawing, named parts | Unroll print | Home
- `#section` | See how it fits | Section, dimensions, joint notes | Open cut face | All plans
- `#materials` | Prepare stock | Pieces, quantities, total | Touch the timber | All plans

## Voice
Good: “The shelf is 12 mm too wide. Shorten the left end.”
Bad: “Geometry invalid.”

## Proof
- Do keep units beside every measurement. Don’t hide them under a moving face.
- Do show the joint at both stops. Don’t require a drag to understand the fit.
- Do test pale chalk against the brightest wash. Don’t use guide blue for instructions.

## Checklist
At double size open each assembly by keyboard, change one value and verify the resulting total.
Wash away a grid square before letting it cross a difficult numeral.
