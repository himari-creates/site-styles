---
colors:
  stock: "#f6ebd2"
  ink: "#34291f"
  wine: "#812634"
  pencil: "#244f63"
type:
  title: ["EB", 76, 400, 0.98]
  chapter: ["EB", 42, 400, 1.04]
  body: ["EB", 21, 400, 1.4]
  action: ["EB", 21, 600, 1.15]
  marginal: ["Caveat", 27, 400, 1.1]
spacing: [2, 8, 16, 32, 64]
corners: {"leaf":0,"looseSlip":2,"mount":0}
---

# Folio
Leave the paper visible through the ink of an engraving. Let pencilled doubt sit beside the printed account.
Allow 64px for the sewing to swallow, 16px at a mount and 8px between a plate and its caption.
Trim bound leaves square. Let a loose slip soften by 2px at the handled corners.

## Components
### Action on the mount
A tipped-in plate lies flat at rest with a slight shadow at the free edge. Loose slips take short operations.
Hover lifts the edge. Keyboard focus pools blue pencil round the mount. Pressed paper flattens and darkens.
A disabled plate keeps the caption and names the unavailable source on its tissue guard.

### Field on tissue
Write on a translucent interleaf over blank stock. Keep the question in roman above the pencil hand.
Focus makes the leaf opaque. Wrap long references and carry the note down the page.
An error raises a small erratum over the margin. Keep the text and restore the insertion point.

### Entry and menu by engraving
Give each entry an engraved fragment, a roman name and an italic location. Larger cuts promise fuller accounts.
Use plate states. Tap or Enter opens the named leaf. Keep the mount during loading.
An empty mount shows its four corner cuts and a sentence explaining the omission.

### Home
One way home is always in reach: an entry in the menu, the site’s name or a button that says where it goes. This layout decides its place and size. Mark it `data-home`.

### News and notice in the margin
Set brief news on a pencilled scrap at the head. A source note opens as a loose leaf over the paper.
Escape replaces the leaf and returns focus to the citation. Keep the page behind it bright.

### Solid binding
Hinge the vellum along the stitching. Drag or touch the free corner to inspect the reverse.
Keyboard opens the chosen plate immediately. Reduced motion omits the curl.
At phone width release the gutter first. Scroll one leaf at a time with captions still beside their subjects.

## Structure
- `index.html` | Browse the volume | Title, named plates, editorial note | Open binding | Home
- `#plate` | Read an account | Subject, engraving, text, sources | Touch its fragment | Contents
- `#tracing` | Examine a detail | Scale, drawing, marginal evidence | Lift the tissue | Contents

## Voice
Good: “The date is missing from this print. See the note on the reverse.”
Bad: “Metadata unavailable.”

## Proof
- Do leave the whole ribbon within reach. Don’t crop its lettering at the head.
- Do keep a caption with its plate on a phone. Don’t send it ahead of the previous account.
- Do offer the tracing by keyboard. Don’t require a corner drag to read a source.

## Checklist
Open a plate at 390px, read the source, dismiss it and return by the ribbon. Repeat at double size.
Give up the gutter shadow if it obscures the first word.
