# colintoft.com: The Evening

Colin Toft's personal site: one page, read as a single evening backwards. Late
night (now) is at the top; scrolling down goes back through the years to the
dusk glow at the bottom, 2021 · Waterloo.

- **Content** lives in one place: `src/content/catalogue.ts`. Rows on the Threads,
  stars in the sky and their cards all render from it. Unwritten text is marked
  `[TODO Colin: …]` and shows up highlighted on the page.
- **Eyepieces** (`5s · 30s · 5m`) set how much detail the whole page shows, kept
  in the URL as `?look=`. Logic in `src/lib/look.ts`.
- **Threads** (Lately / Before this): `src/lib/threads.ts` lays out lanes by year.
- **Sky** (Things I've made): lines join projects that share an idea; a test
  keeps both the desktop and phone layouts free of crossing lines.

```sh
npm run dev     # local dev server
npm test        # vitest: catalogue integrity, planarity, threads, eyepieces
npm run lint
npm run build   # static export to ./out (deployed to GitHub Pages)
```
