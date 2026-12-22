# Direction B: the flyer wall

**Idea.** The page is a wall of two-colour posters: one flat ink, black type on top, and the time of tonight's game big enough to read
from across York Road. The first poster is a tear-off flyer with seven tabs, one per day, so the week is the hand of seven and you can mulligan it.

## Colour (flat only: no gradient, glow, tint or shadow)
| Ink | Hex | Owns | Where it comes from |
|---|---|---|---|
| Yellow | #ffd21f | Saturday, One Piece, "today" in the hours | strongest with black at a distance |
| Red | #f0321e | Sunday, Delta Reign | the store's own red Sunday flyer |
| Sky | #6cc1ee | Wednesday, Star Trek | letter fill of the logo |
| Green | #1fa35b | Thursday, Championships | the store's own green championship flyer |
| Orange | #ff7f2a | Friday, Sell | rim of the logo |
| Unprinted | #d9d9d6 | closed days | bare paper |

Dark: ground #000, text #fff, quiet #a3a3a3, rules #444. Light: ground #fff, text #000, quiet #5c5c5c, rules #bbb. Inks do not change.
Visit is always the inverse sheet. Text on ink is always black (lowest is black on red, about 5.2:1). Purple is only in the logo.

## Type
Anybody (OFL), one file with a width axis from 50 to 150. *Poster cut*: 900 weight, narrow, 60px and up. *Small cut*: 850 weight, width 78, 20 to
56px. Archivo (OFL) for reading: 17 to 22px, fine print 14 to 15px. **Lock-up rule:** a line keeps its height and is let out or squeezed on the
width axis until it fills the measure, as with wood type. The poster does it live (`fit()` in app.js); fixed headings have the value in CSS.

## Grid
12 columns, margin 16px on phones and 2.78vw from 900px, blocks butt together with no radius. All slants lean the same way, about 15 degrees, from the
slanted "Register now" bar on the store's flyer: poster edge, buttons, picture seam, date plates.

## Signature: tear a tab, keep or mulligan
- Tap a tab: it rips off and drops, the next ink is pulled across like a squeegee, the poster resets. The gap shows which night you hold.
- **Mulligan** shuffles all seven tabs and draws another open night (no repeat until all five are seen). **Keep** saves that night as a calendar file.
- Keyboard: arrows, Home, End on the tabs. Drawn night is announced. Reduced motion: instant swap. No scripts: tonight's poster stays and tabs jump to the day below.
- The product beside it turns every 7 s with Pause, holds on hover, focus and when scrolled away, and does not turn by itself under reduced motion.

## How the rest follows
- **Events:** the week list full length, game filter as slanted bars, each night its own poster page with "Hold a seat".
- **Shop:** one full-bleed ink per release, box breaking the edge. **Singles:** plain black table, price in the small cut, ink only on the match.
- **Product:** box at 60vw on its ink, name locked to the measure, contents as a bill (9 PACKS / 65 SLEEVES), one button.
- **Sell:** Cash / Credit split stays on top, the list builder runs below on black. **Visit:** the inverse sheet, larger, plus parking and first-timer lines.
- **Admin:** black, Archivo, small cut for titles; ink only says which day a row belongs to. No poster type.

## Still weak
- It is loud from top to bottom; Events and Shop need longer quiet stretches than Home has.
- The publisher box shots are upscaled: small print on Delta Reign and ST-37 is mushy at desktop size. Better source files would fix it.
- Between 900 and 1200px the poster buttons stack and the flyer runs past the first screen; so does Wednesday, the busiest night, on short laptops.
- "Hold one for me", "List your cards first" and Privacy point at pages that do not exist yet. Dates, "Thirteen" and tab labels are typed in; the build must generate them.
- To confirm with the store: championship dates and fees, New Year's hours, and Sunday 2PM (their flyer says cEDH, the Wizards page says Commander).
