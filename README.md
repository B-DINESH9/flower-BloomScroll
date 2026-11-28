# Flower BloomScroll

An interactive scroll-driven blooming flower experience built by **Dinesh** with React, TypeScript, Tailwind CSS, and HTML5 Canvas.

Live demo: [b-dinesh9.github.io/flower-BloomScroll](https://b-dinesh9.github.io/flower-BloomScroll/)

## Highlights

- **Scroll-Scrubbed Flower Animation**: Scrolling down smoothly drives the flower from closed bud to full bloom and back up again in reverse.
- **Fast Progressive Sprite Loading**: Uses compact, interleaved WebP sprite sheets (`public/sprites/`) so the first interactive pass loads almost immediately and full 120-frame detail streams in the background with zero video-seeking lag.
- **Floating Particles & Falling Petals**: Dual fixed HTML5 Canvas layers (`Particles` and `FallingPetals`) render drifting ambient particles and gently swaying petals.
- **Responsive Dark Interface**: Fixed glass-free minimal header, scroll-revealed hero typography, and direct contact links.

## Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS 3
- Lucide React

## Requirements

- **Node.js**: `v20+` (CI builds on Node 20)
- **Package Manager**: `npm` (dependencies are declared in [`package.json`](./package.json) and locked in [`package-lock.json`](./package-lock.json))
- **Browser**: Any modern browser with HTML5 Canvas 2D, `createImageBitmap`, and WebP support

For full runtime prerequisites, dependency versions, functional specifications, and deployment requirements, see [REQUIREMENTS.md](./REQUIREMENTS.md).

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Contact

- **Author**: Dinesh
- **Email**: [bdineshsai91826@gmail.com](mailto:bdineshsai91826@gmail.com)
- **GitHub**: [github.com/B-DINESH9/flower-BloomScroll](https://github.com/B-DINESH9/flower-BloomScroll)
