# Nathan Hor — Creative Technologist

A personal portfolio housed in a late-1980s IBM-inspired equipment rack. The charcoal chassis carries a phosphor operator display, an illustrated project selector, a paper field archive, and a photographic light table.

## Interface

- Tactile section keys with original engraved glyphs and extending index tabs
- Interlocking steel doors cover each section change, with an amber lock lamp and instant switching under reduced motion
- Video terminal with adjustable gain, raster and polarity controls, and a playable Snake diagnostic
- Eight project tiles sit on a globe of orbiting particles. Selecting a project draws the particles around its preview. Projects can show a live website, a video, or a locally bundled repository README with an annotated file list.
- Field Notes with photo-backed documents and a locally saved collection
- Photography arranged as clipped physical stacks with swipe and button controls
- The fan rocker controls simulated cabinet cooling. A thermal trip holds the diagnostic until the cabinet cools.
- The Lights rocker switches the entire rack between light and dark modes.
- Reduced-motion, forced-colors, keyboard, and screen-reader support

## Architecture

The site deliberately uses a hybrid rendering approach:

- HTML and CSS 3D transforms for readable, responsive interface panels
- Canvas 2D for the radar, pixel portrait, and Snake game
- Native Web Animations for coordinated section travel and project feedback
- Tailwind CSS for utilities and the compiled production stylesheet

This keeps interaction smooth on laptops and phones without making the full site dependent on a WebGL scene.

## Development

```bash
npm install
npm run dev
```

Open http://127.0.0.1:5186/ for this portfolio. The dev server uses a fixed port
and stops with an error if it is occupied instead of silently changing URLs.

To check the production build:

```bash
npm run build
npm test
```

Open `index.html` through a local static server after building.

## Live site

[nathanhor.com](https://nathanhor.com/)

## License

MIT License, copyright 2026 Nathan Hor.
