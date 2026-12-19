# Aura Tab Pro 2.0

A fictional 11-inch Tandem OLED flagship tablet — cinematic product website built with a real 3D model, generated with Sculta and rendered in the browser.

## Stack

- **Bun** + **Vite** + **React 19** + **TypeScript** (strict)
- **Tailwind CSS 4** (`@tailwindcss/vite`)
- **Three.js** + **React Three Fiber** + **Drei** for the 3D showcase
- **Framer Motion** for scroll choreography and reveals
- Static build only — no backend, no API keys

## Features

- Real GLB model (`public/models/aura-tab-pro.glb`, 25 named nodes / 19 unique meshes / 16 materials) generated from `scripts/aura-tab-pro.sculta`
- Scroll-driven hero → design → exploded-view choreography on a sticky full-bleed canvas
- Finish switching (Space Black / Silver / Starlight) that swaps actual 3D materials at runtime
- Exploded view built from the real GLB parts (radial per-part offsets)
- Custom SVG logo (slab silhouette + gradient aura blade + red Magic Key) in the nav, hero, and finale
- Interactive rotation (OrbitControls on fine pointers; manual turntable orbit fallback on touch devices, so page swipes still scroll)
- Auto-rotate in the hero stage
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

Verify after every export: the GLB must contain exactly 25 named nodes
(`chassis`, `display_glass`, `rear_glass_strip`, `internals_plate`, `lens_1`,
`lens_2`, `flash`, `lens_ring_1`, `lens_ring_2`, `rgb_fan_ring`, `fan_hub`,
`fan_blades`, `shield_can_soc`, `soc_die`, `battery_cell`, `ribbon_fpcs`,
`connector_hdr`, `side_btn_power`, `side_btn_vol_up`, `side_btn_vol_dn`,
`usb_tongue`, `speaker_grille_l`, `speaker_grille_r`, `magic_key`, `stylus`)
and no helper cutters (`rear_pocket`, `usb_c_port`, `speaker_l/r`,
`antenna_l/r`, `glass_cut_*`, `plate_cut_*`, `btn_recess_*`).

## Deployment

GitHub Actions (`.github/workflows/deploy.yml`) builds with Bun and deploys to
GitHub Pages on every push to `main`. Vite's `base` is `/Aura-Tab-Pro-2.0/`.
