import * as THREE from 'three';
import { X, Z, gx, gz, PALETTES } from './constants.js';
import { StudioBuilder } from './geometry.js';
import {
  addSculptedSofa,
  addDiningChair,
  addWFHChair,
  addSculptedBed,
  addCeramicLamp,
  addOliveTree,
  addToilet,
  addGooseneckFaucet,
  addAboveSinkDishRack,
  addFreestandingFridge,
  addStackedWasherDryer,
  addClothesDryingRack,
  addWaterPurifier,
  addMatchaSet,
  addPourOverSet,
  addBeanBagRack,
  addRoboVacDock,
  addAirconUnit,
  addOutdoorACUnit,
  addCeilingFan,
  addFlushLamp,
  addLinearBatten,
  addWallCove,
  addDownlight,
  addTrackLight,
  addSheerCurtain,
  addInductionHob,
} from './furniture.js';

// =========================================================================
// BUILD RAIL GREEN 4-ROOM HDB BTO (95 sqm · 12.90m × 8.95m · No OCS)
// =========================================================================

export function buildBTOUnit(textures, state) {
  const pal = PALETTES[state.style] || PALETTES.japandi;
  const bare = Boolean(state.isBare);
  const sb = new StudioBuilder(textures, state, pal);

  const livTex = bare ? 'screed' : pal.floorTex;
  const wetTex = bare ? 'tile' : pal.wetTex;
  const wallCap = state.wallHeightMode === 'full' ? 2.58 : state.wallHeightMode === 'low' ? 0.45 : 1.60;
  const tallH = state.wallHeightMode === 'low' ? 0.45 : (state.wallHeightMode === 'cut' ? 1.58 : 2.32);
  const doorH = state.wallHeightMode === 'low' ? 0.45 : (state.wallHeightMode === 'cut' ? 1.58 : 2.15);
  const fullDoorH = state.wallHeightMode === 'low' ? 0.45 : (state.wallHeightMode === 'cut' ? 1.58 : 2.58);

  // --- 1. STUDIO GROUND BACKDROP & COMMON CORRIDOR ---
  const backdropGeo = new THREE.PlaneGeometry(44, 44);
  backdropGeo.rotateX(-Math.PI / 2);
  const backdropMesh = sb.addMesh(
    backdropGeo,
    sb.getMaterial({ col: 0xebe6de, rough: 0.96, envMapIntensity: 0.35 }),
    { castShadow: false, receiveShadow: true, name: 'studio_ground' },
  );
  backdropMesh.position.set(0, -0.11, 0);

  sb.floor(-1.55, 9.50, 1.575, 12.90, { tex: 'tile', col: 0xdeddd8, y: -0.03, th: 0.07, uvScale: 0.45, walkable: false });

  // --- 2. FLOOR SLABS (ALL WALKABLE IN WALK MODE!) ---
  const fRough = bare ? 0.90 : (pal.floorTex === 'marble' ? 0.20 : 0.44);
  sb.floor(X.COR_W, Z.NORTH, X.EAST, Z.MB_B2, { tex: livTex, rough: fRough });
  sb.floor(X.COR_E, Z.MB_B2, X.EAST, Z.B2_B3, { tex: livTex, rough: fRough });
  sb.floor(X.COR_E, Z.B2_B3, X.EAST, Z.B3_LIV, { tex: livTex, rough: fRough });
  sb.floor(X.COR_W, Z.MB_B2, X.COR_E, Z.B3_LIV, { tex: livTex, rough: fRough });
  sb.floor(X.HS_E, Z.B3_LIV, X.EAST, Z.SOUTH, { tex: livTex, rough: fRough });
  sb.floor(X.KIT_E, Z.BATH2_S, X.COR_W, Z.B3_LIV + 0.20, { tex: livTex, rough: fRough });
  sb.floor(X.FOYER_W, Z.KIT_S, X.HS_E, Z.HS_N, { tex: livTex, rough: fRough });
  sb.floor(X.FOYER_W, Z.HS_N, X.HS_E, Z.SOUTH, { tex: wetTex, rough: 0.46, walkable: false });
  sb.floor(X.WEST, Z.SY_KIT, X.KIT_E, Z.KIT_S, { tex: wetTex, rough: 0.40 });
  sb.floor(X.WEST, Z.SY_PARAPET, X.BATH_W, Z.SY_KIT, { tex: wetTex, rough: 0.50, y: -0.015 });
  sb.floor(X.WEST, Z.SY_N, X.BATH_W, Z.SY_PARAPET, { tex: 'screed', col: 0xccccca, rough: 0.90, y: -0.04, walkable: false });
  sb.floor(X.BATH_W, Z.BATH1_N, X.COR_W, Z.BATH12, { tex: wetTex, rough: 0.40, y: -0.02 });
  sb.floor(X.BATH_W, Z.BATH12, X.COR_W, Z.BATH2_S, { tex: wetTex, rough: 0.40, y: -0.02 });
  sb.floor(X.AC_W, Z.BATH1_N, X.BATH_W, Z.BATH12, { tex: 'screed', col: 0xccccca, rough: 0.90, y: -0.03, walkable: false });

  // --- ONE-SIDED ARCHITECTURAL INTERIOR CEILING (Full 2.6m only!) ---
  // Backface-culled from ABOVE (Dollhouse & Top Plan stay 100% open!),
  // Visible from INSIDE (Walk Mode, Living, Brew Bar & Master show a real warm-white HDB ceiling!)
  if (state.wallHeightMode === 'full') {
    const ceilMat = sb.getMaterial({ col: 0xf6f3ee, tex: 'plaster', rough: 0.90, envMapIntensity: 0.45, repeatX: 3, repeatY: 4 });
    const addCeil = (x0, z0, x1, z1) => {
      const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
      geo.rotateX(Math.PI / 2); // Normal faces -Y (straight DOWN into rooms!)
      const m = sb.addMesh(geo, ceilMat, { castShadow: false, receiveShadow: true, name: 'interior_ceiling' });
      m.position.set(gx((x0 + x1) * 0.5), 2.595, gz((z0 + z1) * 0.5));
    };
    addCeil(X.COR_W, Z.NORTH, X.EAST, Z.SOUTH);       // Master, Bed 2, Study, Corridor, Living
    addCeil(X.BATH_W, Z.BATH1_N, X.COR_W, Z.HS_N);    // Baths, Dining, Foyer
    addCeil(X.WEST, Z.SY_PARAPET, X.BATH_W, Z.KIT_S); // Service Yard & Kitchen
    addCeil(X.FOYER_W, Z.KIT_S, X.COR_W, Z.HS_N);     // Main Entry Foyer
  }

  // --- 3. EXTERIOR & STRUCTURAL WALLS (ZERO GAPS!) ---
  // Solid North Main Bedroom wall (single window opening in Main Bedroom is on the East facade!)
  sb.wall(X.COR_W, Z.NORTH, X.EAST, Z.NORTH, { structural: true });

  // East Facade Piers + Matching Tall Low-Parapet East Windows (0.52m sill -> 2.28m head, below 2.60m ceiling!)
  const eastPiers = [[Z.NORTH, 0.45], [2.85, 3.85], [5.75, 6.85], [8.75, 9.75], [12.45, Z.SOUTH]];
  for (const [za, zb] of eastPiers) sb.wall(X.EAST, za, X.EAST, zb, { structural: true });

  // East Structural Gridline Stubs (x = 8.48..8.95) for 100% seamless wall-to-facade joins
  for (const zGrid of [Z.MB_B2, Z.B2_B3, Z.B3_LIV]) {
    sb.wall(8.48, zGrid, X.EAST, zGrid, { structural: true, thick: 0.16, extend: 0.04 });
  }

  const eastWins = [
    { za: 0.45, zb: 2.85, panes: 3 },  // Main Bedroom: 3 panes
    { za: 3.85, zb: 5.75, panes: 2 },  // Bed 2: 2 panes
    { za: 6.85, zb: 8.75, panes: 2 },  // WFH Study (Bed 3): 2 panes
    { za: 9.75, zb: 12.45, panes: 3 }, // Living Room: 3 panes
  ];
  for (const w of eastWins) sb.windowWall(X.EAST, w.za, X.EAST, w.zb, 0.52, 2.28, pal.metal, w.panes);

  // Sheer pleated linen curtains framing Living & Main Bedroom windows
  if (!bare) {
    addSheerCurtain(sb, X.EAST - 0.15, 9.48, 9.88, wallCap);
    addSheerCurtain(sb, X.EAST - 0.15, 12.32, 12.68, wallCap);
    addSheerCurtain(sb, X.EAST - 0.15, 0.34, 0.72, wallCap);
    addSheerCurtain(sb, X.EAST - 0.15, 2.72, 3.08, wallCap);
  }

  // South Party Wall
  sb.wall(X.HS_E, Z.SOUTH, 5.50, Z.SOUTH, { structural: true });
  sb.wall(5.50, Z.SOUTH, X.EAST, Z.SOUTH, { structural: true, thick: 0.18 });

  // Household Shelter (2.80m × 1.75m, blast door on RIGHT/East side of North wall!)
  sb.wall(X.FOYER_W, Z.SOUTH, X.HS_E, Z.SOUTH, { structural: true, thick: 0.22 });
  sb.wall(X.FOYER_W, Z.HS_N, X.FOYER_W, Z.SOUTH, { structural: true, thick: 0.22 });
  sb.wall(X.HS_E, Z.HS_N, X.HS_E, Z.SOUTH, { structural: true, thick: 0.22 });
  sb.wall(X.FOYER_W, Z.HS_N, 3.25, Z.HS_N, { structural: true, thick: 0.22 });
  sb.wall(4.08, Z.HS_N, X.HS_E, Z.HS_N, { structural: true, thick: 0.22 });
  sb.wall(3.25, Z.HS_N, 4.08, Z.HS_N, { structural: true, thick: 0.22, y0: 2.10, y1: 2.60, extend: 0.02 });

  if (state.concealHS && !bare) {
    // Seamless Fluted Oak Wrap with real bump-mapped flutes + concealed vertical brass pull
    sb.furn(X.FOYER_W + 0.12, 0, Z.HS_N - 0.18, 3.24, wallCap, Z.HS_N - 0.09, { tex: 'fluted', topTex: null, col: pal.wood, topCol: pal.woodDark, rough: 0.46, uvScale: 1.4 });
    sb.furn(3.26, 0, Z.HS_N - 0.18, 4.07, wallCap, Z.HS_N - 0.09, { tex: 'fluted', topTex: null, col: pal.wood, topCol: pal.woodDark, rough: 0.46, uvScale: 1.4 });
    sb.furn(4.09, 0, Z.HS_N - 0.18, X.HS_E + 0.18, wallCap, Z.HS_N - 0.09, { tex: 'fluted', topTex: null, col: pal.wood, topCol: pal.woodDark, rough: 0.46, uvScale: 1.4 });
    if (state.wallHeightMode !== 'low') {
      sb.furn(3.31, 0.88, Z.HS_N - 0.20, 3.335, 1.18, Z.HS_N - 0.175, { col: pal.brass, rough: 0.22, metal: 0.90, castShadow: false });
    }
    sb.furn(X.HS_E + 0.10, 0, Z.HS_N - 0.18, X.HS_E + 0.19, wallCap, Z.SOUTH - 0.10, { tex: 'fluted', topTex: null, col: pal.wood, topCol: pal.woodDark, rough: 0.46, uvScale: 1.4 });
    if (state.interiorLights && state.wallHeightMode !== 'low') {
      sb.furn(X.HS_E + 0.175, 0.06, Z.HS_N - 0.19, X.HS_E + 0.20, wallCap - 0.04, Z.HS_N - 0.165, { col: 0xffe0a3, emis: 1.8, castShadow: false });
    }
  } else {
    sb.furn(3.25, 0, Z.HS_N - 0.04, 4.08, Math.min(2.10, wallCap), Z.HS_N + 0.04, { col: 0xccccca, rough: 0.44, metal: 0.25 });
  }

  // Main Entrance Wall + Fire-Rated Timber Door + Solid Lintel Header (2.15m -> 2.60m)
  sb.wall(X.FOYER_W, Z.KIT_S, X.FOYER_W, 10.02, { structural: true });
  sb.wall(X.FOYER_W, 10.96, X.FOYER_W, Z.HS_N, { structural: true });
  sb.wall(X.FOYER_W, 10.02, X.FOYER_W, 10.96, { structural: true, y0: 2.15, y1: 2.60, extend: 0.02 });
  sb.door(X.FOYER_W + 0.05, 10.02, X.FOYER_W + 0.05, 10.96, doorH, bare ? 0x9c7352 : pal.woodDark);

  // Kitchen Exterior Solid Walls (NO West window)
  sb.wall(X.WEST, Z.KIT_S, X.KIT_E, Z.KIT_S, { structural: true });
  sb.wall(X.WEST, Z.SY_KIT, X.WEST, Z.KIT_S, { structural: true });

  // Service Yard: Open-Air North Parapet (ZERO glass blocking clothes hanging!) + Exterior 5-Pole Drying Rack
  sb.wall(X.WEST, Z.SY_N, X.WEST, Z.SY_KIT, { structural: true });
  sb.wall(X.BATH_W, Z.SY_N, X.BATH_W, Z.SY_KIT, { structural: true, thick: 0.14 });
  sb.wall(X.WEST, Z.SY_N, X.BATH_W, Z.SY_N, { structural: true, y0: -0.04, y1: 0.12, thick: 0.12 });
  sb.wall(X.WEST + 0.06, Z.SY_PARAPET, X.BATH_W - 0.06, Z.SY_PARAPET, { structural: false, y0: 0, y1: 1.02, extend: 0.02 });
  if (state.wallHeightMode !== 'low') {
    sb.furn(X.WEST + 0.06, 1.01, Z.SY_PARAPET - 0.105, X.BATH_W - 0.06, 1.045, Z.SY_PARAPET + 0.105, { col: 0xf4f2ee, rough: 0.45 });
  }
  addClothesDryingRack(sb, pal, bare);

  // Kitchen <-> Service Yard Black-Framed 3-Section Glazed Partition & Open Bi-Fold Door
  const yardFrame = 0x242629;
  sb.glassWall(0.08, Z.SY_KIT, 0.82, Z.SY_KIT, 0.0, 2.15, yardFrame, 1);
  sb.glassWall(1.76, Z.SY_KIT, 2.48, Z.SY_KIT, 0.0, 2.15, yardFrame, 1);
  if (state.wallHeightMode !== 'low') {
    const bfTop = Math.min(2.15, wallCap);
    sb.glassWall(1.74, Z.SY_KIT - 0.36, 1.74, Z.SY_KIT - 0.02, 0.0, bfTop, yardFrame, 1);
    sb.furn(0.82, Math.min(2.12, wallCap - 0.03), Z.SY_KIT - 0.025, 1.76, Math.min(2.15, wallCap), Z.SY_KIT + 0.025, { col: yardFrame, rough: 0.34, metal: 0.65 });
  }
  if (state.wallHeightMode === 'full') {
    sb.wall(X.WEST, Z.SY_KIT, X.BATH_W, Z.SY_KIT, { structural: false, y0: 2.15, y1: 2.60, thick: 0.14 });
  }

  // Bathrooms & Air-Con Ledge + Solid Lintels over Bath Doors
  sb.wall(X.COR_W, Z.NORTH, X.COR_W, Z.BATH1_N, { structural: true });
  sb.wall(X.BATH_W, Z.BATH1_N, X.COR_W, Z.BATH1_N, { structural: true });
  sb.wall(X.BATH_W, Z.BATH1_N, X.BATH_W, Z.BATH2_S, { structural: true, thick: 0.14 });
  if (state.wallHeightMode === 'full') {
    sb.glassWall(X.BATH_W, 2.12, X.BATH_W, 2.74, 1.72, 2.22, yardFrame, 2);
    sb.glassWall(X.BATH_W, 4.35, X.BATH_W, 4.95, 1.72, 2.22, yardFrame, 2);
  }
  sb.wall(X.BATH_W, Z.BATH12, X.COR_W, Z.BATH12, { structural: false });
  sb.wall(X.BATH_W, Z.BATH2_S, X.COR_W, Z.BATH2_S, { structural: true, thick: 0.14 });
  sb.wall(X.COR_W, Z.BATH1_N, X.COR_W, 2.66, { structural: false });
  sb.wall(X.COR_W, 3.40, X.COR_W, Z.BATH12, { structural: false });
  sb.wall(X.COR_W, 2.66, X.COR_W, 3.40, { structural: false, y0: 2.15, y1: 2.60, extend: 0.02 });
  sb.wall(X.COR_W, Z.BATH12, X.COR_W, 5.26, { structural: false });
  sb.wall(X.COR_W, 5.98, X.COR_W, Z.BATH2_S, { structural: false });
  sb.wall(X.COR_W, 5.26, X.COR_W, 5.98, { structural: false, y0: 2.15, y1: 2.60, extend: 0.02 });
  sb.glassWall(X.AC_W, Z.BATH1_N, X.AC_W, Z.BATH12, 0.0, 1.05, yardFrame, 2);
  sb.glassWall(X.AC_W, Z.BATH1_N, X.BATH_W, Z.BATH1_N, 0.0, 1.05, yardFrame, 1);
  addOutdoorACUnit(sb, pal);

  // --- 4. INTERNAL BEDROOM & WFH STUDY WALLS & FULL-HEIGHT CEILING DOORS (2.58m!) ---
  if (state.bed2Wall === 'solid') {
    sb.wall(X.COR_E, Z.MB_B2, 8.48, Z.MB_B2, { structural: false });
    sb.wall(X.COR_E, Z.MB_B2, X.COR_E, 5.36, { structural: false });
    sb.wall(X.COR_E, 6.20, X.COR_E, Z.B2_B3, { structural: false });
    if (!bare) {
      sb.door(X.COR_W + 0.07, Z.BATH12, X.COR_E - 0.07, Z.BATH12, fullDoorH, pal.wood);
      sb.door(X.COR_E, 5.36, X.COR_E, 6.20, fullDoorH, pal.wood);
    } else {
      sb.wall(X.COR_E, 5.36, X.COR_E, 6.20, { structural: false, y0: 2.15, y1: 2.60, extend: 0.02 });
    }
  } else {
    sb.wall(X.COR_E, Z.MB_B2, X.COR_E, Z.B2_B3, { structural: false });
    if (!bare) sb.door(X.COR_W + 0.07, Z.B2_B3, X.COR_E - 0.07, Z.B2_B3, fullDoorH, pal.wood);
  }

  sb.wall(X.COR_E, Z.B2_B3, 8.48, Z.B2_B3, { structural: false });

  if (state.bed3Wall === 'solid') {
    sb.wall(X.COR_E, Z.B3_LIV, 8.48, Z.B3_LIV, { structural: false });
    sb.wall(X.COR_E, Z.B2_B3, X.COR_E, 6.40, { structural: false });
    sb.wall(X.COR_E, 7.24, X.COR_E, Z.B3_LIV, { structural: false });
    if (!bare) {
      sb.door(X.COR_E, 6.40, X.COR_E, 7.24, fullDoorH, pal.wood);
      if (state.wallHeightMode !== 'low') {
        const artTop = Math.min(2.02, wallCap - 0.08);
        if (artTop > 1.25) {
          sb.furn(6.18, 1.12, Z.B3_LIV + 0.06, 7.62, artTop, Z.B3_LIV + 0.095, { tex: 'veneer', topTex: null, col: pal.wood, rough: 0.44 });
          sb.furn(6.24, 1.18, Z.B3_LIV + 0.09, 7.56, artTop - 0.06, Z.B3_LIV + 0.105, { tex: 'artwork', fitUV: true, col: 0xffffff, rough: 0.78 });
          for (const sx of [5.90, 7.90]) {
            sb.furn(sx - 0.025, 1.24, Z.B3_LIV + 0.06, sx + 0.025, 1.32, Z.B3_LIV + 0.085, { col: pal.brass, rough: 0.22, metal: 0.90, castShadow: false });
            sb.furn(sx - 0.008, 1.27, Z.B3_LIV + 0.08, sx + 0.008, 1.29, Z.B3_LIV + 0.14, { col: pal.brass, rough: 0.22, metal: 0.90, castShadow: false });
            sb.cylinder(sx, 1.28, Z.B3_LIV + 0.14, 1.44, 0.052, 0.036, 14, {
              col: 0xfff3d9, rough: 0.80, emis: state.interiorLights ? 1.45 : 0.0, emisCol: 0xffe4aa, castShadow: false,
            });
          }
        }
      }
    } else {
      sb.wall(X.COR_E, 6.40, X.COR_E, 7.24, { structural: false, y0: 2.15, y1: 2.60, extend: 0.02 });
    }
  } else if (state.bed3Wall === 'half') {
    const halfH = state.wallHeightMode === 'low' ? 0.45 : 1.05;
    sb.wall(X.COR_E, Z.B3_LIV, 8.48, Z.B3_LIV, { structural: false, y0: 0, y1: halfH, thick: 0.14 });
    if (!bare && halfH >= 1.0) {
      sb.pillBox(X.COR_E - 0.02, halfH, Z.B3_LIV - 0.11, 8.48, halfH + 0.048, Z.B3_LIV + 0.11, { tex: 'veneer', col: pal.wood, r: 0.014, rough: 0.36 });
    }
  }

  if (state.kitchenMode === 'glass' && !bare) {
    sb.glassWall(X.KIT_E, Z.SY_KIT, X.KIT_E, Z.KIT_S, 0.0, 2.60, pal.metal, 3);
  }

  // --- 5. BATHROOMS (Master Bath: sink left + WC beside it facing North; Common Bath: NW shower + North WC + West vanity) ---
  addToilet(sb, 3.12, 4.10, 'N', pal);
  addToilet(sb, 3.98, 4.25, 'S', pal);

  if (!bare) {
    // Main Bath
    sb.glassWall(2.62, 2.78, 3.72, 2.78, 0.0, 2.05, pal.metal, 1);
    sb.furn(2.64, 0.0, 2.12, 2.72, 0.006, 2.66, { col: 0xb0b4b8, rough: 0.22, metal: 0.88, castShadow: false });
    if (state.wallHeightMode !== 'low') {
      sb.cylinder(2.68, 0.92, 2.38, Math.min(1.98, wallCap - 0.04), 0.012, 0.012, 10, { col: pal.brass, rough: 0.20, metal: 0.90 });
    }
    sb.furn(3.56, 0.44, 3.66, 4.38, 0.81, 4.10, { tex: 'cab_doors', topTex: null, col: pal.wood, rough: 0.44, uvScale: 1.3 });
    sb.pillBox(3.55, 0.81, 3.65, 4.39, 0.845, 4.10, { tex: 'quartz', col: pal.counter, r: 0.015, rough: 0.14, clearcoat: 0.40 });
    sb.contactAO(3.56, 3.66, 4.38, 4.10, 0.08);
    sb.lathe(3.97, 3.86, [[0.12, 0.84], [0.165, 0.88], [0.18, 0.945], [0.165, 0.945]], 20, { col: 0xfefefe, rough: 0.10, clearcoat: 0.85 });
    sb.cylinder(3.97, 0.84, 4.04, 1.03, 0.011, 0.009, 10, { col: pal.brass, rough: 0.18, metal: 0.92 });
    if (state.wallHeightMode !== 'low') {
      const mY = Math.min(1.32, wallCap - 0.28);
      if (state.interiorLights) sb.discZ(3.97, mY, 4.085, 0.28, 'N', { col: 0xffe6a6, emis: 1.4, rough: 0.85 });
      sb.discZ(3.97, mY, 4.075, 0.25, 'N', { col: 0xdce7ef, rough: 0.04, metal: 0.95 });
    }

    // Common Bath
    sb.glassWall(3.50, 4.25, 3.50, 5.05, 0.0, 2.05, pal.metal, 1);
    sb.furn(2.74, 0.0, 4.34, 3.32, 0.006, 4.42, { col: 0xb0b4b8, rough: 0.22, metal: 0.88, castShadow: false });
    if (state.wallHeightMode !== 'low') {
      sb.cylinder(3.04, 0.92, 4.30, Math.min(1.98, wallCap - 0.04), 0.012, 0.012, 10, { col: pal.brass, rough: 0.20, metal: 0.90 });
    }
    sb.furn(2.62, 0.44, 5.18, 3.05, 0.81, 5.96, { tex: 'cab_doors', topTex: null, col: pal.wood, rough: 0.44, uvScale: 1.3 });
    sb.pillBox(2.62, 0.81, 5.17, 3.07, 0.845, 5.97, { tex: 'quartz', col: pal.counter, r: 0.015, rough: 0.14, clearcoat: 0.40 });
    sb.contactAO(2.62, 5.18, 3.05, 5.96, 0.08);
    sb.lathe(2.86, 5.57, [[0.12, 0.84], [0.165, 0.88], [0.18, 0.945], [0.165, 0.945]], 20, { col: 0xfefefe, rough: 0.10, clearcoat: 0.85 });
    sb.cylinder(2.68, 0.84, 5.57, 1.03, 0.011, 0.009, 10, { col: pal.brass, rough: 0.18, metal: 0.92 });
    if (state.wallHeightMode !== 'low') {
      const mY = Math.min(1.32, wallCap - 0.28);
      if (state.interiorLights) sb.discX(2.63, mY, 5.57, 0.28, 'E', { col: 0xffe6a6, emis: 1.4, rough: 0.85 });
      sb.discX(2.64, mY, 5.57, 0.25, 'E', { col: 0xdce7ef, rough: 0.04, metal: 0.95 });
    }

    // --- 6. LIVING ROOM ---
    sb.floor(5.20, 9.54, 8.32, 12.14, { tex: 'rug', col: pal.rug, y: 0.014, th: 0.014, rough: 0.94, uvScale: 0.9 });
    sb.floor(5.20, 11.98, 8.32, 12.14, { tex: 'rug', col: pal.pop1, y: 0.016, th: 0.014, rough: 0.94, uvScale: 0.9 });

    sb.furn(5.65, 0.18, 12.30, 8.35, 0.45, 12.76, { tex: 'fluted', topTex: null, col: pal.wood, rough: 0.44, uvScale: 1.5 });
    sb.pillBox(5.64, 0.445, 12.29, 8.36, 0.485, 12.77, { tex: 'quartz', col: pal.counter, r: 0.03, bevTop: 0.008, rough: 0.14, clearcoat: 0.35 });
    sb.contactAO(5.65, 12.30, 8.35, 12.76, 0.12);
    sb.pillBox(6.55, 0.485, 12.48, 7.45, 0.545, 12.62, { col: 0x222326, r: 0.022, bevTop: 0.008, rough: 0.40 });
    const tvTop = state.wallHeightMode === 'low' ? 0.45 : 1.52;
    if (tvTop > 0.72) {
      sb.furn(6.22, 0.72, 12.70, 7.78, Math.min(1.54, tvTop), 12.76, { col: 0x121316, rough: 0.14, metal: 0.30, clearcoat: 0.90 });
    }

    addSculptedSofa(sb, pal);
    sb.contactAO(6.08, 10.86, 7.16, 11.46, 0.16);
    sb.pillBox(6.08, 0.30, 10.86, 7.16, 0.355, 11.46, { tex: 'veneer', col: pal.wood, r: 0.24, bevTop: 0.012, rough: 0.34 });
    for (const px of [6.38, 6.86]) {
      sb.lathe(px, 11.16, [[0.115, 0.015], [0.105, 0.08], [0.088, 0.16], [0.105, 0.25], [0.112, 0.305]], 20, { tex: 'veneer', col: pal.woodDark, rough: 0.42 });
    }
    sb.lathe(6.46, 11.15, [[0.048, 0.355], [0.084, 0.42], [0.088, 0.49], [0.056, 0.56], [0.032, 0.60], [0.042, 0.635]], 20, { col: pal.pop3, rough: 0.24, clearcoat: 0.50 });
    sb.pillBox(6.66, 0.355, 11.04, 6.98, 0.395, 11.29, { col: 0xf8f6f0, r: 0.012, bevTop: 0.004, rough: 0.78 });
    sb.pillBox(6.70, 0.395, 11.07, 6.95, 0.422, 11.26, { col: pal.pop2, r: 0.010, bevTop: 0.004, rough: 0.80 });
    addOliveTree(sb, 8.50, 12.18, pal);
    addAirconUnit(sb, 5.48, Z.SOUTH - 0.09, 'N', 1.08, pal, X.HS_E + 0.14);

    // --- 7. KITCHEN (4 FREESTANDING-FRIDGE LAYOUTS + 2-TIER ABOVE-SINK DISH RACK!) ---
    const westEndZ = state.kitchenMode === 'galley' ? 8.54 : 9.38;
    sb.furn(0.14, 0, 6.68, 0.68, 0.09, westEndZ - 0.04, { col: 0x242220, rough: 0.85 });
    sb.furn(0.10, 0.09, 6.64, 0.72, 0.845, 6.96, { tex: 'cab_doors', topTex: null, col: pal.kitLower, rough: 0.46, uvScale: 1.15 });
    sb.furn(0.10, 0.09, 7.68, 0.72, 0.845, westEndZ, { tex: 'cab_doors', topTex: null, col: pal.kitLower, rough: 0.46, uvScale: 1.15 });
    sb.furn(0.10, 0.09, 6.96, 0.72, 0.73, 7.68, { tex: 'cab_doors', topTex: null, col: pal.kitLower, rough: 0.46, uvScale: 1.15 });
    sb.furn(0.64, 0.73, 6.96, 0.72, 0.845, 7.68, { tex: 'cab_doors', topTex: null, col: pal.kitLower, rough: 0.46, uvScale: 1.15 });
    // Brushed Stainless Sink Basin
    sb.furn(0.18, 0.73, 6.96, 0.64, 0.75, 7.68, { col: 0x9aa0a6, rough: 0.22, metal: 0.86, castShadow: false });
    sb.furn(0.16, 0.74, 6.96, 0.185, 0.85, 7.68, { col: 0x898f96, rough: 0.22, metal: 0.86, castShadow: false });
    sb.furn(0.625, 0.74, 6.96, 0.645, 0.85, 7.68, { col: 0x898f96, rough: 0.22, metal: 0.86, castShadow: false });
    sb.furn(0.18, 0.74, 6.955, 0.64, 0.85, 6.975, { col: 0x898f96, rough: 0.22, metal: 0.86, castShadow: false });
    sb.furn(0.18, 0.74, 7.665, 0.64, 0.85, 7.685, { col: 0x898f96, rough: 0.22, metal: 0.86, castShadow: false });
    sb.cylinder(0.41, 0.75, 7.32, 0.758, 0.045, 0.045, 14, { col: 0x26282c, rough: 0.28, metal: 0.82, castShadow: false });
    // Quartz deck around sink
    sb.furn(0.09, 0.845, 6.64, 0.73, 0.88, 6.96, { tex: 'quartz', topTex: 'quartz', col: pal.counter, rough: 0.14 });
    sb.furn(0.09, 0.845, 7.68, 0.73, 0.88, westEndZ, { tex: 'quartz', topTex: 'quartz', col: pal.counter, rough: 0.14 });
    sb.furn(0.09, 0.845, 6.96, 0.18, 0.88, 7.68, { tex: 'quartz', topTex: 'quartz', col: pal.counter, rough: 0.14 });
    sb.furn(0.64, 0.845, 6.96, 0.73, 0.88, 7.68, { tex: 'quartz', topTex: 'quartz', col: pal.counter, rough: 0.14 });
    addGooseneckFaucet(sb, 0.14, 7.32, 0.88, pal);
    sb.contactAO(0.10, 6.64, 0.72, westEndZ, 0.10);

    if (state.wallHeightMode !== 'low') {
      sb.furn(0.08, 0.88, 6.64, 0.115, Math.min(1.58, wallCap - 0.02), westEndZ, { tex: 'quartz', col: pal.counter, rough: 0.20, castShadow: false });
      addAboveSinkDishRack(sb, 0.115, 6.96, 7.68, 1.15, pal);
    }
    if (state.wallHeightMode === 'full') {
      sb.furn(0.10, 1.58, 6.66, 0.44, 2.48, 6.94, { tex: 'veneer', topTex: null, col: pal.wood, rough: 0.44 });
      sb.furn(0.10, 1.72, 6.94, 0.44, 2.48, 7.70, { tex: 'veneer', topTex: null, col: pal.wood, rough: 0.44 });
      sb.furn(0.10, 1.58, 7.70, 0.44, 2.48, westEndZ - 0.02, { tex: 'veneer', topTex: null, col: pal.wood, rough: 0.44 });
      if (state.interiorLights) {
        sb.furn(0.36, 1.69, 6.96, 0.42, 1.72, 7.68, { col: 0xffe4a8, emis: 1.9, castShadow: false });
        sb.furn(0.36, 1.55, 7.74, 0.42, 1.58, westEndZ - 0.06, { col: 0xffe4a8, emis: 1.9, castShadow: false });
      }
    }

    if (state.kitchenMode === 'galley') {
      // Walkable Parallel Galley (1.06m open SE entrance + 1.48m central aisle + SW Freestanding Fridge facing East!)
      sb.cabinet(2.20, 6.64, 2.84, 8.38, 0.88, { col: pal.kitLower, topCol: pal.counter });
      sb.furn(2.84, 0, 6.64, 2.91, Math.min(1.16, wallCap), 8.38, { tex: 'fluted', topTex: 'veneer', col: pal.wood, topCol: pal.wood, rough: 0.44, uvScale: 1.5 });
      addInductionHob(sb, 2.28, 7.04, 2.74, 7.78, 0.88);
      addFreestandingFridge(sb, 0.10, 8.62, 0.82, 9.38, 'E', tallH, pal);
    } else {
      sb.cabinet(0.72, 8.76, 1.84, 9.38, 0.88, { col: pal.kitLower, topCol: pal.counter });
      addInductionHob(sb, 0.92, 8.84, 1.66, 9.28, 0.88);
      if (state.wallHeightMode !== 'low') {
        sb.furn(0.72, 0.88, 9.36, 1.84, Math.min(1.56, wallCap - 0.04), 9.40, { tex: 'quartz', col: pal.counter, rough: 0.20, castShadow: false });
      }
      if (state.wallHeightMode === 'full') {
        sb.furn(0.44, 1.58, 8.96, 1.84, 2.48, 9.38, { tex: 'veneer', topTex: null, col: pal.wood, rough: 0.44 });
        if (state.interiorLights) {
          sb.furn(0.50, 1.55, 9.04, 1.80, 1.58, 9.10, { col: 0xffe4a8, emis: 1.9, castShadow: false });
        }
      }
      const frX0 = state.kitchenMode === 'island' ? 1.92 : 1.94;
      const frX1 = state.kitchenMode === 'island' ? 2.68 : 2.70;
      addFreestandingFridge(sb, frX0, 8.68, frX1, 9.38, 'N', tallH, pal);
    }

    // Dining Table, Peninsula & Bentwood Chairs
    if (state.kitchenMode === 'island') {
      sb.cabinet(2.78, 7.48, 3.32, 9.38, 0.90, { col: pal.wood, tex: 'fluted', topCol: pal.counter, uvScale: 1.6 });
      sb.contactAO(3.34, 7.72, 4.54, 8.56, 0.18);
      sb.pillBox(3.32, 0.72, 7.72, 4.54, 0.775, 8.56, { tex: 'veneer', col: pal.wood, r: 0.14, bevTop: 0.012, rough: 0.34 });
      for (const pz of [7.94, 8.34]) {
        sb.lathe(4.32, pz, [[0.068, 0.0], [0.056, 0.36], [0.062, 0.72]], 16, { tex: 'veneer', col: pal.woodDark, rough: 0.42 });
      }
    } else {
      const dtShift = state.kitchenMode === 'galley' ? 0.08 : 0.0;
      sb.contactAO(3.34 + dtShift, 7.72, 4.56 + dtShift, 8.56, 0.18);
      sb.pillBox(3.34 + dtShift, 0.72, 7.72, 4.56 + dtShift, 0.775, 8.56, { tex: 'veneer', col: pal.wood, r: 0.22, bevTop: 0.012, rough: 0.34 });
      for (const px of [3.66 + dtShift, 4.24 + dtShift]) {
        sb.lathe(px, 8.14, [[0.11, 0.0], [0.092, 0.20], [0.082, 0.42], [0.098, 0.72]], 18, { tex: 'veneer', col: pal.woodDark, rough: 0.42 });
      }
    }
    const dcShift = state.kitchenMode === 'galley' ? 0.08 : 0.0;
    sb.lathe(3.94 + dcShift, 8.14, [[0.044, 0.775], [0.082, 0.84], [0.078, 0.90], [0.036, 0.96], [0.042, 0.99]], 18, { col: pal.pop3, rough: 0.24, clearcoat: 0.45 });
    sb.lathe(3.64 + dcShift, 7.92, [[0.045, 0.775], [0.078, 0.798], [0.086, 0.822]], 16, { col: 0xf8f6f0, rough: 0.22, clearcoat: 0.40 });
    sb.lathe(4.22 + dcShift, 8.34, [[0.045, 0.775], [0.078, 0.798], [0.086, 0.822]], 16, { col: 0xf8f6f0, rough: 0.22, clearcoat: 0.40 });
    addDiningChair(sb, 3.66 + dcShift, 7.46, 'S', pal.pop1, pal);
    addDiningChair(sb, 4.22 + dcShift, 7.46, 'S', pal.pop2, pal);
    addDiningChair(sb, 3.66 + dcShift, 8.82, 'N', pal.pop2, pal);
    addDiningChair(sb, 4.22 + dcShift, 8.82, 'N', pal.pop1, pal);

    // Akari Rice-Paper Dining Pendant
    if (state.wallHeightMode === 'full') {
      sb.sphere(3.94 + dcShift, 2.14, 8.14, 0.21, 0.135, 0.21, {
        col: 0xfff5e0, rough: 0.90, emis: state.interiorLights ? 1.55 : 0.0, emisCol: 0xffe5b3, castShadow: false,
      });
      sb.cylinder(3.94 + dcShift, 2.27, 8.14, 2.59, 0.007, 0.007, 8, { col: 0xd8d5ce, castShadow: false });
    }

    // --- 8. COFFEE / MATCHA BREW BAR, WATER FILTER & ROBO-VAC (3 INTERACTIVE OPTIONS!) ---
    if (state.brewMode === 'drybar') {
      const bx0 = (state.kitchenMode === 'galley' || state.kitchenMode === 'glass') ? 2.91 : 2.76;
      const bx1 = 4.44;
      const robEnd = bx0 + 0.50;
      sb.contactAO(bx0, 6.18, bx1, 6.64, 0.10);
      sb.furn(bx0, 0.0, 6.18, bx0 + 0.032, 0.84, 6.64, { tex: 'veneer', topTex: null, col: pal.wood, rough: 0.44 });
      sb.furn(bx0 + 0.032, 0.53, 6.18, robEnd, 0.84, 6.64, { tex: 'cab_doors', topTex: null, col: pal.wood, rough: 0.44, uvScale: 1.2 });
      sb.cabinet(robEnd, 6.18, bx1, 6.64, 0.84, { col: pal.wood, tex: 'cab_doors' });
      sb.pillBox(bx0 - 0.01, 0.84, 6.18, bx1 + 0.01, 0.875, 6.655, { tex: 'quartz', col: pal.counter, r: 0.018, bevTop: 0.006, rough: 0.14, clearcoat: 0.35 });
      if (state.wallHeightMode !== 'low') {
        sb.furn(bx0, 0.875, 6.18, bx1, Math.min(1.56, wallCap - 0.02), 6.205, { tex: 'quartz', col: pal.counter, rough: 0.20, castShadow: false });
      }
      addRoboVacDock(sb, bx0 + 0.26, 6.44, 'S', pal);
      addWaterPurifier(sb, bx0 + 0.21, 6.38, 0.875, 'S', pal);
      addMatchaSet(sb, (bx0 + bx1) * 0.50 + 0.02, 6.43, 0.875, 'S', pal);
      addPourOverSet(sb, bx1 - 0.28, 6.43, 0.875, 'S', pal);
      addBeanBagRack(sb, {
        cx: (bx0 + bx1) * 0.5 + 0.04, cz: 6.205, faceDir: 'S',
        length: (bx1 - bx0) - 0.18, mode: 'wallLedges', levels: [1.24, 1.48],
      }, pal);
    } else if (state.brewMode === 'peninsula') {
      addWaterPurifier(sb, 0.30, 7.88, 0.88, 'E', pal);
      if (state.kitchenMode === 'island') {
        addPourOverSet(sb, 3.04, 7.86, 0.90, 'E', pal);
        addMatchaSet(sb, 3.04, 8.46, 0.90, 'E', pal);
        addBeanBagRack(sb, { cx: 3.02, cz: 9.04, yBase: 0.90, faceDir: 'E', mode: 'tableRack' }, pal);
      } else if (state.kitchenMode === 'galley') {
        addPourOverSet(sb, 0.42, 8.26, 0.88, 'E', pal);
        addMatchaSet(sb, 2.52, 8.08, 0.88, 'W', pal);
        addBeanBagRack(sb, { cx: 0.115, cz: 8.12, faceDir: 'E', length: 0.72, mode: 'wallLedges', levels: [1.25, 1.48] }, pal);
      } else {
        addPourOverSet(sb, 0.42, 8.38, 0.88, 'E', pal);
        addMatchaSet(sb, 0.42, 8.94, 0.88, 'E', pal);
        addBeanBagRack(sb, { cx: 0.115, cz: 8.66, faceDir: 'E', length: 1.02, mode: 'wallLedges', levels: [1.25, 1.48] }, pal);
      }
    } else {
      addWaterPurifier(sb, 0.30, 7.88, 0.88, 'E', pal);
      const sx0 = state.concealHS ? (X.HS_E + 0.195) : (X.HS_E + 0.12);
      const sx1 = sx0 + 0.45;
      sb.cabinet(sx0, 11.18, sx1, 12.38, 0.84, { col: pal.wood, tex: 'fluted', topCol: pal.counter, uvScale: 1.5 });
      addPourOverSet(sb, sx0 + 0.24, 11.48, 0.84, 'E', pal);
      addMatchaSet(sb, sx0 + 0.24, 12.06, 0.84, 'E', pal);
      addBeanBagRack(sb, { cx: sx0, cz: 11.78, faceDir: 'E', length: 1.08, mode: 'wallLedges', levels: [1.24, 1.48] }, pal);
      addRoboVacDock(sb, 5.36, 12.56, 'N', pal);
    }

    // Service Yard Stacked Washer + Heat-Pump Dryer & Woven Hamper
    addStackedWasherDryer(sb, pal);
    sb.lathe(0.36, 5.30, [[0.13, 0.0], [0.165, 0.28], [0.175, 0.56]], 18, { col: pal.wood, tex: 'rug', rough: 0.90 });

    // Foyer Shoe Bench (36cm slim depth — 100% clear of Main Door; Robo-Vac Garage in 'peninsula' mode!)
    if (state.brewMode === 'peninsula') {
      sb.furn(1.84, 0.0, 9.56, 1.87, 0.49, 9.96, { tex: 'veneer', col: pal.wood, rough: 0.44 });
      sb.pillBox(1.84, 0.47, 9.56, 2.35, 0.51, 9.96, { tex: 'veneer', col: pal.wood, r: 0.015, rough: 0.38 });
      addRoboVacDock(sb, 2.10, 9.78, 'S', pal);
      sb.cabinet(2.35, 9.58, 3.16, 9.94, 0.41, { col: pal.cabinet, tex: 'cab_doors' });
      sb.pillBox(2.37, 0.41, 9.59, 3.14, 0.495, 9.93, { col: pal.pop1, tex: 'boucle', r: 0.055, bevTop: 0.025, rough: 0.90 });
    } else {
      sb.cabinet(1.86, 9.58, 2.86, 9.94, 0.41, { col: pal.cabinet, tex: 'cab_doors' });
      sb.pillBox(1.88, 0.41, 9.59, 2.84, 0.495, 9.93, { col: pal.pop1, tex: 'boucle', r: 0.055, bevTop: 0.025, rough: 0.90 });
    }

    // --- 9. BEDROOM 3: DUAL WFH STUDY ---
    addAirconUnit(sb, 7.36, Z.B2_B3 + 0.06, 'S', 0.88, pal, X.COR_E + 0.06);
    if (state.bed3Wall === 'solid') {
      sb.floor(6.10, 7.15, 8.10, 8.40, { tex: 'rug', col: pal.rug, y: 0.012, th: 0.012, rough: 0.94 });
      sb.contactAO(5.82, 8.48, 8.74, 9.18, 0.14);
      sb.pillBox(5.82, 0.72, 8.48, 8.74, 0.77, 9.18, { tex: 'veneer', col: pal.wood, r: 0.035, bevTop: 0.010, rough: 0.34 });
      sb.furn(5.82, 0, 8.52, 6.26, 0.72, 9.18, { tex: 'cab_doors', topTex: null, col: pal.cabinet, rough: 0.46 });
      sb.furn(7.14, 0, 8.52, 7.46, 0.72, 9.18, { tex: 'cab_doors', topTex: null, col: pal.cabinet, rough: 0.46 });
      sb.furn(8.32, 0, 8.52, 8.74, 0.72, 9.18, { tex: 'cab_doors', topTex: null, col: pal.cabinet, rough: 0.46 });
      for (const [mx, chairCol] of [[6.68, pal.pop1], [7.88, pal.pop2]]) {
        sb.pillBox(mx - 0.32, 0.90, 9.04, mx + 0.32, 1.28, 9.075, { col: 0x16181c, r: 0.012, bevTop: 0.004, rough: 0.16, metal: 0.28, clearcoat: 0.80 });
        sb.furn(mx - 0.04, 0.77, 9.03, mx + 0.04, 0.91, 9.075, { col: 0x3a3c40, rough: 0.30, metal: 0.75 });
        sb.pillBox(mx - 0.18, 0.77, 8.72, mx + 0.18, 0.79, 8.86, { col: 0x2c2e32, r: 0.010, rough: 0.48, castShadow: false });
        sb.tube([[mx - 0.42, 0.77, 8.98], [mx - 0.42, 1.05, 8.98], [mx - 0.36, 1.11, 8.98]], 0.009, 10, 8, { col: pal.brass, rough: 0.20, metal: 0.90 });
        sb.lathe(mx - 0.35, 8.98, [[0.056, 1.02], [0.036, 1.09], [0.020, 1.12]], 14, { col: pal.brass, rough: 0.22, metal: 0.85, emis: state.interiorLights ? 0.95 : 0.0, emisCol: 0xffe4a8 });
        addWFHChair(sb, mx, 8.02, chairCol, pal, 'S');
      }
      if (state.wallHeightMode === 'full') {
        sb.furn(5.82, 1.58, 8.82, 8.74, 2.26, 9.18, { tex: 'fluted', topTex: null, col: pal.wood, topCol: pal.woodDark, rough: 0.44, uvScale: 1.5 });
        if (state.interiorLights) sb.furn(5.90, 1.55, 9.06, 8.66, 1.58, 9.12, { col: 0xffe3a4, emis: 1.9, castShadow: false });
      }
      sb.cabinet(6.62, 6.40, 8.10, 6.82, 0.80, { col: pal.wood, tex: 'fluted', topCol: pal.counter, uvScale: 1.5 });
      sb.cabinet(8.26, 6.46, 8.80, 7.62, 0.41, { col: pal.wood, tex: 'veneer' });
      sb.pillBox(8.27, 0.41, 6.48, 8.79, 0.50, 7.60, { col: pal.sofa, tex: 'boucle', r: 0.06, bevTop: 0.026, rough: 0.90 });
      sb.sphere(8.52, 0.58, 6.66, 0.14, 0.12, 0.08, { col: pal.pop1, tex: 'boucle', rough: 0.92 });
    } else {
      sb.floor(6.25, 7.25, 8.20, 8.95, { tex: 'rug', col: pal.rug, y: 0.012, th: 0.012, rough: 0.94 });
      sb.pillBox(6.20, 0.72, 6.42, 8.76, 0.77, 7.12, { tex: 'veneer', col: pal.wood, r: 0.035, bevTop: 0.010, rough: 0.34 });
      sb.furn(6.20, 0, 6.42, 6.56, 0.72, 7.06, { tex: 'cab_doors', topTex: null, col: pal.cabinet, rough: 0.46 });
      sb.furn(8.38, 0, 6.42, 8.76, 0.72, 7.06, { tex: 'cab_doors', topTex: null, col: pal.cabinet, rough: 0.46 });
      for (const [mx, chairCol] of [[6.92, pal.pop1], [7.96, pal.pop2]]) {
        sb.pillBox(mx - 0.30, 0.90, 6.50, mx + 0.30, 1.28, 6.535, { col: 0x16181c, r: 0.012, rough: 0.16, metal: 0.28, clearcoat: 0.80 });
        sb.furn(mx - 0.04, 0.77, 6.50, mx + 0.04, 0.91, 6.54, { col: 0x3a3c40, rough: 0.30, metal: 0.75 });
        addWFHChair(sb, mx, 7.56, chairCol, pal, 'N');
      }
      sb.cabinet(8.26, 7.98, 8.80, 9.04, 0.41, { col: pal.wood, tex: 'veneer' });
      sb.pillBox(8.27, 0.41, 8.00, 8.79, 0.50, 9.02, { col: pal.sofa, tex: 'boucle', r: 0.06, bevTop: 0.026, rough: 0.90 });
    }

    // --- 10. BEDROOM 2: GUEST ROOM OR WALK-IN WARDROBE ---
    if (state.bed2Wall === 'walkin') {
      sb.furn(5.72, 0, 3.45, 6.32, tallH, 6.16, { tex: 'fluted', topTex: null, col: pal.cabinet, topCol: pal.wood, rough: 0.46 });
      sb.furn(6.32, 0, 5.56, 8.75, tallH, 6.16, { tex: 'cab_doors', topTex: null, col: pal.cabinet, topCol: pal.wood, rough: 0.46 });
      sb.cabinet(6.95, 4.15, 7.85, 4.95, 0.86, { col: pal.wood, tex: 'veneer', topCol: pal.counter });
      sb.pillBox(8.20, 0.72, 3.55, 8.78, 0.77, 4.95, { tex: 'veneer', col: pal.wood, r: 0.03, rough: 0.34 });
      sb.lathe(7.92, 4.25, [[0.18, 0.0], [0.20, 0.22], [0.20, 0.42], [0.16, 0.44]], 20, { col: pal.pop1, tex: 'boucle', rough: 0.90 });
    } else {
      addSculptedBed(sb, 7.02, 3.42, 8.56, 5.40, pal, pal.pop2, { headH: 0.90, accentPillows: false });
      sb.pillBox(6.50, 0.16, 3.44, 6.94, 0.48, 3.84, { tex: 'veneer', col: pal.wood, r: 0.04, bevTop: 0.010, rough: 0.38 });
      sb.contactAO(6.50, 3.44, 6.94, 3.84, 0.10);
      addCeramicLamp(sb, 6.72, 0.48, 3.64, pal);
      sb.furn(5.72, 0, 3.42, 6.32, tallH, 5.18, { tex: 'cab_doors', topTex: null, col: pal.cabinet, topCol: pal.wood, rough: 0.46, uvScale: 0.9 });
      sb.contactAO(5.72, 3.42, 6.32, 5.18, 0.12);
      addAirconUnit(sb, 7.64, Z.B2_B3 - 0.06, 'N', 0.88, pal, X.COR_E + 0.06);
    }

    // --- 11. MAIN BEDROOM ---
    sb.floor(5.85, 0.52, 8.55, 2.72, { tex: 'rug', col: pal.rug, y: 0.012, th: 0.012, rough: 0.94 });
    addSculptedBed(sb, 6.28, 0.14, 8.19, 2.28, pal, pal.pop1, { headPad: 0.46, headH: 0.96, accentPillows: true });
    if (state.wallHeightMode !== 'low') {
      if (state.interiorLights) {
        sb.furn(5.86, 0.955, 0.11, 8.56, 0.985, 0.15, { col: 0xffe4a8, emis: 1.75, castShadow: false });
      }
      const mbArtTop = Math.min(1.94, wallCap - 0.08);
      if (mbArtTop > 1.24) {
        sb.furn(6.58, 1.12, 0.09, 7.88, mbArtTop, 0.125, { tex: 'veneer', topTex: null, col: pal.wood, rough: 0.44 });
        sb.furn(6.64, 1.18, 0.12, 7.82, mbArtTop - 0.06, 0.135, { tex: 'artwork', fitUV: true, col: 0xffffff, rough: 0.78 });
      }
    }
    sb.pillBox(5.84, 0.24, 0.24, 6.24, 0.48, 0.60, { tex: 'veneer', col: pal.wood, r: 0.035, bevTop: 0.008, rough: 0.38 });
    sb.pillBox(8.20, 0.24, 0.24, 8.56, 0.48, 0.60, { tex: 'veneer', col: pal.wood, r: 0.035, bevTop: 0.008, rough: 0.38 });
    addCeramicLamp(sb, 6.04, 0.48, 0.42, pal);
    addCeramicLamp(sb, 8.38, 0.48, 0.42, pal);
    if (state.bed2Wall === 'solid') {
      sb.furn(4.59, 0, 0.16, 5.19, tallH, 1.58, { tex: 'cab_doors', topTex: null, col: pal.cabinet, topCol: pal.wood, rough: 0.48, uvScale: 0.9 });
      sb.furn(4.59, 0, 1.58, 5.19, tallH, 2.12, { tex: 'fluted', topTex: null, col: pal.wood, topCol: pal.woodDark, rough: 0.46, uvScale: 1.5 });
      sb.contactAO(4.59, 0.16, 5.19, 2.12, 0.12);
      addAirconUnit(sb, 7.18, Z.MB_B2 - 0.06, 'N', 0.90, pal, X.COR_E + 0.06);
    } else {
      sb.cabinet(4.60, 0.35, 5.14, 1.88, 0.78, { col: pal.wood, tex: 'fluted', topCol: pal.counter, uvScale: 1.5 });
      addAirconUnit(sb, 5.84, Z.NORTH + 0.09, 'S', 1.00, pal, X.COR_W + 0.09);
    }

    // --- 12. OPTIONAL 2ND LIVING/DINING AIRCON (SYSTEM-5), SPINNING CEILING FANS & FAN-SAFE LIGHTS ---
    if (state.dualLivingAC) {
      if (state.wallHeightMode === 'full' || (state.wallHeightMode === 'cut' && state.brewMode !== 'drybar')) {
        addAirconUnit(sb, 3.60, Z.BATH2_S + 0.07, 'S', 0.90, pal, X.BATH_W + 0.08);
      }
    }

    if (state.showFans && state.wallHeightMode === 'full') {
      addCeilingFan(sb, 6.86, 10.98, 0.66, pal, 0.28); // Living (52" DC oak fan)
      addCeilingFan(sb, 7.22, 1.48,  0.56, pal, 0.62); // Main Bed (44")
      addCeilingFan(sb, 7.64, 4.72,  0.52, pal, 0.15); // Bed 2 (42")
      addCeilingFan(sb, 7.26, 7.72,  0.52, pal, 0.85); // WFH Study (42")
    }

    if (state.wallHeightMode === 'full' && state.interiorLights) {
      const ls = state.lightStyle || 'fan_minimal';
      const fansOn = Boolean(state.showFans);

      // 1. Utility wet zones (centered cleanly away from shower screens!)
      if (ls === 'recessed') {
        addDownlight(sb, 3.68, 3.38);
        addDownlight(sb, 3.82, 5.42);
        addDownlight(sb, 1.40, 5.68);
      } else {
        addFlushLamp(sb, 3.68, 3.38, 0.14, pal, false);
        addFlushLamp(sb, 3.82, 5.42, 0.13, pal, false);
        addLinearBatten(sb, 1.40, 5.38, 1.40, 5.98);
      }

      // 2. Non-fan circulation & kitchen zones
      if (ls === 'track') {
        addTrackLight(sb, 1.48, 6.95, 1.48, 9.05, 3);
        addTrackLight(sb, 5.05, 4.45, 5.05, 8.85, 4);
        addTrackLight(sb, 2.45, 10.35, 3.92, 10.35, 2);
      } else if (ls === 'recessed') {
        for (const [dx, dz] of [[1.48, 7.25], [1.48, 8.55], [5.05, 4.85], [5.05, 6.85], [5.05, 8.75], [2.65, 10.35], [3.85, 10.35]]) {
          addDownlight(sb, dx, dz);
        }
      } else {
        addLinearBatten(sb, 1.48, 7.40, 1.48, 8.65);
        addFlushLamp(sb, 5.05, 5.30, 0.10, pal, false);
        addFlushLamp(sb, 5.05, 7.80, 0.10, pal, false);
        addFlushLamp(sb, 3.20, 10.35, 0.11, pal, false);
      }

      // 3. Indirect Architectural Wall-Wash Pelmets ('cove' mode — zero fan shadow!)
      if (ls === 'cove') {
        addWallCove(sb, 6.18, 12.74, 8.52, 12.74, pal);
        addWallCove(sb, 6.45, 0.22,  8.70, 0.22,  pal);
        addWallCove(sb, 2.25, 11.02, 4.05, 11.02, pal);
      }

      // 4. Fan Rooms: ZERO dots or tracks when Fans are ON; automatic fixtures when Fans are OFF!
      if (!fansOn) {
        if (ls === 'track') {
          addTrackLight(sb, 5.45, 9.95, 5.45, 12.10, 3);
          addTrackLight(sb, 8.20, 9.95, 8.20, 12.10, 3);
          addFlushLamp(sb, 7.22, 1.48, 0.20, pal, true);
          addFlushLamp(sb, 7.64, 4.72, 0.18, pal, true);
          addFlushLamp(sb, 7.26, 7.72, 0.18, pal, true);
        } else if (ls === 'recessed') {
          const roomSpots = [
            [5.75, 10.15], [7.95, 10.15], [5.75, 11.85], [7.95, 11.85],
            [6.20, 0.85],  [8.20, 0.85],  [6.20, 2.35],  [8.20, 2.35],
            [6.85, 4.25],  [8.25, 5.25],
            [6.45, 7.15],  [8.05, 8.25],
          ];
          for (const [dx, dz] of roomSpots) addDownlight(sb, dx, dz);
        } else {
          addFlushLamp(sb, 6.86, 10.98, 0.25, pal, true);
          addFlushLamp(sb, 7.22, 1.48,  0.20, pal, true);
          addFlushLamp(sb, 7.64, 4.72,  0.18, pal, true);
          addFlushLamp(sb, 7.26, 7.72,  0.18, pal, true);
        }
      }
    }
  }

  const b2Title = bare ? 'BEDROOM 2' : (state.bed2Wall === 'walkin' ? 'WALK-IN WARDROBE' : 'BEDROOM 2 (GUEST)');
  const b3Title = bare ? 'BEDROOM 3' : 'WFH STUDY (2 PAX)';
  const kitSub = { island: 'L-Shape + Peninsula', galley: 'Parallel Galley', open: 'Open L-Shape', glass: 'Glass Enclosed' }[state.kitchenMode] || '7.3 sqm';
  const brewSub = { drybar: 'Coffee/Matcha + Robo-Vac', peninsula: 'Counter Brew + Foyer Vac', living_niche: 'Living Brew + TV Vac' }[state.brewMode] || '';

  const roomLabels = [
    { text: 'MAIN BEDROOM', sub: '12.4 sqm · 3-Pane W1', pos: new THREE.Vector3(gx(7.15), 1.15, gz(1.55)) },
    { text: b2Title, sub: '9.0 sqm · 2-Pane W1', pos: new THREE.Vector3(gx(7.25), 1.15, gz(4.80)) },
    { text: b3Title, sub: '9.0 sqm · 2-Pane W1', pos: new THREE.Vector3(gx(7.25), 1.15, gz(7.80)) },
    { text: 'LIVING & DINING', sub: '27.4 sqm · 3-Pane W1', pos: new THREE.Vector3(gx(6.65), 1.15, gz(11.10)) },
    { text: 'KITCHEN', sub: `${kitSub} · Dish Rack`, pos: new THREE.Vector3(gx(1.55), 1.15, gz(8.05)) },
    { text: 'BREW & DINING', sub: brewSub, pos: new THREE.Vector3(gx(3.75), 1.15, gz(7.60)) },
    { text: 'SERVICE YARD', sub: '3.1 sqm · Stacked W/D', pos: new THREE.Vector3(gx(1.35), 1.15, gz(5.72)) },
    { text: 'BOMB SHELTER', sub: '2.80 × 1.75m · Right Door', pos: new THREE.Vector3(gx(2.98), 1.15, gz(12.02)) },
    { text: 'MAIN BATH', sub: '3.9 sqm · Ensuite', pos: new THREE.Vector3(gx(3.52), 1.15, gz(3.05)) },
    { text: 'COMMON BATH', sub: '3.2 sqm', pos: new THREE.Vector3(gx(3.52), 1.15, gz(5.15)) },
  ];

  return {
    builder: sb,
    root: sb.root,
    fanRotors: sb.fanRotors,
    floorMeshes: sb.floorMeshes,
    wallSegments: sb.wallSegments,
    roomLabels,
  };
}
