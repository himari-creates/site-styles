---
colors:
  alloy: "#c4c2ba"
  paint: "#242420"
  oxide: "#b42e12"
  bulb: "#ffbd57"
  glass: "#140e0b"
type:
  title: ["Yellowtail", 64, 400, 1]
  dial: ["Narrow", 36, 400, 1]
  body: ["Barlow", 21, 400, 1.25]
  action: ["Barlow", 20, 700, 1.2]
spacing: [4, 10, 16, 28, 48]
corners: {"plate":6,"slot":8,"wheel":96}
---

# Faceplate
Mill the openings before setting the lettering. Reflected daylight travels across the whole alloy sheet.
Cut a 6px radius with the same tool on each plate. Leave 16px for screw heads and 48px for knuckles.
Light from behind belongs to glass alone. Use the casting script once.

## Components
### Action in a socket
Seat a dark key in a socket. At rest show its upper bevel and a 4px foot. A rocker also owns a lamp.
Hover catches the bevel. Keyboard focus lights the socket. Pressed keys sink and cast an inner shadow.
Print the latched state beside the lamp. A disabled switch stays locked with the fault engraved alongside.

### Field under the bezel
Slide an ivory request slip under the lip of the bezel. Keep the Barlow question outside the writing well.
Focus lights the lip. Feed long copy down the slip. On error retain the request and name the missing detail.

### Entry and menu by circuit
Give every circuit a lit scene under glass and a corresponding number cast into the dial.
Hover warms the scene. Focus lights the number and recess together. Push or press Enter to open it.
Loading leaves the legend lit. An empty frequency reports silence and the nearest occupied setting.

### Home
One way home is always in reach: an entry in the menu, the site’s name or a button that says where it goes. This layout decides its place and size. Mark it `data-home`.

### News and notice on the dial
Replace the dial reading for a short confirmation. Eject a service slip for a fault that needs attention.
Escape clears the slip and restores the last control. The pilot lamp keeps its setting.

### Solid wheel
Cut radial flutes into a deep wheel. Turn by touch or drag, step by key and press the hub to select.
Rotate the shaft under a stationary legend. Reduced motion goes straight to the detent.
On narrow sets move the speaker first. Wrap speech below the dial and scroll the transcript freely.

## Structure
- `index.html` | Lighthouse receiver, volume and upcoming broadcasts
- `index.html#schedule` | Seven days of programme notes
- `index.html#archive` | Searchable excerpts
- `index.html#studio` | Messages and requests
- `index.html#make` | Pilot guide and proposal

## Voice
Good: “The lamp is on. Turn one click to hear the kitchen.”
Bad: “Audio interface enabled.”

## Proof
- Do let each click select one value. Don’t require a whole revolution for one step.
- Do leave the painted legend upright. Don’t rotate words with the knurl.
- Do test with sound off. Don’t make a click the sole confirmation.

## Checklist
Use one hand at phone width, then just the keyboard. Tune both ends, enter, return and reload.
Move a screw or widen the bezel wherever it masks focus.

## Station setup
Open index.html directly. The demonstration schedule follows the listener’s local clock. The shows and presenters are fictional. Each daily slot selects a starting point in radio.mp3, a two-minute original instrumental mix. The archive indexes four excerpts from that file. levels.js holds stereo levels sampled every tenth of a second.

For deployment, supply a stream and separate episode audio, set the station timezone and replace studio@kiteradio.example in site.js. The draft forms open the listener’s mail client. They have no server-side inbox.
