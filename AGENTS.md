# AGENTS.md — Aura Tab Pro 2.0

Fictional 11-inch Tandem OLED tablet website (Vite + React + TypeScript + Tailwind CSS planned; see parent `Vibecode/AGENTS.md` for workspace conventions). Not yet a runnable project: no `package.json`, no build/test scripts. Status as of 2026-12-19: scaffold only.

## Verified facts

- Repo: `/var/home/ein_kaktus_/Documents/Vibecode/Aura Tab Pro 2.0` (own git repo, remote `einkaktus64/Aura-Tab-Pro-2.0`). Parent workspace `Vibecode` is the container repo; do not commit on its `main`.
- `README.md`: one-line placeholder. `src/`, `.github/workflows/` are empty scaffolds; `public/models/aura-tab-pro.glb` exists (~25 KB, 11 parts + helpers — stale, re-export before use).
- 3D source: `scripts/aura-tab-pro.sculta` (Z-up, units in mm; XY plane: W=250, H=185, T=5.1, R=13).
  - Parts: chassis, display_glass, camera_island, lens_1/2/3, flash, button_top, button_top_2, stylus, keyboard (11 named).
  - Helper meshes use `usb_c_port`, `speaker_l`, `speaker_r` (unprefixed, `del()`-ed) — do NOT name helpers with a `_` prefix, `del()` cannot see them.
  - `scene:true` export exports all parts; `scene:false` just evals.
  - Corner arcs passed as explicit `path_pts` (4 points per corner); `extrude2d` for chassis.
  - Mats via pipe syntax `part | mat(name, color=(r,g,b), metallic=..., roughness=...)`.
- Model pipeline (mandatory): `scripts/aura-tab-pro.sculta` → `eval` (scene:false) → `inspect` (`deform | curves | uv | normals | remesh | scene`) → `tx` → `export` (scene:true) → `public/models/aura-tab-pro.glb`.
  - Verify GLB: 11 parts, no helpers (no `usb_c_port`/`speaker_l`/`speaker_r`).
- Finish switching (Space Black / Silver / Starlight) must change the actual 3D model; exploded view uses actual GLB parts (not stand-in geometry).
- GitHub Pages deployment expected (`.github/workflows/deploy.yml`, Bun + official Pages Actions); base path from `vite.config.ts`. Not yet configured — `.github/workflows/` is empty.

## Commands

None are runnable yet. Expected workflow (once `package.json` exists):
- `npm ci` / `bun install`, `npm run dev`, `npm run build`, `npm run lint`
- 3D: `tools.sculta.eval` → `tools.sculta.inspect` → `tools.sculta.export` → GLB at `public/models/aura-tab-pro.glb`

## Conventions / gotchas

- Sculta syntax: Z-up, `box`/`cyl`/`extrude2d`/`bevel`/`cut`/`add`/`mat`/`move`/`at`; display face is +Z.
- Camera/lens/flash/keyboard/buttons sit below chassis (Z<0, camera island center Z=-3.6, lenses Z=-5.7, flash Z=-5.1, keyboard center Z=-10.0); buttons sit outside chassis (Y=hh+2, not on face).
- No backend, no API keys, no secrets in the repo. Do not commit `main` for the parent workspace.
