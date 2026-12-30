---
colors:
  stock: "#fff4d6"
  ink: "#102f37"
  enamel: "#00635e"
  signal: "#d93820"
  brass: "#ffbb38"
type:
  title: ["Lilita", 64, 400, 0.92]
  part: ["Lilita", 32, 400, 1]
  body: ["DM", 19, 700, 1.4]
  label: ["DM", 18, 700, 1.25]
  action: ["Lilita", 22, 400, 1.1]
spacing: [3, 9, 14, 24, 32]
corners: {"stock":4,"plate":9,"casting":13,"plunger":40}
---

# Contraption
Round a cast edge to 13px for the mould. A 9px corner leaves a flat seat for a screw.
Every fixture earns its screws. Set brass against green and save red for the moving part.
Leave 14px inside a fitting, 24px between tools and 32px for a hand to turn a shaft.

## Components
### Action
At rest a green casting carries cream words and a 5px foot. The start plunger has a round cap.
Hover lifts the cap 3px. Keyboard focus lights the rim. Pressed, it sinks onto its foot.
When disabled, lock it down and print the missing part’s name beside the socket.

### Field
A cream job ticket slots under a brass clip. Its question stays above the writing.
Focus lifts the clip. Wrap long stock numbers. An error raises a repair note and keeps the draft.

### Entry and menu
A moving assembly owns a bolted nameplate. Spare parts get smaller brass tags.
Hover catches the bolt heads. Focus outlines the assembly. Tap or Enter opens the works.
While loading, leave the plinth and name in place. An empty bay shows what fits there.

### Home
One way home is always in reach: an entry in the menu, the site’s name or a button that says where it goes. This layout decides its place and size. Mark it `data-home`.

### News and notice
Short news slides down on a brass tally. Instructions unfold on a cream maintenance ticket.
Escape releases the clip and returns focus. Keep the workshop lit behind the ticket.

### Solid
Turn one axle by hand, touch or keyboard. Mesh the teeth so the next shaft turns against it.
Select a part to separate it along its axis. Reduced motion shows the assembled and open stops.

## Structure
- `index.html` | Choose a mechanism | Sign, assemblies, bench | Enter workshop | Home
- `#works` | Trace a cycle | Driver, gears, output | Press nameplate | All machines

## Voice
Good: “The belt slipped. Seat it on the little wheel and try again.”
Bad: “Invalid configuration.”

## Proof
- Do leave 3px of rim visible when pressed. Don’t let the cap pass through its base.
- Do keep the nameplate readable with the motor stopped. Don’t put words on spinning teeth.
- Do print dark ink on brass. Don’t set cream words on the yellow highlight.

## Checklist
Stop motion, zoom to 200%, operate each shaft by key and return from the last bay.
If a casting clips the focus ring, enlarge its socket. Keep the ring.
