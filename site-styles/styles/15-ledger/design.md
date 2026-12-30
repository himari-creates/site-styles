---
colors:
  ink: "#233838"
  cloth: "#214635"
  balance: "#215642"
  stock: "#fff5d8"
type:
  title: ["Pen", 82, 400, 1]
  heading: ["Book", 34, 400, 1.1]
  body: ["Book", 21, 400, 1.4]
  figure: ["Hand", 24, 600, 1.16]
  action: ["Book", 20, 600, 1.2]
spacing: [6, 12, 18, 30, 48]
corners: {"leaf":0,"cloth":3,"eyelet":8}
---

# Ledger
The binding holds time still. A change of ink, a pressed specimen or a fresh hand dates the open leaf.
Square sheet edges stack cleanly. Turn the cloth over 3px at the corners. Keep writing 30px from the sewn fold.

## Components
### Action
Use a stiff dyed thumb tab for a choice and a loose receipt for a second reading.
At rest show a little linen behind each tab. Hover exposes more cloth. Keyboard focus stains the tab ochre.
Pressed, it beds into the leaf. A disabled tab shows the unavailable date in plain book type.

### Field
Reserve a clean cream patch with 18px of breathing space for a new observation.
Focus clears the wash under the hand. Wrap long names before the figures and keep units with values.
A copied figure in error stays legible while a loose note asks for the correction.

### Entry and menu
Bind related records by date. Let a specimen and its inked name open one inspection by touch, click or Enter.
Lift the specimen on hover, warm its cut edge on focus and press it flat on contact.
Loading retains the dated leaf. An empty season gets a dated note explaining the gap.

### Home
One way home is always in reach: an entry in the menu, the site’s name or a button that says where it goes. This layout decides its place and size. Mark it `data-home`.

### News and notice
Write a short result into the reserved balance space. Pin a longer discrepancy over the figures.
Escape or “Check entry” removes the note and puts focus back on the amount.

### Solid
Hinge the lid to a real edge. Contents rise in their own slots and cast a longer shadow as they clear the lip.
Pull by mouse or touch, or press a named handle by keyboard. Reduced motion shows the exposed face at once.

## Structure
- `index.html` | Compare a season | Date, named specimens, readings, balance | Open the binding | Home
- `#inspection` | Examine a record | Name, specimen, observations, change over time | Lift a specimen | All hives
- `#balance` | Reconcile totals | Period, quantities, receipt | Unfold the balance | All hives

## Voice
Good: “I weighed it twice. Both times the needle stopped at twelve.”
Bad: “Measurement verification successful.”

## Proof
- Do align quantities by unit. Don’t let a long name displace the last digit.
- Do let a wide table scroll inside the leaf. Don’t shrink the whole binding on phones.
- Do give each plotted sample its date and value by keyboard. Don’t require a steady hand.

## Checklist
Turn to a blank season, read a three-digit balance at double size and pull the last specimen.
Visit the account by address and check that Home returns to the expected season.
