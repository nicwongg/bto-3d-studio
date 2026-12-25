# Rail Green · 4-Room BTO — Interactive 3D Renovation Studio

An interactive **Three.js (WebGL2)** architectural renovation planner for a Singapore 4-Room HDB BTO layout (`12.90m × 8.95m`, 95 sqm, No OCS).

## Features
- **Real-Time WebGL2 PBR & HDRI Lighting**: PMREM architectural environment reflections, procedural normal/roughness maps (honey oak, fluted slats, quartz, marble, microcement, bouclé, tiles), physically based glass, soft PCF shadows, and dynamic ENE Morning → Cozy Evening lighting.
- **First-Person Walk Mode**: Explore the flat at human eye level (`WASD` / Arrow keys, drag-to-look, click floor to glide-walk, and mobile touch controls) alongside 8 instant orbit presets.
- **Interactive Layout & Carpentry Controls**:
  - 4 Layout Presets + Solid / Half-Wall / Open WFH Study wall + Guest Room / Walk-In Wardrobe toggle
  - 4 Kitchen Layouts (`L + Peninsula`, walkable `Parallel Galley`, `Open L-Shape`, `Glass Enclosed`) with freestanding French-door fridge & 2-tier above-sink dish drying rack
  - 3 Coffee / Matcha Brew Bar, Water Purifier & Robo-Vac Dock placements
  - 6 Popular Singapore Interior Themes (Japandi Color Pop, Muji / Scandi, Modern Luxury, Wabi-Sabi, Mid-Century Modern, Urban Industrial)
  - System-4 vs. System-5 (Dual Living/Dining) Aircon toggle
  - Gently spinning low-profile solid-oak DC Ceiling Fans (w/ built-in LED) & 4 Fan-Safe Ceiling Lighting options
- **Interactive 3D Flat (3 Tiers)**:
  - **Tier 1 (Doors & Appliances)**: Click any room door, concealed bomb shelter door, sliding glass kitchen door, wardrobe doors, French-door fridge (with chilled interior auto-light), stacked washer/dryer porthole doors, toilet lids, or use the **Doors** quick toggle.
  - **Tier 2 (Seated Sightline Mode)**: Click the L-sofa, chaise, dining chairs, WFH chairs, beds, shoe bench, window bench, or toilets (auto-lifting lid) to sit at realistic eye level and inspect TV sightlines, desk ergonomics, and knee legroom (`Esc` / `Space` to stand up).
  - **Tier 3 (Live Appliances & Lighting)**: Launch the autonomous LiDAR Robo-Vac test run, cycle individual ceiling fan speeds (`Off → Gentle → Medium → Turbo`), preview motorized AC louvers & cool-airflow ribbons, toggle the 65" OLED TV ambient artwork, and switch bedside lamps, wall sconces, dining pendant, and mirror LEDs independently.
- **Live SGD Renovation Budget Estimator & `.OBJ` Exporter**

## Local Development
```bash
npm install
npm run dev
```

## Automated Tests
```bash
npm test          # Vitest: budget calculator, spatial/ergonomic sanity & interaction integration tests
npm run test:e2e  # Playwright headless Chromium WebGL2 end-to-end tests
```

## Production Build & GitHub Pages
```bash
npm run build
```
Pushing to `main` automatically runs `npm test`, builds the app, and deploys to GitHub Pages via `.github/workflows/deploy.yml`.
