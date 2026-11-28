# Project Requirements

Documentation of system prerequisites, package dependencies, browser capabilities, and functional specifications for **Flower BloomScroll**.

## 1. System & Environment Prerequisites

| Requirement | Version / Details | Notes |
| --- | --- | --- |
| **Node.js** | `v20+` (CI uses Node 20; tested locally on `v24.18.0`) | Required to install packages, run Vite dev server, and build |
| **npm** | Included with Node.js | Uses `package-lock.json` (`npm ci` in GitHub Actions) |
| **Git** | Standard CLI | Required for version control and GitHub deployment |

> **Note:** Because this is a React + TypeScript + Vite web application, Node dependencies are managed in [`package.json`](./package.json) and locked in [`package-lock.json`](./package-lock.json) rather than a Python `requirements.txt`.

## 2. Package Dependencies

### Runtime Packages
- `react` (`^19.2.6`)
- `react-dom` (`^19.2.6`)

### UI, Styling & Build Tooling
- `lucide-react` (`^1.21.0`) — UI icons (`ChevronDown`, `Mail`)
- `tailwindcss` (`^3.4.19`), `postcss` (`^8.5.15`), `autoprefixer` (`^10.5.0`) — utility styling
- `vite` (`^8.0.12`), `@vitejs/plugin-react` (`^6.0.1`) — bundler and JSX compilation during dev/build
- `typescript` (`~6.0.2`), `@types/node`, `@types/react`, `@types/react-dom` — static type checking
- `eslint` (`^10.3.0`), `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` — linting

## 3. Browser Support

Modern evergreen desktop and mobile browsers supporting:
- HTML5 `<canvas>` 2D context
- `fetch`, `Blob`, and `createImageBitmap`
- WebP image decoding (`public/sprites/sheet_0.webp` – `sheet_5.webp`)
- `requestAnimationFrame` and passive scroll listeners
- CSS `fixed` positioning and custom fonts (Google Fonts `Inter`)

## 4. Functional & Visual Requirements

1. **Scroll-Driven Flower Bloom**:
   - The flower remains centered (`position: fixed`) at `0%`–`100%` scroll over a `500vh` scroll track (`SCROLL_HEIGHT_VH = 500`).
   - Scroll progress maps directly to 120 frames (`0..119`) across 6 interleaved `4x5` WebP sprite sheets (`960x540` per frame).
   - No CSS keyframe or auto-playing animations drive the flower itself; scroll position controls forward and reverse progression.
2. **Fast Progressive Loading**:
   - `sheet_0.webp` is preloaded via `<link rel="preload" as="image">` in [`index.html`](./index.html) and fetched first to unlock scrolling immediately.
   - `sheet_1.webp` through `sheet_5.webp` load in parallel in the background and seamlessly refine intermediate frames.
3. **Ambient Canvas Layers**:
   - Floating starfield/dust particles (`src/Particles.tsx`) proportional to viewport size.
   - Gently swaying and rotating falling petals (`src/FallingPetals.tsx`).
4. **Navigation & Contact UI**:
   - Fixed header displaying **Dinesh**, GitHub repository link, and contact email link.
   - Scroll-revealed hero message (`20%`–`60%` scroll) and CTA section (`60%+` scroll) with direct contact (`mailto:bdineshsai91826@gmail.com`) and GitHub repository button.
   - Bottom scroll indicator (`ChevronDown`) that fades out once scrolling begins.

## 5. Deployment Requirements

- Configured for GitHub Pages subpath hosting (`base: '/flower-BloomScroll/'` in [`vite.config.ts`](./vite.config.ts)).
- Automated build and deploy pipeline defined in [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) triggered on pushes to `main`.

## Contact

- **Author**: Dinesh
- **Email**: [bdineshsai91826@gmail.com](mailto:bdineshsai91826@gmail.com)
- **Repository**: [github.com/B-DINESH9/flower-BloomScroll](https://github.com/B-DINESH9/flower-BloomScroll)
