# Direction C: the glass case

The page is the shop's lit counter case at night: one warm tube along the top, real product standing on glass, everything else quiet.
A week is a hand of seven cards, and tonight's card is a foil you tilt to catch the light.

## Colour
| Role | Dark (default) | Light (same case by day) |
|---|---|---|
| Page | #0b0a09 | #e9eeec |
| Back wall, glass near you | #100e0c, #4d3d2c | #dfe6e3, #f3f7f5 |
| Text, quiet text | #f5ede0, #b9ad9c | #14191a, #475253 |
| Action (from the logo's paint) | #84c9f0, text #0b0a09 | #0b5f94, text white |
| Card stock, its ink | #f4ead8, #17130f | #fffdf8, #17130f |
| Glass edge | #d9f3e6 / #5c8f7d / #1a332b | #ffffff / #8fc4b0 / #3f7a67 |
| Tonight, face-down card | #84c9f0, #1d4a63 | same |

Purple is only in the logo. The foil's spectrum has violet cut out.

## Type
Commissioner variable (OFL, one 95 KB file). Headings: weight 800, FLAR 100, VOLM 100, tracking -.025em; the flared stems echo the
hand-cut logo. Text: same file, FLAR 0. H1 46 to 112px, H2 37 to 80, dates to 208, "Cash or credit" 16.5vw, body 18, credits 13.

## Grid
Side margin 20 to 80px. Scenes run edge to edge; products are placed in vw and leave the screen on one side. Each shelf is lamp line,
wall, glass (22 to 34% high), a 13px cut edge, then a rail with paper tags. Breaks at 68.75em (week becomes a list) and 43.75em.

## Signature: tonight's foil
WebGL2, no library, drawn only while it moves. Seven engraved cards, each with grooves at its own angle; colour comes from the angle
between lamp, card and eye, so the light walks through the week. Tonight's card is pulled up (`TODAY` in app.js). Pointer anywhere
over the case, sideways touch drag, arrow keys (Escape resets), scrolling, and phone tilt where no prompt is needed. No scripts or no
WebGL: `foil.webp`, a still of the same shader (the only picture made here). Reduced motion: no arrival turn, no scroll or tilt response.
Shadows and reflections of boxes follow each face's real base line (measured), so a new product needs two or three numbers.

## Other pages
- **Events:** the week as the same cards, one shelf per week; filter by game; special events as store flyers taped beside it.
- **Shop:** one shelf per game, two or three boxes each, never a grid of tiles. Paper tag = name, date, "Hold one for me".
- **Product:** one box alone on the glass, over half the screen; what is in the box on a paper card beside it.
- **Singles:** search on the lamp line, results as a plain list; an empty shelf leads to the want list.
- **Sell:** "Cash or credit" shelf, then the list builder on card stock. **Visit:** the door, with hours and flyers.
- **Admin:** no scenes. Page colour, card-stock panels, same type and blue; the week editor uses the seven cards.

## Still weak
- Day, times and "open now" are fixed text for Sat Dec 26, 3:30 pm; the real build must fill them from the data.
- Nav and "Hold one" links go to sections on this page, since other pages do not exist yet.
- The owner asked for rotating releases. Here they all stand in view; the right-hand box could swap, with a Pause.
- Product art is upscaled: small print on the boxes is mush close up. Proper publisher files would fix it.
- Riftbound and Hololive have no box shots, so they are flat pictures and leave the glass.
- Phone tilt is untested on a real phone.
