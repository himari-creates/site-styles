---
colors:
  ink: "#211f1c"
  pen: "#183e79"
  red: "#ab2920"
  stock: "#fffcf0"
  gloss: "#c22718"
type:
  title: ["Marker", 70, 400, 1]
  subject: ["Hand", 42, 700, 1.02]
  body: ["Barlow", 19, 500, 1.32]
  action: ["Cond", 22, 800, 1.1]
  date: ["Cond", 18, 600, 1.15]
spacing: [5, 9, 18, 28, 44]
corners: {"print":0,"pin":9,"punch":8}
---

# Corkboard
Sort the wall by what holds things up. A pin makes one hard point of contact. Tape presses a whole edge flat.
Keep prints square and leave a 28px margin for the hand. A 9px pin casts a short shadow inside that margin.
Allow 44px of exposed cork where two groups meet so the thread can change course.

## Components
### Action
Leave a ticket end sticking out from the record at rest. Bite an 8px semicircle out of each tear point.
Hover pulls the stock out a little. Keyboard focus catches its cut edge in blue. Pressed, it flattens against the cork.
A disabled stub carries the date it was used, in ink clear of the tear.

### Field
Tape a clean slip over the old writing. Set the question in bold Barlow and the answer on warm cream.
The insert brightens on focus. Wrap long descriptions and scroll inside the answer when the slip fills.
For a missing fact, print the error on a red correction scrap. Keep the writer’s other facts in place.

### Entry and menu
Follow a thread to related prints. A loose note can overlap a blank margin, never a name or another pin.
Lift a print on hover, light the contour on focus and seat it when pressed. Tap or Enter brings the record close.
Keep the caption during loading. On an empty search offer a nearby spelling on the same slip.

### Home
One way home is always in reach: an entry in the menu, the site’s name or a button that says where it goes. This layout decides its place and size. Mark it `data-home`.

### News and notice
A short update borrows the date stamp. A decision needs a whole spare ticket over the record.
Focus the safe choice first. Escape keeps the record and returns focus to the original tear point.

### Solid
Model the board thickness and curled print corners. Turn the pinned object by drag, touch or a keyboard press.
The fixed pin stays put as the free edge rises. Reduced motion presents either face without the lift.

## Structure
- `index.html` | Find a cluster | Subject, search slip, pinned groups, saved stubs | Face the board | Home
- `#record` | Identify an object | Print, handwritten name, details, attached ticket | Lift a print | The menu
- `#claim` | Record a match | Identification question, proof, receipt | Tear the ticket | The menu

## Voice
Good: “What was tucked inside the case? We’ll keep your other answers here.”
Bad: “Provide further identifying information.”

## Proof
- Do shadow the torn silhouette. Don’t throw a rectangular shadow around transparent paper.
- Do move a pin before a two-line name touches it. Don’t crop the surname.
- Do let a keyboard reach every overlapping print. Don’t make following the thread compulsory.

## Checklist
Search with no matches, then open the last print by keyboard. At phone width check both ends of the claim.
Print the receipt and verify that no loose pin covers its reference.
