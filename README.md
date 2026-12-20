# Colin's Personal Portfolio Site

colintoft.com: a Next.js static export (GitHub Pages). This branch is **The Toybox** redesign:
the two-list layout and project constellation, where everything can be poked.

- `src/content/catalogue.ts`: all site content, written once (rows, stars, cards, both constellation layouts).
- `src/content/sideTask.ts`: script for the Side task game (draft copy, awaiting approval).
- `src/content/bugs.ts`: the validator hunt's 16 + 1 planted bugs (only active during a hunt).
- `src/lib/`: pure logic (planarity and Untangle, Side task scoring, cube notation, odometer), unit-tested.

```sh
npm run dev     # local preview
npm test        # vitest: catalogue integrity, no crossing edges, game logic
npm run lint
npm run build   # static export to ./out
```
