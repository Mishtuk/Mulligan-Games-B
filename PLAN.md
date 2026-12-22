# Rebuild plan (2026-12-21)

Owner, 2026-12-21: the first build's look is not it. Start over if that is better, make it complete, and loop until it is the
best it can be. The first build is kept at git tag `v1-first-build`; nothing of its look carries over.

## Goal
Local players can see what is on this week, find a product or card, sell their cards and know when to come in, on a
site that could only belong to Mulligan Games. Managers can change events, stock and sales themselves.

## What was wrong with the first build (do not repeat)
- Purple outline + offset shadow on every box: reads as AI-made, and every section has the same weight.
- Pictures are small. Products, the thing people come for, sit in thumbnail boxes on empty dark space.
- Boxes inside boxes, one layout repeated down the page. No moment worth remembering.
- Drawn stand-ins (trophy, grid, card backs, "photo coming" boxes) where content should be.

## What carries over
Tested logic and facts only: `src/lib`, `src/data`, `src/worker.js`, `schema.sql`, form checks, hours maths, publisher images in
`public/media`, the logo, `docs/research`, `docs/admin/architecture.md` (D13).

## Site outline
| Page | Job | Must hold |
|---|---|---|
| Home | "What is on tonight, what is new, come in" | Open/closed now, tonight and the week, new and coming releases shown large, sell your cards, address and hours |
| Events | Pick a night | Week by day, filter by game, special events, hold a seat, add to calendar, first-timer line |
| Shop | See what is in and coming | Releases large with real box shots, by game, hold one for me, want list for singles |
| Shop / product | Decide on one product | Large image, what is in the box, release date, hold it, event tie-in, other releases |
| Shop / singles | Find a card | Search over the store's own list (staff-entered), empty state leads to the want list |
| Sell | Turn cards into cash or credit | How it works, buylist builder, condition guide |
| Visit | Get there | Hours with today marked, directions, new here / parents, contact form |
| Privacy, 404 | | Short, on brand |
| Admin | Run it without a developer | Sign in, Today, Events, Shop items, Sales, Inbox, Log; demo mode on the preview |

## Team
All on Opus 5.6 except the fact researcher (Sonnet). Role files in `.claude/agents/`.
- **Boss** writes numbered orders in `docs/orders/`, checks every result against its order, rejects drift, has the final say.
- **Designer** and **coder** work only from an order. Each order repeats the goal and what is out of scope.
- **Advisors** (design, technical) sit between boss, designer and coder: check orders before they go out, settle
  disagreements, never build.
- **Jury** (5 separate viewpoints) scores what it sees, without knowing who made it or each other's scores.
- **Judge** weighs the jury, names the winner or the pass/fail, and lists binding fixes.

## Stages
1. **Directions.** Three designers each build a real, working Home in a different visual world. Jury scores, judge picks one
   and names what to take from the others.
2. **Design system.** DESIGN.md from the winner: tokens, type, grid, components, every page, both themes, admin.
3. **Public site.** Shared shell, then pages in slices, each checked at 390, 768, 1280 and 1600 in both themes.
4. **Admin.** Per `docs/admin/architecture.md`, demo mode for the preview.
5. **Loops.** Jury scores the whole site, judge lists fixes, team fixes, repeat. Technical gate runs every loop.
6. **Hand-over.** README, owner launch list, preview. Merging to main and republishing the public preview wait for the owner.

## Score (each juror, 0 to 5)
1 Identity: could only be this shop. 2 Composition and hierarchy. 3 Type. 4 Colour (both themes). 5 Imagery.
6 Phone use: tonight, a product, directions, each in one tap. 7 Craft: states, motion, detail. 8 Words: true, short, local.

**Pass:** average 4.5 or more, no item under 4 from any juror, technical gate clean. Scores are reported as given, pass or not.
Stop after 6 loops or when two loops in a row gain under 0.1, and say which.

## Technical gate
Build and tests pass; no console errors; no sideways scroll 320 to 1920; 4.5:1 text in both themes; keyboard and
200% text; forms send, and say where to go with scripts off (D25); hostile input stays inert; reduced motion stops all auto motion.
