# Naveen B — Portfolio (React + Vite + TypeScript)

A scroll-driven portfolio: my photo rendered as a ~90k-point cloud on a 2D canvas, a hero that
shrinks into a card with floating widgets, then front-facing close-ups beside the project panels.

## Run

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build into dist/
npm run preview   # serve dist/ locally
```

## Where things live

| Path | What it is |
|---|---|
| `src/data/profile.ts` | **All content**: name, links, projects, experience, stack, typing demo. Edit this to update the site. |
| `src/scene/startScene.ts` | The animation engine: scroll timeline, card clip, widget positions, point-cloud renderer. |
| `src/scene/camera.ts` | Camera keyframes along the scroll (where the face sits, zoom). |
| `src/scene/pointCloud.ts` | Builds the point cloud from `public/naveen-gray.jpg`. |
| `src/scene/sceneRefs.ts` | Widget order + layout around the card, and the DOM refs the engine animates. |
| `src/components/` | `Nav`, `Stage`, `HeroCaption`, `widgets/*` (card widgets), `sections/*` (Work, Approach, Contact), `ui/*` (Panel, Chip, Kbd, TextCanvas). |
| `src/hooks/` | `useClock`, `useReveal`, `useKeyboardShortcuts`, `useTypingDemo`. |
| `src/styles/global.css` | All styles. Accent colours are `--lav` (lavender) and `--lime` (filament amber). |
| `public/` | Résumé PDF, the photo used for the point cloud, the profile thumbnail, favicon. |

The engine writes styles to DOM nodes directly every frame (not through React state), so
scrolling stays at 60fps; components only register their nodes via `useSceneRefs()`.

## Changing the photo

Use a portrait on a **black background** (the cloud skips near-black pixels). Save a square
grayscale copy as `public/naveen-gray.jpg`. The depth relief in `pointCloud.ts` is tuned to the
current photo's head/shoulder position, so a different pose may need those numbers nudged.

## Deploy

`npm run build` produces a static `dist/` folder (relative paths, so any host or sub-folder works):
GitHub Pages, Netlify (drag `dist/` onto app.netlify.com/drop) or Vercel.
