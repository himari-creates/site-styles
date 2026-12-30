---
colors:
  ink: "#162e40"
  sky: "#078daa"
  stock: "#fff1ce"
  gold: "#ffbf25"
type:
  title: ["slab", 96, 400, 0.94]
  bill: ["anton", 46, 400, 1]
  signature: ["script", 34, 400, 1.05]
  body: ["barlow", 21, 400, 1.32]
  action: ["heavy", 20, 400, 1.1]
spacing: [3, 10, 18, 32, 60]
corners: {"bill":0,"ticketBite":10,"photo":0}
---

# Airshow
A bill comes off the press in four colours. Only the cut photographs can leave their registration.
Trim the bill square. Nick 10px out of a ticket where a thumb finds it. Leave 60px of sky around a moving cut.
A second pass may miss by 3px on a broad slab. Keep small type in a single impression.

## Components
### Action
A gold burst makes the big invitation. A narrow job goes on a torn slip of dark stock.
At rest show the ink grain. Hover exposes cleaner stock. Keyboard focus reverses the print. Pressed, the inks deepen.
Overprint a disabled offer with its closing date, keeping both date and destination legible.

### Field
Reserve a cream patch on the booking slip. Give the answer 18px of clear paper beside the question.
Focus brings up the full gold tint. Let long names wrap before the price, even if the ticket doubles in depth.
A quantity error gets a new impression in the same space with the allowed range.

### Entry and menu
Give the crowd favourite the roughest, loudest cut. Let the other entries claim distinct patches of ground.
Hover raises a loose edge. Focus catches its whole outline. Pressed, it settles. Tap or Enter opens the print.
Keep the printed name during loading. In an empty field announce the next date on a spare bill.

### Home
One way home is always in reach: an entry in the menu, the site’s name or a button that says where it goes. This layout decides its place and size. Mark it `data-home`.

### News and notice
Stamp a short confirmation into the space that held the offer. Raise a larger change of plan on a loose handbill.
Keep the sky bright. “Understood” or Escape returns focus to the booking slip.

### Solid
Pin a moving cut at its actual pivot. The joint disappears under the next piece of the photograph.
Drag by mouse or touch, or step the pose by keyboard. With reduced motion hold each pose until the next request.

## Structure
- `index.html` | Announce the occasion | Main impression, moving cuts, admission offers | Unroll the bill | Home
- `#performance` | Follow an act | Name, moving cut, performer’s account | Press a burst | The menu
- `#venue` | Plan a visit | Site, date, access, booking slip | Lift a field ticket | The menu

## Voice
Good: “The grass is full on Saturday. There’s room at the orchard on Sunday.”
Bad: “Alternative inventory available.”

## Proof
- Do print the venue twice as boldly as the date. Don’t distress the digits.
- Do recompose the flight on a narrow bill. Don’t fly across the booking slip.
- Do show a held place in words. Don’t make a colour change the only receipt.

## Checklist
At phone width read the longest village name, operate a cut by key and reserve the last place.
Reopen the venue, release the place and check that the confirmation fits the original space.
