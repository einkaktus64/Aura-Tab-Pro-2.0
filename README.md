# Aura Tab Pro 2.0

A fictional 11-inch Tandem OLED flagship tablet — cinematic product website built with a real 3D model, generated with [Sculta](https://github.com/) and rendered in the browser.

## Stack

- **Bun** + **Vite** + **React 19** + **TypeScript** (strict)
- **Tailwind CSS 4** (`@tailwindcss/vite`)
- **Three.js** + **React Three Fiber** + **Drei** for the 3D showcase
- **Framer Motion** for scroll choreography and reveals
- Static build only — no backend, no API keys

## Features

- Real GLB model (`public/models/aura-tab-pro.glb`, 11 parts) generated from `scripts/aura-tab-pro.sculta`
- Scroll-driven hero → design → exploded-view choreography on a sticky full-bleed canvas
- Finish switching (Space Black / Silver / Starlight) that swaps actual 3D materials at runtime
- Exploded view built from the real GLB parts (radial per-part offsets)
- Interactive rotation (OrbitControls), auto-rotate in the hero stage
- `prefers-reduced-motion` respected everywhere (no auto-rotate, no smooth scroll, instant snaps)
- Responsive nav with mobile menu; deep-black, Apple-style design language

## Commands

```bash
bun install     # install dependencies
bun run dev     # dev server (http://localhost:5173/Aura-Tab-Pro-2.0/)
bun run build   # typecheck + production build into dist/
bun run preview # serve the production build
bun run lint    # typecheck only
```

## 3D model pipeline

```
scripts/aura-tab-pro.sculta
  → sculta eval (scene:false)   # syntax + part validation
  → sculta inspect (scene)      # bbox / collision checks
  → sculta export (scene:true)  # GLB with baked materials
  → public/models/aura-tab-pro.glb
```

Verify after every export: the GLB must contain exactly 11 named parts
(`chassis`, `display_glass`, `camera_island`, `lens_1..3`, `flash`,
`button_top`, `button_top_2`, `keyboard`, `stylus`) and no helper meshes.

## Deployment

GitHub Actions (`.github/workflows/deploy.yml`) builds with Bun and deploys to
GitHub Pages on every push to `main`. Vite's `base` is `/Aura-Tab-Pro-2.0/`.
