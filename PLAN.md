# Kilnhouse Rebuild Plan

## 1. Folder Structure
```text
3d-tin/
├── public/
│   ├── _headers                  # Cloudflare static asset cache rules
│   └── models/                   # Optional CC BY / CC0 GLB models (can + ingredients)
├── src/
│   ├── app/
│   │   ├── globals.css           # Tokens (--paper, --ink, --accent, --deep), type & stage rules
│   │   ├── layout.tsx            # Google Fonts (Anybody, Fraunces, Inter Tight, Fredoka, Sedgwick, Big Shoulders, Instrument Serif)
│   │   └── page.tsx              # Single fixed WebGL canvas + colour rooms + scroll stages + HUD
│   ├── components/
│   │   ├── Stage.tsx             # Pinned sticky 100svh back + front panels
│   │   ├── Preloader.tsx         # Cream gate, SVG liquid-slosh can logo, twin clink finale
│   │   ├── Nav.tsx               # Floating frosted pill, sliding active pill, smoked glass, mobile menu
│   │   ├── Toast.tsx             # Ink pill toast under nav
│   │   ├── CartDrawer.tsx        # Slide-over cart view + beer selector + 6-pack bundle pricing
│   │   ├── sections/
│   │   │   ├── HeroSection.tsx   # 100svh 6-beer slider, brushed names, swipes, spatter
│   │   │   ├── DiveSection.tsx   # 300vh Stage (01 Dive in)
│   │   │   ├── ReadSection.tsx   # 320vh Stage (02 Read the can)
│   │   │   ├── FlavourSection.tsx# 240vh Stage (03 Flavour, splats, wind gauge)
│   │   │   ├── ChillSection.tsx  # 230vh Stage (04 Served ice cold, marquee, countdown)
│   │   │   ├── PourSection.tsx   # 320vh Stage (05 The perfect pour, steps, fill/head meter)
│   │   │   ├── RangeSection.tsx  # (06) 6 product cards, 3D flip, DOM-measured can boxes
│   │   │   ├── SixPackSection.tsx# Dark panel, 6 tiles, lazy 2nd 3D carrier canvas
│   │   │   └── FooterSection.tsx # Newsletter, Bengaluru live status, interactive wordmark, Credits
│   │   └── three/
│   │       ├── SceneCanvas.tsx   # Fixed transparent R3F canvas, lighting, Environment, 6 cans
│   │       ├── DiveSheet.tsx     # Two-layer GLSL beer tide + 320/170 DoF bubbles
│   │       ├── IngredientStorm.tsx# Hero garnish characters (eyes/blink/breath) + instanced storm
│   │       └── PourSystem.tsx    # Lathe pint glass, ballistic stream, rising liquid & foam head
│   ├── data/
│   │   └── beers.ts              # 6 beers (exact copy, marks, tasting notes, colours, motifs)
│   ├── lib/
│   │   ├── rig.ts                # VIEW, RIG, DESKTOP/MOBILE/MOBILE_SHORT poses, math helpers
│   │   ├── director.ts           # Lenis + single scrubbed GSAP timeline + velocity skew/stretch
│   │   ├── canGeometry.ts        # 500 ml 3-mesh can (label, shoulder, metal) + brushed roughness
│   │   ├── labelPainter.ts       # 2048x1316 runtime CanvasTexture (front + back panel at seam)
│   │   ├── condensation.ts       # Seeded condensation maps (normal, refraction/coverage, mist)
│   │   ├── ingredients.ts        # Procedural 3D ingredient meshes (and GLB slot hooks)
│   │   └── flyToCart.ts          # Cylindrical foreshortened 2D can token Bezier flight
│   └── store/
│       └── useStore.ts           # Zustand state + --accent/--deep root subscription
├── DECISIONS.md                  # Any visual/technical decisions not specified in the playbook
├── PLAN.md                       # This plan
└── next.config.ts                # output: "export", images: { unoptimized: true }
```

## 2. Assets Needed
- **Can Model**: Procedural 500 ml 3-mesh aluminium can (`label`, `shoulder`, `metal`) matching the proportions of *HexaBerry Soda Cans* (hexabear2020, CC BY 4.0). If you provide a cleaned GLB, place it at `public/models/can.glb`.
- **Ingredient Models**: Procedural 3D ingredient meshes (`hop`, `grapefruit`, `grain`, `lime`, `salt`, `bean`, `nib`, `oat`, `lemon`, `mango`, `kokum`, `berry`, `leaf`) are ready as placeholders. If you add CC0/CC BY GLB scans from Sketchfab/Poly Haven, place them in `public/models/ingredients/<kind>.glb`.
- **Credits**: All models and licences are listed in the collapsible Footer Credits drawer.

## 3. Build & Verification Order (Steps 0–20)
1. **Step 0–2**: Verify `next.config.ts`, Google Fonts, colour tokens, `beers.ts` (exact copy from user prompt), `useStore.ts`, `rig.ts`, `Stage.tsx`, and `director.ts`.
2. **Step 3–4**: Verify `SceneCanvas.tsx`, `canGeometry.ts`, and `labelPainter.ts` (all 6 motifs, Nightjar moon+nightjar silhouette, back panel wrapping across seam).
3. **Step 5–6**: Verify `Preloader.tsx` (build timeline, twin clink, gate clip-path wipe, logo flight to nav), `Nav.tsx` (`KILN` dark accent + `HOUSE` light accent, active pill, smoked glass, mobile menu), and `Toast.tsx`.
4. **Step 7–8**: Verify `HeroSection.tsx` (01–06 screenshots parity, brushed name, 4 brush swipes + droplets, mobile 31% height layout) and `IngredientStorm.tsx` (07 screenshot parity, character face, blinking, 6 flavour breath effects).
5. **Step 9–13**: Verify scroll stages against screenshots 08–12 (`DiveSection` + `DiveSheet`, `ReadSection` + spotlight shader, `FlavourSection` + non-overlapping layout, `ChillSection` + condensation shader + non-overlapping layout, `PourSection` + `PourSystem`).
6. **Step 14–17**: Verify `RangeSection.tsx` (13 screenshot parity, peek characters, shock rings + 3D flip), `SixPackSection.tsx` (14 screenshot parity, drag & tap, 12% off ending in 9), `flyToCart.ts`, `CartDrawer.tsx`, and `FooterSection.tsx` (15 screenshot parity, `Asia/Kolkata` live status).
7. **Step 18–20**: Performance pass, mobile pass (`390×844`, `360×740`, short 16:9), reduced-motion check, `npm run build` static export verification, and checklist sign-off.

After each step, we will run `npm run build`, inspect `1440×900` and `390×844` in Playwright, compare with the matching reference screenshot, and wait for your `"next"`.
