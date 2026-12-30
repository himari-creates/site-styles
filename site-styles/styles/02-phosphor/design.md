---
colors:
  glass: "#02100b"
  beam: "#89ffae"
  hot: "#c6ffcb"
  trace: "#5ddf8b"
type:
  title: ["Pixel", 88, 400, 0.9]
  body: ["Mono", 21, 400, 1.44]
  action: ["Mono", 20, 700, 1.15]
  note: ["Pen", 28, 400, 1.2]
spacing: [4, 12, 24, 54]
corners: {"key":0,"well":5,"feedHole":6}
---

# Phosphor
Work in light. A return has a hard centre and a much softer afterglow.
Space readings by a 54px graticule cell. Reserve 12px for bloom at either end of a legend.
Keep reverse video square to the scan. Round only a recessed well or a punched hole.

## Components
### Action in reverse video
A reverse key at rest cuts dark Mono out of the beam. Clip one lower corner like a missing scan.
Hover heats the face. Keyboard focus lights its entire perimeter. Pressed phosphor briefly loses intensity.
A latched key reads its setting. A disabled key stays dark with a bright reason.

### Field on the feed
Sink a call sign into a dark well with the unit outside it. Raise the beam on hover and light the well on focus.
Break long transmissions between words on the paper feed. An error keeps the buffer and names the bad unit.

### Entry and menu by signal
Draw each source as its own trace with a live name and time. A full report gets a longer sweep.
Hover brightens the trace, focus reverses the call sign, Enter or touch locks onto the source.
Keep coordinates during loading. For an empty sweep print the interval searched.

### Home
One way home is always in reach: an entry in the menu, the site’s name or a button that says where it goes. This layout decides its place and size. Mark it `data-home`.

### News and notice from the watch
Flash one result on a dark green patch at the top. Feed detailed trouble out on folded stock over the scope.
Keep the scope lit. Escape clears the slip and refocuses the key that issued it.

### Solid sweep
Build the returns at measured depths. Drag the sweep or turn by keyboard to bring one plane into range.
With reduced motion redraw only at the requested bearing. Keep a text reading even at zero signal.
At phone width shorten the sweep before the call signs. Let the log scroll vertically past the tractor holes.

## Structure
- `index.html` | Locate a source | Watch time, active returns, log | Power up | Home
- `#return` | Examine one reading | Call sign, waveform, interpretation | Lock a trace | All depths
- `#record` | Consult a watch | Times, observations, writing well | Open the feed | All depths

## Voice
Good: “No return at 90 Hz. The next signal is at 112 Hz.”
Bad: “Signal acquisition unsuccessful.”

## Proof
- Do show a value with its unit. Don’t let a glow stand for a measurement.
- Do stop a sweep with motion reduced. Don’t freeze the controls with it.
- Do read the weakest return on a phone. Don’t dim its name with the trace.

## Checklist
Mute playback, locate a source by key and read its entire transcript without losing the call sign.
Test Back from the last entry. Turn down the bloom wherever letters touch.
