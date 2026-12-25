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
  addHermanMillerAeron,
  addWorkstationPC,
  addHisStandingDesk,
  addHerStandingDesk,
} from './furniture.js';

// =========================================================================
// BUILD RAIL GREEN 4-ROOM HDB BTO (95 sqm · 12.90m × 8.95m · No OCS)
// Fully interactive across Tier 1 (Doors/Fridge/Lids/Desks), Tier 2 (Seats) & Tier 3 (Appliances)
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
  backdropMesh.userData.ignoreRaycast = true;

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
  if (state.wallHeightMode === 'full') {
    const ceilMat = sb.getMaterial({ col: 0xf6f3ee, tex: 'plaster', rough: 0.90, envMapIntensity: 0.45, repeatX: 3, repeatY: 4 });
    const addCeil = (x0, z0, x1, z1) => {
      const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
      geo.rotateX(Math.PI / 2);
      const m = sb.addMesh(geo, ceilMat, { castShadow: false, receiveShadow: true, name: 'interior_ceiling' });
      m.position.set(gx((x0 + x1) * 0.5), 2.595, gz((z0 + z1) * 0.5));
    };
    addCeil(X.COR_W, Z.NORTH, X.EAST, Z.SOUTH);
    addCeil(X.BATH_W, Z.BATH1_N, X.COR_W, Z.HS_N);
    addCeil(X.WEST, Z.SY_PARAPET, X.BATH_W, Z.KIT_S);
    addCeil(X.FOYER_W, Z.KIT_S, X.COR_W, Z.HS_N);
  }

  // --- 3. EXTERIOR & STRUCTURAL WALLS (ZERO GAPS!) ---
  sb.wall(X.COR_W, Z.NORTH, X.EAST, Z.NORTH, { structural: true });
  const eastPiers = [[Z.NORTH, 0.45], [2.85, 3.85], [5.75, 6.85], [8.75, 9.75], [12.45, Z.SOUTH]];
  for (const [za, zb] of eastPiers) sb.wall(X.EAST, za, X.EAST, zb, { structural: true });
  for (const zGrid of [Z.MB_B2, Z.B2_B3, Z.B3_LIV]) {
    sb.wall(8.48, zGrid, X.EAST, zGrid, { structural: true, thick: 0.16, extend: 0.04 });
  }
  const eastWins = [
    { za: 0.45, zb: 2.85, panes: 3 },
    { za: 3.85, zb: 5.75, panes: 2 },
    { za: 6.85, zb: 8.75, panes: 2 },
    { za: 9.75, zb: 12.45, panes: 3 },
  ];
  for (const w of eastWins) sb.windowWall(X.EAST, w.za, X.EAST, w.zb, 0.52, 2.28, pal.metal, w.panes);

  if (!bare) {
    addSheerCurtain(sb, X.EAST - 0.15, 9.48, 9.88, wallCap);
    addSheerCurtain(sb, X.EAST - 0.15, 12.32, 12.68, wallCap);
    addSheerCurtain(sb, X.EAST - 0.15, 0.34, 0.72, wallCap);
    addSheerCurtain(sb, X.EAST - 0.15, 2.72, 3.08, wallCap);
  }

  sb.wall(X.HS_E, Z.SOUTH, 5.50, Z.SOUTH, { structural: true });
  sb.wall(5.50, Z.SOUTH, X.EAST, Z.SOUTH, { structural: true, thick: 0.18 });

  // Household Shelter (2.80m × 1.75m, Interactive Right-Side Blast Door swinging North into Foyer!)
  sb.wall(X.FOYER_W, Z.SOUTH, X.HS_E, Z.SOUTH, { structural: true, thick: 0.22 });
  sb.wall(X.FOYER_W, Z.HS_N, X.FOYER_W, Z.SOUTH, { structural: true, thick: 0.22 });
  sb.wall(X.HS_E, Z.HS_N, X.HS_E, Z.SOUTH, { structural: true, thick: 0.22 });
  sb.wall(X.FOYER_W, Z.HS_N, 3.25, Z.HS_N, { structural: true, thick: 0.22 });
  sb.wall(4.08, Z.HS_N, X.HS_E, Z.HS_N, { structural: true, thick: 0.22 });
  sb.wall(3.25, Z.HS_N, 4.08, Z.HS_N, { structural: true, thick: 0.22, y0: 2.10, y1: 2.60, extend: 0.02 });

  if (state.concealHS && !bare) {
    sb.furn(X.FOYER_W + 0.12, 0, Z.HS_N - 0.18, 3.24, wallCap, Z.HS_N - 0.09, { tex: 'fluted', topTex: null, col: pal.wood, topCol: pal.woodDark, rough: 0.46, uvScale: 1.4 });
    sb.furn(4.13, 0, Z.HS_N - 0.18, X.HS_E + 0.18, wallCap, Z.HS_N - 0.09, { tex: 'fluted', topTex: null, col: pal.wood, topCol: pal.woodDark, rough: 0.46, uvScale: 1.4 });
    sb.furn(X.HS_E + 0.10, 0, Z.HS_N - 0.18, X.HS_E + 0.19, wallCap, Z.SOUTH - 0.10, { tex: 'fluted', topTex: null, col: pal.wood, topCol: pal.woodDark, rough: 0.46, uvScale: 1.4 });
    if (state.interiorLights && state.wallHeightMode !== 'low') {
      sb.furn(X.HS_E + 0.175, 0.06, Z.HS_N - 0.19, X.HS_E + 0.20, wallCap - 0.04, Z.HS_N - 0.165, { col: 0xffe0a3, emis: 1.8, castShadow: false });
    }
    // Interactive Concealed Fluted-Oak Bomb Shelter Door (right-side hinge at x=4.08, clean shadow reveal clear of right panel!)
    sb.hingedDoor({
      id: 'door_shelter',
      label: 'Bomb Shelter Door (Concealed)',
      hingeX: 4.08,
      hingeZ: Z.HS_N - 0.16,
      freeX: 3.25,
      freeZ: Z.HS_N - 0.16,
      h: wallCap,
      col: pal.wood,
      tex: 'fluted',
      thick: 0.056,
      openAngle: -1.45,
      handleCol: pal.brass,
    });
  } else {
    sb.hingedDoor({
      id: 'door_shelter',
      label: 'Bomb Shelter Blast Door',
      hingeX: 4.08,
      hingeZ: Z.HS_N,
      freeX: 3.25,
      freeZ: Z.HS_N,
      h: 2.10,
      col: 0xccccca,
      tex: null,
      thick: 0.08,
      openAngle: -1.45,
      handleCol: 0x383a3e,
    });
  }

  // Main Entrance Wall + Interactive Fire-Rated Timber Door (hinges South, swings inward East clear of Shoe Bench!)
  sb.wall(X.FOYER_W, Z.KIT_S, X.FOYER_W, 10.02, { structural: true });
  sb.wall(X.FOYER_W, 10.96, X.FOYER_W, Z.HS_N, { structural: true });
  sb.wall(X.FOYER_W, 10.02, X.FOYER_W, 10.96, { structural: true, y0: 2.15, y1: 2.60, extend: 0.02 });
  sb.hingedDoor({
    id: 'door_main',
    label: 'Main Entrance Door',
    hingeX: X.FOYER_W + 0.05,
    hingeZ: 10.96,
    freeX: X.FOYER_W + 0.05,
    freeZ: 10.02,
    h: doorH,
    col: bare ? 0x9c7352 : pal.woodDark,
    openAngle: -1.45, // Swings East into Foyer hugging Bomb Shelter wall, 100% clear of Shoe Bench!
    handleCol: pal.brass,
  });

  // Kitchen Exterior Solid Walls
  sb.wall(X.WEST, Z.KIT_S, X.KIT_E, Z.KIT_S, { structural: true });
  sb.wall(X.WEST, Z.SY_KIT, X.WEST, Z.KIT_S, { structural: true });

  // Service Yard: Open-Air Parapet + Exterior 5-Pole Drying Rack
  sb.wall(X.WEST, Z.SY_N, X.WEST, Z.SY_KIT, { structural: true });
  sb.wall(X.BATH_W, Z.SY_N, X.BATH_W, Z.SY_KIT, { structural: true, thick: 0.14 });
  sb.wall(X.WEST, Z.SY_N, X.BATH_W, Z.SY_N, { structural: true, y0: -0.04, y1: 0.12, thick: 0.12 });
  sb.wall(X.WEST + 0.06, Z.SY_PARAPET, X.BATH_W - 0.06, Z.SY_PARAPET, { structural: false, y0: 0, y1: 1.02, extend: 0.02 });
  if (state.wallHeightMode !== 'low') {
    sb.furn(X.WEST + 0.06, 1.01, Z.SY_PARAPET - 0.105, X.BATH_W - 0.06, 1.045, Z.SY_PARAPET + 0.105, { col: 0xf4f2ee, rough: 0.45 });
  }
  addClothesDryingRack(sb, pal, bare);

  // Kitchen <-> Service Yard Glazed Partition + Interactive Hinged Glass Door!
  const yardFrame = 0x242629;
  sb.glassWall(0.08, Z.SY_KIT, 0.82, Z.SY_KIT, 0.0, 2.15, yardFrame, 1);
  sb.glassWall(1.76, Z.SY_KIT, 2.48, Z.SY_KIT, 0.0, 2.15, yardFrame, 1);
  if (state.wallHeightMode !== 'low') {
    sb.furn(0.82, Math.min(2.12, wallCap - 0.03), Z.SY_KIT - 0.025, 1.76, Math.min(2.15, wallCap), Z.SY_KIT + 0.025, { col: yardFrame, rough: 0.34, metal: 0.65 });
    sb.hingedDoor({
      id: 'door_yard',
      label: 'Service Yard Glass Door',
      hingeX: 1.74,
      hingeZ: Z.SY_KIT,
      freeX: 0.84,
      freeZ: Z.SY_KIT,
      h: Math.min(2.12, wallCap),
      isGlass: true,
      frameCol: yardFrame,
      openAngle: -1.48, // Swings North into Service Yard
      initiallyOpen: true, // Starts neatly open so the walk path to yard stays inviting!
    });
  }
  if (state.wallHeightMode === 'full') {
    sb.wall(X.WEST, Z.SY_KIT, X.BATH_W, Z.SY_KIT, { structural: false, y0: 2.15, y1: 2.60, thick: 0.14 });
  }

  // Bathrooms, Interactive Singapore HDB Bi-Fold Toilet Doors & Air-Con Ledge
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
  sb.bifoldDoor({
    id: 'door_bath_main',
    label: 'Main Bath Bi-Fold Door',
    hingeX: X.COR_W,
    hingeZ: 3.40,
    freeZ: 2.66,
    h: doorH,
    frameCol: bare ? 0x8e949c : pal.metal,
    panelCol: bare ? 0xe4e3de : pal.cabinet,
    handleCol: pal.brass,
    foldInwardWest: true, // Folds cleanly 37cm inward West: clear of shower glass, vanity & corridor doors!
  });

  sb.wall(X.COR_W, Z.BATH12, X.COR_W, 5.26, { structural: false });
  sb.wall(X.COR_W, 5.98, X.COR_W, Z.BATH2_S, { structural: false });
  sb.wall(X.COR_W, 5.26, X.COR_W, 5.98, { structural: false, y0: 2.15, y1: 2.60, extend: 0.02 });
  sb.bifoldDoor({
    id: 'door_bath_common',
    label: 'Common Bath Bi-Fold Door',
    hingeX: X.COR_W,
    hingeZ: 5.98,
    freeZ: 5.26,
    h: doorH,
    frameCol: bare ? 0x8e949c : pal.metal,
    panelCol: bare ? 0xe4e3de : pal.cabinet,
    handleCol: pal.brass,
    foldInwardWest: true, // Folds cleanly 36cm inward West: clear of WC, vanity & corridor doors!
  });

  sb.glassWall(X.AC_W, Z.BATH1_N, X.AC_W, Z.BATH12, 0.0, 1.05, yardFrame, 2);
  sb.glassWall(X.AC_W, Z.BATH1_N, X.BATH_W, Z.BATH1_N, 0.0, 1.05, yardFrame, 1);
  addOutdoorACUnit(sb);

  // --- 4. INTERNAL BEDROOM & WFH ROOM WALLS & INTERACTIVE FULL-HEIGHT DOORS ---
  if (state.bed2Wall === 'solid') {
    sb.wall(X.COR_E, Z.MB_B2, 8.48, Z.MB_B2, { structural: false });
    sb.wall(X.COR_E, Z.MB_B2, X.COR_E, 5.26, { structural: false });
    sb.wall(X.COR_E, 6.10, X.COR_E, Z.B2_B3, { structural: false });
    if (!bare) {
      sb.hingedDoor({
        id: 'door_master',
        label: 'Main Bedroom Door',
        hingeX: X.COR_E - 0.07,
        hingeZ: Z.BATH12,
        freeX: X.COR_W + 0.07,
        freeZ: Z.BATH12,
        h: fullDoorH,
        col: pal.wood,
        openAngle: -1.45, // Swings North into Master hallway, clear of inward-folding Main Bath door!
      });
      sb.hingedDoor({
        id: 'door_bed2',
        label: 'Her WFH Room Door',
        hingeX: X.COR_E,
        hingeZ: 6.10,
        freeX: X.COR_E,
        freeZ: 5.26,
        h: fullDoorH,
        col: pal.wood,
        openAngle: -1.45, // Swings East into Her WFH Room: 8cm clear of South AC trunking & 12cm clear of wardrobe!
      });
    } else {
      sb.wall(X.COR_E, 5.26, X.COR_E, 6.10, { structural: false, y0: 2.15, y1: 2.60, extend: 0.02 });
    }
  } else {
    sb.wall(X.COR_E, Z.MB_B2, X.COR_E, Z.B2_B3, { structural: false });
    if (!bare) {
      sb.hingedDoor({
        id: 'door_master',
        label: 'Master Suite Door',
        hingeX: X.COR_E - 0.07,
        hingeZ: Z.B2_B3,
        freeX: X.COR_W + 0.07,
        freeZ: Z.B2_B3,
        h: fullDoorH,
        col: pal.wood,
        openAngle: -1.45,
      });
    }
  }

  sb.wall(X.COR_E, Z.B2_B3, 8.48, Z.B2_B3, { structural: false });

  // Solid His WFH Room <-> Living Room Partition Wall (always solid, zero glass!)
  sb.wall(X.COR_E, Z.B3_LIV, 8.48, Z.B3_LIV, { structural: false });
  sb.wall(X.COR_E, Z.B2_B3, X.COR_E, 6.50, { structural: false });
  sb.wall(X.COR_E, 7.34, X.COR_E, Z.B3_LIV, { structural: false });
  if (!bare) {
    sb.hingedDoor({
      id: 'door_study',
      label: 'His WFH Room Door',
      hingeX: X.COR_E,
      hingeZ: 6.50,
      freeX: X.COR_E,
      freeZ: 7.34,
      h: fullDoorH,
      col: pal.wood,
      openAngle: 1.45, // Swings East into His WFH Room: 8cm clear of North AC trunking & 24cm clear of credenza!
    });
    if (state.wallHeightMode !== 'low') {
      const artTop = Math.min(2.02, wallCap - 0.08);
      if (artTop > 1.25) {
        sb.furn(6.18, 1.12, Z.B3_LIV + 0.06, 7.62, artTop, Z.B3_LIV + 0.095, { tex: 'veneer', topTex: null, col: pal.wood, rough: 0.44 });
        sb.furn(6.24, 1.18, Z.B3_LIV + 0.09, 7.56, artTop - 0.06, Z.B3_LIV + 0.105, { tex: 'artwork', fitUV: true, col: 0xffffff, rough: 0.78 });
        const sconceOn = Boolean(state.interiorLights);
        const sconceBulbs = [];
        for (const sx of [5.90, 7.90]) {
          sb.furn(sx - 0.025, 1.24, Z.B3_LIV + 0.06, sx + 0.025, 1.32, Z.B3_LIV + 0.085, { col: pal.brass, rough: 0.22, metal: 0.90, castShadow: false });
          sb.furn(sx - 0.008, 1.27, Z.B3_LIV + 0.08, sx + 0.008, 1.29, Z.B3_LIV + 0.14, { col: pal.brass, rough: 0.22, metal: 0.90, castShadow: false });
          const bulb = sb.cylinder(sx, 1.28, Z.B3_LIV + 0.14, 1.44, 0.052, 0.036, 14, {
            col: sconceOn ? 0xfff3d9 : 0xe4dfd4, rough: 0.80, emis: sconceOn ? 1.45 : 0.0, emisCol: 0xffe4aa, castShadow: false, unique: true,
          });
          sconceBulbs.push(bulb);
        }
        sb.interactions.register({
          id: 'lamp_sconces',
          type: 'lamp',
          label: 'Sofa Wall Sconces',
          targets: sconceBulbs,
          on: sconceOn,
          onColor: 0xfff3d9,
          offColor: 0xe4dfd4,
          onEmissive: 0xffe4aa,
          onIntensity: 1.45,
        }, sconceBulbs);
      }
    }
  } else {
    sb.wall(X.COR_E, 6.50, X.COR_E, 7.34, { structural: false, y0: 2.15, y1: 2.60, extend: 0.02 });
  }

  // Interactive Glass Enclosed Kitchen Sliding Door (2 fixed flanks + sliding center panel!)
  if (state.kitchenMode === 'glass' && !bare) {
    sb.glassWall(X.KIT_E, Z.SY_KIT, X.KIT_E, 7.50, 0.0, 2.60, pal.metal, 1);
    sb.glassWall(X.KIT_E, 8.50, X.KIT_E, Z.KIT_S, 0.0, 2.60, pal.metal, 1);
    sb.slidingGlassDoor({
      id: 'door_kitchen_glass',
      label: 'Kitchen Sliding Glass Door',
      x: X.KIT_E,
      z0: 7.50,
      z1: 8.50,
      y0: 0,
      y1: 2.60,
      slideDeltaZ: -0.88,
      frameCol: pal.metal,
    });
  }

  // --- 5. BATHROOMS (Interactive Toilet Lids + WC Seats + Individual Mirror LEDs!) ---
  addToilet(sb, 3.12, 4.10, 'N', pal, 'main');
  addToilet(sb, 3.98, 4.25, 'S', pal, 'common');

  if (!bare) {
    // Main Bath
    sb.glassWall(2.62, 2.78, 3.72, 2.78, 0.0, 2.05, pal.metal, 1);
    sb.meta.showerScreens.push({ bath: 'main', x0: 2.62, z0: 2.78, x1: 3.72, z1: 2.78 });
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
      const mOn = Boolean(state.interiorLights);
      const halo1 = sb.discZ(3.97, mY, 4.085, 0.28, 'N', { col: mOn ? 0xffe6a6 : 0xcfcfcb, emis: mOn ? 1.4 : 0.0, emisCol: 0xffe4a0, rough: 0.85, unique: true });
      const mir1 = sb.discZ(3.97, mY, 4.075, 0.25, 'N', { col: 0xdce7ef, rough: 0.04, metal: 0.95 });
      sb.interactions.register({
        id: 'lamp_mirror_main',
        type: 'lamp',
        label: 'Main Bath Mirror LED',
        targets: [halo1],
        on: mOn,
        onColor: 0xffe6a6,
        offColor: 0xcfcfcb,
        onEmissive: 0xffe4a0,
        onIntensity: 1.4,
      }, [mir1, halo1]);
    }

    // Common Bath
    sb.glassWall(3.50, 4.25, 3.50, 5.05, 0.0, 2.05, pal.metal, 1);
    sb.meta.showerScreens.push({ bath: 'common', x0: 3.50, z0: 4.25, x1: 3.50, z1: 5.05 });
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
      const mOn = Boolean(state.interiorLights);
      const halo2 = sb.discX(2.63, mY, 5.57, 0.28, 'E', { col: mOn ? 0xffe6a6 : 0xcfcfcb, emis: mOn ? 1.4 : 0.0, emisCol: 0xffe4a0, rough: 0.85, unique: true });
      const mir2 = sb.discX(2.64, mY, 5.57, 0.25, 'E', { col: 0xdce7ef, rough: 0.04, metal: 0.95 });
      sb.interactions.register({
        id: 'lamp_mirror_common',
        type: 'lamp',
        label: 'Common Bath Mirror LED',
        targets: [halo2],
        on: mOn,
        onColor: 0xffe6a6,
        offColor: 0xcfcfcb,
        onEmissive: 0xffe4a0,
        onIntensity: 1.4,
      }, [mir2, halo2]);
    }

    // --- 6. LIVING ROOM (Clickable OLED TV + Interactive L-Sofa/Chaise + Interactive Living AC!) ---
    sb.floor(5.20, 9.54, 8.32, 12.14, { tex: 'rug', col: pal.rug, y: 0.014, th: 0.014, rough: 0.94, uvScale: 0.9 });
    sb.floor(5.20, 11.98, 8.32, 12.14, { tex: 'rug', col: pal.pop1, y: 0.016, th: 0.014, rough: 0.94, uvScale: 0.9 });

    sb.furn(5.65, 0.18, 12.30, 8.35, 0.45, 12.76, { tex: 'fluted', topTex: null, col: pal.wood, rough: 0.44, uvScale: 1.5 });
    sb.pillBox(5.64, 0.445, 12.29, 8.36, 0.485, 12.77, { tex: 'quartz', col: pal.counter, r: 0.03, bevTop: 0.008, rough: 0.14, clearcoat: 0.35 });
    sb.contactAO(5.65, 12.30, 8.35, 12.76, 0.12);
    sb.pillBox(6.55, 0.485, 12.48, 7.45, 0.545, 12.62, { col: 0x222326, r: 0.022, bevTop: 0.008, rough: 0.40 });
    const tvTop = state.wallHeightMode === 'low' ? 0.45 : 1.52;
    if (tvTop > 0.72) {
      const tvFrame = sb.furn(6.22, 0.72, 12.70, 7.78, Math.min(1.54, tvTop), 12.76, { col: 0x121316, rough: 0.16, metal: 0.30 });
      const tvScreen = sb.furn(6.25, 0.75, 12.692, 7.75, Math.min(1.51, tvTop - 0.02), 12.702, {
        col: 0x101216, rough: 0.12, metal: 0.25, clearcoat: 0.90, unique: true, castShadow: false,
      });
      sb.interactions.register({
        id: 'tv_living',
        type: 'tv',
        label: '65" OLED TV (Ambient Mode)',
        targets: [tvScreen],
        on: false,
        onColor: 0x2e4a5e,
        offColor: 0x101216,
        onEmissive: 0x4b7fa0,
        onIntensity: 1.15,
      }, [tvFrame, tvScreen]);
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
    addAirconUnit(sb, 5.48, Z.SOUTH - 0.09, 'N', 1.08, pal, X.HS_E + 0.14, 'ac_living', 'Living Room Aircon');

    // --- 7. KITCHEN (4 FREESTANDING-FRIDGE LAYOUTS + OPENABLE FRENCH-DOOR FRIDGE + 2-TIER DISH RACK!) ---
    const westEndZ = state.kitchenMode === 'galley' ? 8.48 : 9.36;
    sb.furn(0.14, 0, 6.68, 0.68, 0.09, westEndZ - 0.04, { col: 0x242220, rough: 0.85 });
    sb.furn(0.10, 0.09, 6.64, 0.72, 0.845, 6.96, { tex: 'cab_doors', topTex: null, col: pal.kitLower, rough: 0.46, uvScale: 1.15 });
    sb.furn(0.10, 0.09, 7.68, 0.72, 0.845, westEndZ, { tex: 'cab_doors', topTex: null, col: pal.kitLower, rough: 0.46, uvScale: 1.15 });
    sb.furn(0.10, 0.09, 6.96, 0.72, 0.73, 7.68, { tex: 'cab_doors', topTex: null, col: pal.kitLower, rough: 0.46, uvScale: 1.15 });
    sb.furn(0.64, 0.73, 6.96, 0.72, 0.845, 7.68, { tex: 'cab_doors', topTex: null, col: pal.kitLower, rough: 0.46, uvScale: 1.15 });
    sb.furn(0.18, 0.73, 6.96, 0.64, 0.75, 7.68, { col: 0x9aa0a6, rough: 0.22, metal: 0.86, castShadow: false });
    sb.furn(0.16, 0.74, 6.96, 0.185, 0.85, 7.68, { col: 0x898f96, rough: 0.22, metal: 0.86, castShadow: false });
    sb.furn(0.625, 0.74, 6.96, 0.645, 0.85, 7.68, { col: 0x898f96, rough: 0.22, metal: 0.86, castShadow: false });
    sb.furn(0.18, 0.74, 6.955, 0.64, 0.85, 6.975, { col: 0x898f96, rough: 0.22, metal: 0.86, castShadow: false });
    sb.furn(0.18, 0.74, 7.665, 0.64, 0.85, 7.685, { col: 0x898f96, rough: 0.22, metal: 0.86, castShadow: false });
    sb.cylinder(0.41, 0.75, 7.32, 0.758, 0.045, 0.045, 14, { col: 0x26282c, rough: 0.28, metal: 0.82, castShadow: false });
    sb.furn(0.09, 0.845, 6.64, 0.73, 0.88, 6.96, { tex: 'quartz', topTex: 'quartz', col: pal.counter, rough: 0.14 });
    sb.furn(0.09, 0.845, 7.68, 0.73, 0.88, westEndZ, { tex: 'quartz', topTex: 'quartz', col: pal.counter, rough: 0.14 });
    sb.furn(0.09, 0.845, 6.96, 0.18, 0.88, 7.68, { tex: 'quartz', topTex: 'quartz', col: pal.counter, rough: 0.14 });
    sb.furn(0.64, 0.845, 6.96, 0.73, 0.88, 7.68, { tex: 'quartz', topTex: 'quartz', col: pal.counter, rough: 0.14 });
    addGooseneckFaucet(sb, 0.14, 7.32, 0.88, pal);
    sb.contactAO(0.10, 6.64, 0.72, westEndZ, 0.10);

    if (state.wallHeightMode !== 'low') {
      const splashTop = state.wallHeightMode === 'full' ? 1.82 : Math.min(1.58, wallCap - 0.02);
      sb.furn(0.08, 0.88, 6.64, 0.115, splashTop, westEndZ, { tex: 'quartz', col: pal.counter, rough: 0.20, castShadow: false });
      addAboveSinkDishRack(sb, 0.115, 6.96, 7.68, 1.30);
    }
    if (state.wallHeightMode === 'full') {
      sb.furn(0.10, 1.58, 6.66, 0.44, 2.48, 6.94, { tex: 'veneer', topTex: null, col: pal.wood, rough: 0.44 });
      sb.furn(0.10, 1.82, 6.94, 0.44, 2.48, 7.70, { tex: 'veneer', topTex: null, col: pal.wood, rough: 0.44 });
      sb.furn(0.10, 1.58, 7.70, 0.44, 2.48, westEndZ - 0.02, { tex: 'veneer', topTex: null, col: pal.wood, rough: 0.44 });
      sb.meta.sinkUpperCabY0 = 1.82;
      if (state.interiorLights) {
        sb.furn(0.36, 1.79, 6.96, 0.42, 1.82, 7.68, { col: 0xffe4a8, emis: 1.9, castShadow: false });
        sb.furn(0.36, 1.55, 7.74, 0.42, 1.58, westEndZ - 0.06, { col: 0xffe4a8, emis: 1.9, castShadow: false });
      }
    }

    if (state.kitchenMode === 'galley') {
      sb.cabinet(2.20, 6.64, 2.84, 8.38, 0.88, { col: pal.kitLower, topCol: pal.counter });
      sb.furn(2.84, 0, 6.64, 2.91, Math.min(1.16, wallCap), 8.38, { tex: 'fluted', topTex: 'veneer', col: pal.wood, topCol: pal.wood, rough: 0.44, uvScale: 1.5 });
      addInductionHob(sb, 2.28, 7.04, 2.74, 7.78, 0.88);
      // 6cm wall-hinge swing clearance from South structural wall (Z=9.36) so right-hand fridge leaf opens cleanly!
      addFreestandingFridge(sb, 0.10, 8.56, 0.82, 9.30, 'E', tallH);
    } else {
      const isIsland = state.kitchenMode === 'island';
      const stoveEnd = isIsland ? 1.80 : 1.72;
      sb.cabinet(0.72, 8.76, stoveEnd, 9.36, 0.88, { col: pal.kitLower, topCol: pal.counter });
      addInductionHob(sb, 0.88, 8.84, stoveEnd - 0.14, 9.28, 0.88);
      if (state.wallHeightMode !== 'low') {
        sb.furn(0.72, 0.88, 9.34, stoveEnd, Math.min(1.56, wallCap - 0.04), 9.38, { tex: 'quartz', col: pal.counter, rough: 0.20, castShadow: false });
      }
      if (state.wallHeightMode === 'full') {
        sb.furn(0.44, 1.58, 8.96, stoveEnd, 2.48, 9.36, { tex: 'veneer', topTex: null, col: pal.wood, rough: 0.44 });
        if (state.interiorLights) {
          sb.furn(0.50, 1.55, 9.04, stoveEnd - 0.04, 1.58, 9.10, { col: 0xffe4a8, emis: 1.9, castShadow: false });
        }
      }
      // Keep freestanding fridge 100% inside X.KIT_E (2.55) in Glass/Open modes & clear of Peninsula (2.78) in Island mode!
      const frX0 = isIsland ? 1.88 : 1.78;
      const frX1 = isIsland ? 2.64 : 2.46;
      addFreestandingFridge(sb, frX0, 8.65, frX1, 9.35, 'N', tallH);
    }

    // Dining Table, Peninsula & 4 Clickable Bentwood Chairs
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
    addDiningChair(sb, 3.66 + dcShift, 7.46, 'S', pal.pop1, pal, 'seat_dining_nw');
    addDiningChair(sb, 4.22 + dcShift, 7.46, 'S', pal.pop2, pal, 'seat_dining_ne');
    addDiningChair(sb, 3.66 + dcShift, 8.82, 'N', pal.pop2, pal, 'seat_dining_sw');
    addDiningChair(sb, 4.22 + dcShift, 8.82, 'N', pal.pop1, pal, 'seat_dining_se');

    // Individually Toggleable Akari Dining Pendant
    if (state.wallHeightMode === 'full') {
      const akOn = Boolean(state.interiorLights);
      const akMesh = sb.sphere(3.94 + dcShift, 2.14, 8.14, 0.21, 0.135, 0.21, {
        col: akOn ? 0xfff5e0 : 0xe8e3d8, rough: 0.90, emis: akOn ? 1.55 : 0.0, emisCol: 0xffe5b3, castShadow: false, unique: true,
      });
      sb.cylinder(3.94 + dcShift, 2.27, 8.14, 2.59, 0.007, 0.007, 8, { col: 0xd8d5ce, castShadow: false });
      sb.interactions.register({
        id: 'lamp_akari',
        type: 'lamp',
        label: 'Akari Dining Pendant',
        targets: [akMesh],
        on: akOn,
        onColor: 0xfff5e0,
        offColor: 0xe8e3d8,
        onEmissive: 0xffe5b3,
        onIntensity: 1.55,
      }, [akMesh]);
    }

    // --- 8. COFFEE / MATCHA BREW BAR, WATER FILTER & AUTONOMOUS ROBO-VAC ---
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
      addRoboVacDock(sb, bx0 + 0.26, 6.44, 'S');
      addWaterPurifier(sb, bx0 + 0.21, 6.38, 0.875, 'S');
      addMatchaSet(sb, (bx0 + bx1) * 0.50 + 0.02, 6.43, 0.875, 'S', pal);
      addPourOverSet(sb, bx1 - 0.28, 6.43, 0.875, 'S', pal);
      addBeanBagRack(sb, {
        cx: (bx0 + bx1) * 0.5 + 0.04, cz: 6.205, faceDir: 'S',
        length: (bx1 - bx0) - 0.18, mode: 'wallLedges', levels: [1.24, 1.48],
      }, pal);
    } else if (state.brewMode === 'peninsula') {
      addWaterPurifier(sb, 0.30, 7.88, 0.88, 'E');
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
      addWaterPurifier(sb, 0.30, 7.88, 0.88, 'E');
      const sx0 = state.concealHS ? (X.HS_E + 0.195) : (X.HS_E + 0.12);
      const sx1 = sx0 + 0.45;
      sb.cabinet(sx0, 11.18, sx1, 12.38, 0.84, { col: pal.wood, tex: 'fluted', topCol: pal.counter, uvScale: 1.5 });
      addPourOverSet(sb, sx0 + 0.24, 11.48, 0.84, 'E', pal);
      addMatchaSet(sb, sx0 + 0.24, 12.06, 0.84, 'E', pal);
      addBeanBagRack(sb, { cx: sx0, cz: 11.78, faceDir: 'E', length: 1.08, mode: 'wallLedges', levels: [1.24, 1.48] }, pal);
      addRoboVacDock(sb, 5.36, 12.56, 'N');
    }

    // Service Yard Interactive Stacked Washer + Heat-Pump Dryer
    addStackedWasherDryer(sb, pal);
    sb.lathe(0.36, 5.30, [[0.13, 0.0], [0.165, 0.28], [0.175, 0.56]], 18, { col: pal.wood, tex: 'rug', rough: 0.90 });

    // Clickable Foyer Shoe Bench!
    if (state.brewMode === 'peninsula') {
      sb.furn(1.84, 0.0, 9.56, 1.87, 0.49, 9.96, { tex: 'veneer', col: pal.wood, rough: 0.44 });
      sb.pillBox(1.84, 0.47, 9.56, 2.35, 0.51, 9.96, { tex: 'veneer', col: pal.wood, r: 0.015, rough: 0.38 });
      addRoboVacDock(sb, 2.10, 9.78, 'S');
      sb.cabinet(2.35, 9.58, 3.16, 9.94, 0.41, { col: pal.cabinet, tex: 'cab_doors' });
      const pad = sb.pillBox(2.37, 0.41, 9.59, 3.14, 0.495, 9.93, { col: pal.pop1, tex: 'boucle', r: 0.055, bevTop: 0.025, rough: 0.90 });
      sb.registerSeat({ id: 'seat_shoe_bench', label: 'Foyer Shoe Bench', note: 'Entryway View', localPos: [2.76, 9.80], seatHeight: 1.05, yaw: -2.55, pitch: -0.02 }, [pad]);
    } else {
      sb.cabinet(1.86, 9.58, 2.86, 9.94, 0.41, { col: pal.cabinet, tex: 'cab_doors' });
      const pad = sb.pillBox(1.88, 0.41, 9.59, 2.84, 0.495, 9.93, { col: pal.pop1, tex: 'boucle', r: 0.055, bevTop: 0.025, rough: 0.90 });
      sb.registerSeat({ id: 'seat_shoe_bench', label: 'Foyer Shoe Bench', note: 'Entryway View', localPos: [2.36, 9.80], seatHeight: 1.05, yaw: -2.55, pitch: -0.02 }, [pad]);
    }

    // --- 9. BEDROOM 3: HIS WFH ROOM (Inner-Corner PC + Standing Desk + Dual 27" Arms + MacBook Pro + Aeron!) ---
    addAirconUnit(sb, 7.36, Z.B2_B3 + 0.06, 'S', 0.88, pal, X.COR_E + 0.06, 'ac_study', 'His WFH Aircon');
    sb.floor(6.10, 7.12, 8.24, 8.32, { tex: 'rug', col: pal.rug, y: 0.012, th: 0.012, rough: 0.94 });
    // Desktop Workstation PC tucked snugly into the SW inner corner (clean 6-7cm airflow gaps off inner walls!)
    addWorkstationPC(sb, 5.80, 8.88, 'N', pal);
    // Motorized Electronic Standing Desk + Dual 27" Monitors on Dual Arms + MacBook Pro on Table
    addHisStandingDesk(sb, 7.12, 8.76, 'S', pal);
    // Iconic Graphite Herman Miller Aeron Chair centered directly facing the dual 27" monitors
    addHermanMillerAeron(sb, 7.26, 7.82, 'S', 'seat_wfh_his', {
      label: 'Herman Miller Aeron',
      note: 'His Dual-27" + MacBook Pro View',
      finish: 'graphite',
    });

    // Low fluted-oak storage credenza + ceramic lamp on North wall (keeps South wall 100% clear for standing height!)
    sb.cabinet(6.58, 6.40, 8.06, 6.80, 0.78, { col: pal.wood, tex: 'fluted', topCol: pal.counter, uvScale: 1.5 });
    addCeramicLamp(sb, 6.82, 0.78, 6.60, pal, 'lamp_his_study', 'His Study Lamp');

    // Cozy East window bench (clear of standing desk by 85cm)
    sb.cabinet(8.26, 6.46, 8.80, 7.56, 0.41, { col: pal.wood, tex: 'veneer' });
    const benchPad = sb.pillBox(8.27, 0.41, 6.48, 8.79, 0.50, 7.54, { col: pal.sofa, tex: 'boucle', r: 0.06, bevTop: 0.026, rough: 0.90 });
    const benchPillow = sb.sphere(8.52, 0.58, 6.66, 0.14, 0.12, 0.08, { col: pal.pop1, tex: 'boucle', rough: 0.92 });
    sb.registerSeat({ id: 'seat_study_bench', label: 'His Window Bench', note: 'Reading Nook View', localPos: [8.48, 7.02], seatHeight: 1.06, yaw: Math.PI / 2, pitch: -0.02 }, [benchPad, benchPillow]);

    // --- 10. BEDROOM 2: HER WFH ROOM (Soft Lilac Accents + Standing Desk + 32" + MacBook Air + Mineral Aeron) OR WALK-IN WARDROBE ---
    if (state.bed2Wall === 'walkin') {
      sb.furn(5.72, 0, 3.45, 6.32, tallH, 6.16, { tex: 'fluted', topTex: null, col: pal.cabinet, topCol: pal.wood, rough: 0.46 });
      sb.furn(6.32, 0, 5.56, 8.75, tallH, 6.16, { tex: 'cab_doors', topTex: null, col: pal.cabinet, topCol: pal.wood, rough: 0.46 });
      sb.cabinet(6.95, 4.15, 7.85, 4.95, 0.86, { col: pal.wood, tex: 'veneer', topCol: pal.counter });
      sb.pillBox(8.20, 0.72, 3.55, 8.78, 0.77, 4.95, { tex: 'veneer', col: pal.wood, r: 0.03, rough: 0.34 });
      const stool = sb.lathe(7.92, 4.25, [[0.18, 0.0], [0.20, 0.22], [0.20, 0.42], [0.16, 0.44]], 20, { col: pal.pop1, tex: 'boucle', rough: 0.90 });
      sb.registerSeat({ id: 'seat_walkin_stool', label: 'Walk-In Vanity Stool', note: 'Dressing Table View', localPos: [7.92, 4.25], seatHeight: 1.08, yaw: -Math.PI / 2, pitch: -0.04 }, [stool]);
    } else {
      // Soft designer lilac accent wall behind Her standing desk + woven lilac-oatmeal rug
      if (state.wallHeightMode !== 'low') {
        sb.furn(6.32, 0.01, Z.MB_B2 + 0.056, 8.84, wallCap - 0.01, Z.MB_B2 + 0.068, { col: 0xe6dcef, rough: 0.86, castShadow: false });
      }
      sb.floor(6.62, 4.24, 8.52, 5.58, { tex: 'rug', col: 0xddd3e7, y: 0.012, th: 0.012, rough: 0.94 });

      // Simple airy Electronic Standing Desk + Single 32" Monitor + MacBook Air along lilac North wall
      addHerStandingDesk(sb, 7.78, 3.79, 'N', pal);
      // Iconic Herman Miller Aeron (Mineral colorway) centered directly facing her 32" monitor
      addHermanMillerAeron(sb, 7.92, 4.64, 'N', 'seat_wfh_her', {
        label: 'Her Herman Miller Aeron',
        note: 'Her 32" Monitor + MacBook Air View',
        finish: 'mineral',
      });

      // Minimalist low credenza + ceramic lamp + lilac bud vase & framed abstract lilac art on South wall
      sb.cabinet(6.95, 5.82, 8.30, 6.18, 0.76, { col: pal.cabinet, tex: 'cab_doors', topCol: pal.counter });
      addCeramicLamp(sb, 7.22, 0.76, 6.00, { ...pal, pop3: 0xbda7d2 }, 'lamp_her_study', 'Her Study Lamp');
      // Glazed lilac ceramic bud vase + soft lavender stems + lilac hardcover books on credenza
      sb.lathe(7.92, 6.00, [[0.036, 0.76], [0.064, 0.83], [0.058, 0.90], [0.024, 0.95], [0.028, 0.98]], 18, { col: 0xb79ed0, rough: 0.24, clearcoat: 0.45 });
      for (const [dx, dz, ty] of [[-0.02, -0.01, 1.11], [0.015, 0.015, 1.14], [0.0, -0.02, 1.09]]) {
        sb.tube([[7.92, 0.97, 6.00], [7.92 + dx, ty, 6.00 + dz]], 0.004, 6, 6, { col: 0x6f7f68, rough: 0.8, castShadow: false });
        sb.sphere(7.92 + dx, ty + 0.022, 6.00 + dz, 0.013, 0.026, 0.013, { col: 0x9b7bb8, rough: 0.78, castShadow: false });
      }
      sb.pillBox(7.44, 0.76, 5.91, 7.72, 0.79, 6.09, { col: 0xcab8dc, r: 0.008, bevTop: 0.003, rough: 0.75 });
      sb.pillBox(7.46, 0.79, 5.92, 7.70, 0.815, 6.08, { col: 0xf4eff8, r: 0.008, bevTop: 0.003, rough: 0.78 });
      if (state.wallHeightMode !== 'low') {
        const herArtTop = Math.min(1.86, wallCap - 0.08);
        if (herArtTop > 1.24) {
          sb.furn(7.10, 1.10, Z.B2_B3 - 0.085, 8.16, herArtTop, Z.B2_B3 - 0.06, { tex: 'veneer', topTex: null, col: pal.wood, rough: 0.44 });
          sb.furn(7.15, 1.15, Z.B2_B3 - 0.092, 8.11, herArtTop - 0.05, Z.B2_B3 - 0.082, { col: 0xf4eff8, rough: 0.82, castShadow: false });
          sb.furn(7.24, 1.24, Z.B2_B3 - 0.096, 7.64, herArtTop - 0.14, Z.B2_B3 - 0.090, { col: 0xc5b0da, rough: 0.85, castShadow: false });
          sb.furn(7.68, 1.32, Z.B2_B3 - 0.096, 8.02, herArtTop - 0.22, Z.B2_B3 - 0.090, { col: 0xdfd3eb, rough: 0.85, castShadow: false });
        }
      }

      // Built-in West storage wardrobe + realistic 54cm cabinet door swinging cleanly into open walkway (zero desk clash!)
      sb.furn(5.72, 0, 3.42, 6.28, tallH, 5.14, { tex: 'cab_doors', topTex: null, col: pal.cabinet, topCol: pal.wood, rough: 0.46, uvScale: 0.9 });
      sb.hingedDoor({
        id: 'door_wardrobe_bed2',
        label: 'Her WFH Wardrobe Door',
        hingeX: 6.30,
        hingeZ: 4.98,
        freeX: 6.30,
        freeZ: 4.44,
        h: tallH,
        col: pal.cabinet,
        tex: 'cab_doors',
        thick: 0.032,
        openAngle: -1.50, // Swings East into open room center, 100% clear of Her standing desk & entry door!
        handleCol: pal.brass,
        isDoorGroup: false,
      });
      sb.contactAO(5.72, 3.42, 6.32, 5.14, 0.12);
      addAirconUnit(sb, 7.64, Z.B2_B3 - 0.06, 'N', 0.88, pal, X.COR_E + 0.06, 'ac_bed2', 'Her WFH Aircon');
    }

    // --- 11. MAIN BEDROOM ---
    sb.floor(5.85, 0.52, 8.55, 2.72, { tex: 'rug', col: pal.rug, y: 0.012, th: 0.012, rough: 0.94 });
    addSculptedBed(sb, 6.28, 0.14, 8.19, 2.28, pal, pal.pop1, { headPad: 0.46, headH: 0.96, accentPillows: true, seatId: 'seat_bed_master', seatLabel: 'Master King Bed' });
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
    addCeramicLamp(sb, 6.04, 0.48, 0.42, pal, 'lamp_master_l', 'Master Left Lamp');
    addCeramicLamp(sb, 8.38, 0.48, 0.42, pal, 'lamp_master_r', 'Master Right Lamp');

    if (state.bed2Wall === 'solid') {
      sb.furn(4.59, 0, 0.16, 5.16, tallH, 1.58, { tex: 'cab_doors', topTex: null, col: pal.cabinet, topCol: pal.wood, rough: 0.48, uvScale: 0.9 });
      sb.furn(4.59, 0, 1.58, 5.19, tallH, 2.12, { tex: 'fluted', topTex: null, col: pal.wood, topCol: pal.woodDark, rough: 0.46, uvScale: 1.5 });
      sb.hingedDoor({
        id: 'door_wardrobe_master',
        label: 'Master Wardrobe Door',
        hingeX: 5.17,
        hingeZ: 1.54,
        freeX: 5.17,
        freeZ: 1.00,
        h: tallH,
        col: pal.cabinet,
        tex: 'cab_doors',
        thick: 0.032,
        openAngle: -1.50, // Realistic 54cm cabinet leaf swinging cleanly into open walkway (40cm South of bedside table!)
        handleCol: pal.brass,
        isDoorGroup: false,
      });
      sb.contactAO(4.59, 0.16, 5.19, 2.12, 0.12);
      addAirconUnit(sb, 7.18, Z.MB_B2 - 0.06, 'N', 0.90, pal, X.COR_E + 0.06, 'ac_master', 'Main Bedroom Aircon');
    } else {
      sb.cabinet(4.60, 0.35, 5.14, 1.88, 0.78, { col: pal.wood, tex: 'fluted', topCol: pal.counter, uvScale: 1.5 });
      addAirconUnit(sb, 5.84, Z.NORTH + 0.09, 'S', 1.00, pal, X.COR_W + 0.09, 'ac_master', 'Master Suite Aircon');
    }

    // --- 12. OPTIONAL 2ND LIVING/DINING AIRCON (SYSTEM-5), SPINNING CEILING FANS & FAN-SAFE LIGHTS ---
    if (state.dualLivingAC) {
      if (state.wallHeightMode === 'full' || (state.wallHeightMode === 'cut' && state.brewMode !== 'drybar')) {
        addAirconUnit(sb, 3.60, Z.BATH2_S + 0.07, 'S', 0.90, pal, X.BATH_W + 0.08, 'ac_dining', 'Dining / Living 2nd Aircon');
      }
    }

    if (state.showFans && state.wallHeightMode === 'full') {
      addCeilingFan(sb, 6.86, 10.98, 0.66, pal, 0.28, 'fan_living', 'Living Room 52" Fan');
      addCeilingFan(sb, 7.22, 1.48,  0.56, pal, 0.62, 'fan_master', 'Main Bedroom 44" Fan');
      addCeilingFan(sb, 7.56, 4.78,  0.52, pal, 0.15, 'fan_bed2',   state.bed2Wall === 'walkin' ? 'Walk-In Wardrobe 42" Fan' : 'Her WFH 42" Fan');
      addCeilingFan(sb, 7.26, 7.72,  0.52, pal, 0.85, 'fan_study',  'His WFH 42" Fan');
    }

    if (state.wallHeightMode === 'full' && state.interiorLights) {
      const ls = state.lightStyle || 'fan_minimal';
      const fansOn = Boolean(state.showFans);

      // 1. Utility wet zones (centered cleanly away from shower glass screens!)
      if (ls === 'recessed') {
        addDownlight(sb, 3.68, 3.38, 'bath_main');
        addDownlight(sb, 3.82, 5.42, 'bath_common');
        addDownlight(sb, 1.40, 5.68, 'yard');
      } else {
        addFlushLamp(sb, 3.68, 3.38, 0.14, pal, false, 'bath_main');
        addFlushLamp(sb, 3.82, 5.42, 0.13, pal, false, 'bath_common');
        addLinearBatten(sb, 1.40, 5.38, 1.40, 5.98, 'yard');
      }

      // 2. Non-fan circulation & kitchen zones
      if (ls === 'track') {
        addTrackLight(sb, 1.48, 6.95, 1.48, 9.05, 3, 'kitchen');
        addTrackLight(sb, 5.05, 4.45, 5.05, 8.85, 4, 'corridor');
        addTrackLight(sb, 2.45, 10.35, 3.92, 10.35, 2, 'foyer');
      } else if (ls === 'recessed') {
        for (const [dx, dz, z] of [
          [1.48, 7.25, 'kitchen'], [1.48, 8.55, 'kitchen'],
          [5.05, 4.85, 'corridor'], [5.05, 6.85, 'corridor'], [5.05, 8.75, 'corridor'],
          [2.65, 10.35, 'foyer'], [3.85, 10.35, 'foyer'],
        ]) {
          addDownlight(sb, dx, dz, z);
        }
      } else {
        addLinearBatten(sb, 1.48, 7.40, 1.48, 8.65, 'kitchen');
        addFlushLamp(sb, 5.05, 5.30, 0.10, pal, false, 'corridor');
        addFlushLamp(sb, 5.05, 7.80, 0.10, pal, false, 'corridor');
        addFlushLamp(sb, 3.20, 10.35, 0.11, pal, false, 'foyer');
      }

      // 3. Indirect Wall-Wash Pelmets ('cove' mode — zero fan shadow!)
      if (ls === 'cove') {
        addWallCove(sb, 6.18, 12.74, 8.52, 12.74, pal, 'cove_living');
        addWallCove(sb, 6.45, 0.22,  8.70, 0.22,  pal, 'cove_master');
        addWallCove(sb, 2.25, 11.02, 4.05, 11.02, pal, 'cove_foyer');
      }

      // 4. Fan Rooms: ZERO dots or tracks near active fans; automatic fixtures when Fans OFF!
      if (!fansOn) {
        if (ls === 'track') {
          addTrackLight(sb, 5.45, 9.95, 5.45, 12.10, 3, 'living');
          addTrackLight(sb, 8.20, 9.95, 8.20, 12.10, 3, 'living');
          addFlushLamp(sb, 7.22, 1.48, 0.20, pal, true, 'master');
          addFlushLamp(sb, 7.56, 4.78, 0.18, pal, true, 'bed2');
          addFlushLamp(sb, 7.26, 7.72, 0.18, pal, true, 'study');
        } else if (ls === 'recessed') {
          const roomSpots = [
            [5.75, 10.15, 'living'], [7.95, 10.15, 'living'], [5.75, 11.85, 'living'], [7.95, 11.85, 'living'],
            [6.20, 0.85, 'master'],  [8.20, 0.85, 'master'],  [6.20, 2.35, 'master'],  [8.20, 2.35, 'master'],
            [6.85, 4.25, 'bed2'],    [8.25, 5.25, 'bed2'],
            [6.45, 7.15, 'study'],   [8.05, 8.25, 'study'],
          ];
          for (const [dx, dz, z] of roomSpots) addDownlight(sb, dx, dz, z);
        } else {
          addFlushLamp(sb, 6.86, 10.98, 0.25, pal, true, 'living');
          addFlushLamp(sb, 7.22, 1.48,  0.20, pal, true, 'master');
          addFlushLamp(sb, 7.56, 4.78,  0.18, pal, true, 'bed2');
          addFlushLamp(sb, 7.26, 7.72,  0.18, pal, true, 'study');
        }
      }
    }
  }

  const b2Title = bare ? 'BEDROOM 2' : (state.bed2Wall === 'walkin' ? 'WALK-IN WARDROBE' : 'HER WFH ROOM');
  const b2Sub = bare ? '9.0 sqm · 2-Pane W1' : (state.bed2Wall === 'walkin' ? '9.0 sqm · Vanity + Wardrobes' : '9.0 sqm · Lilac · 32" + MBA + Aeron');
  const b3Title = bare ? 'BEDROOM 3' : 'HIS WFH ROOM';
  const b3Sub = bare ? '9.0 sqm · 2-Pane W1' : '9.0 sqm · Dual 27" + Corner PC + Aeron';
  const kitSub = { island: 'L-Shape + Peninsula', galley: 'Parallel Galley', open: 'Open L-Shape', glass: 'Glass Enclosed' }[state.kitchenMode] || '7.3 sqm';
  const brewSub = { drybar: 'Coffee/Matcha + Robo-Vac', peninsula: 'Counter Brew + Foyer Vac', living_niche: 'Living Brew + TV Vac' }[state.brewMode] || '';

  const roomLabels = [
    { text: 'MAIN BEDROOM', sub: '12.4 sqm · 3-Pane W1', pos: new THREE.Vector3(gx(7.15), 1.15, gz(1.55)) },
    { text: b2Title, sub: b2Sub, pos: new THREE.Vector3(gx(7.25), 1.15, gz(4.80)) },
    { text: b3Title, sub: b3Sub, pos: new THREE.Vector3(gx(7.25), 1.15, gz(7.80)) },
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
    interactions: sb.interactions,
    meta: sb.meta,
    fanRotors: sb.fanRotors,
    floorMeshes: sb.floorMeshes,
    wallSegments: sb.wallSegments,
    roomLabels,
  };
}
