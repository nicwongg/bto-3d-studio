// =========================================================================
// RAIL GREEN @ CCK — 4-ROOM HDB BTO (95 sqm · 12.90m × 8.95m)
// Privacy-safe public architectural constants, themes & camera presets
// =========================================================================

export const W = 8.95;
export const L = 12.90;
export const gx = (x) => x - W / 2;
export const gz = (z) => z - L / 2;
export const lx = (x) => x + W / 2;
export const lz = (z) => z + L / 2;

export const X = {
  WEST: 0.00,
  AC_W: 1.575,
  FOYER_W: 1.575,
  BATH_W: 2.55,
  KIT_E: 2.55,
  HS_E: 4.375,
  COR_W: 4.55,
  COR_E: 5.50,
  EAST: 8.95,
};

export const Z = {
  NORTH: 0.00,
  BATH1_N: 1.975,
  MB_B2: 3.30,
  BATH12: 4.175,
  SY_N: 4.65,
  SY_PARAPET: 5.08,
  BATH2_S: 6.125,
  B2_B3: 6.30,
  SY_KIT: 6.50,
  B3_LIV: 9.25,
  KIT_S: 9.45,
  HS_N: 11.15,
  SOUTH: 12.90,
};

export function createInitialState() {
  return {
    preset: 'flex_3br',
    bed2Wall: 'solid',       // 'solid' (Her WFH Room) | 'walkin' (Walk-In Wardrobe)
    kitchenMode: 'island',   // 'island' | 'galley' | 'open' | 'glass'
    diningStyle: 'timber',   // 'timber' (Extendable Oak) | 'round' (Round <-> Oval) | 'stone' (Sintered Stone)
    diningOrient: 'ew',      // 'ew' (East-West) | 'ns' (North-South)
    diningPlace: 'center',   // 'center' (Center / Island) | 'wall' (Against Study Wall)
    diningExpanded: false,   // false (Compact 4-Pax) | true (Expanded 6-8 Pax)
    brewMode: 'drybar',      // 'drybar' | 'peninsula' | 'living_niche'
    concealHS: true,
    showFans: true,
    spinFans: true,
    interiorLights: true,
    lightStyle: 'fan_minimal', // 'fan_minimal' | 'track' | 'cove' | 'recessed'
    dualLivingAC: false,
    showStructural: false,
    style: 'japandi',
    wallHeightMode: 'cut',   // 'low' | 'cut' | 'full'
    sunVal: 18,
    showShadows: true,
    showLabels: false,
    isBare: false,
    walkMode: false,
  };
}

export const PRESETS = {
  flex_3br: {
    name: 'Standard',
    note: 'Zero hacking: solid-walled His WFH (standing desk, dual 27" monitors on arms, MacBook Pro, inner-corner PC & Aeron) + Her lilac-accented WFH (standing desk, 32" monitor, MacBook Air & Mineral Aeron), L + Peninsula kitchen with cooker hood, and Coffee/Matcha Dry Bar.',
    bed2Wall: 'solid',
    kitchenMode: 'island',
    brewMode: 'drybar',
    concealHS: true,
    showStructural: false,
    isBare: false,
  },
  master_suite: {
    name: 'Master Suite',
    note: 'Merges Bedroom 2 into Main Bedroom as a hotel-style walk-in wardrobe & vanity, while keeping Bedroom 3 solid-walled as His WFH room.',
    bed2Wall: 'walkin',
    kitchenMode: 'island',
    brewMode: 'drybar',
    concealHS: true,
    showStructural: false,
    isBare: false,
  },
  galley_wfh: {
    name: 'Parallel Galley',
    note: 'Zero hacking: vented Parallel Galley kitchen (West-wall sink, dish rack & induction hob with cooker hood vented to Service Yard; East-spine freestanding fridge & dry serving counter) plus Bath-2-plumbed Coffee/Matcha Dry Bar.',
    bed2Wall: 'solid',
    kitchenMode: 'galley',
    brewMode: 'drybar',
    concealHS: true,
    showStructural: false,
    isBare: false,
  },
  bare: {
    name: 'Bare BTO Handover',
    note: 'No-OCS HDB handover condition: bare cement screed floors, zero bedroom doors, standard bathroom bi-fold doors & sanitary fittings, open-air drying ledge, and red-highlighted structural walls.',
    bed2Wall: 'solid',
    kitchenMode: 'open',
    brewMode: 'peninsula',
    concealHS: false,
    showStructural: true,
    isBare: true,
  },
};

export const PALETTES = {
  japandi: {
    name: 'Japandi Color Pop',
    wall: 0xf4eee4,
    wallTrim: 0xddd4c6,
    floorTex: 'wood_honey',
    wetTex: 'terrazzo',
    wood: 0xc2925e,
    woodDark: 0x765434,
    cabinet: 0xeae2d4,
    kitLower: 0x9cb19a,
    counter: 0xf5f1ea,
    sofa: 0xefe9dd,
    rug: 0xded5c5,
    bed: 0xf4efe6,
    pop1: 0xd06b49, // Terracotta
    pop2: 0x739c80, // Matcha Sage
    pop3: 0xd9a841, // Ochre
    pop4: 0x5c7c94, // Slate Blue
    metal: 0x262629,
    brass: 0xc7a258,
  },
  muji: {
    name: 'Muji / Scandi',
    wall: 0xf7f5f0,
    wallTrim: 0xe3e0d8,
    floorTex: 'wood_birch',
    wetTex: 'tile',
    wood: 0xd2b386,
    woodDark: 0x91734d,
    cabinet: 0xf4f1ea,
    kitLower: 0xe4dfd4,
    counter: 0xfaf9f5,
    sofa: 0xe8e5de,
    rug: 0xdad6cd,
    bed: 0xf7f6f2,
    pop1: 0x8ea393,
    pop2: 0x798ea3,
    pop3: 0xc9b489,
    pop4: 0xb68d71,
    metal: 0x3b3d40,
    brass: 0xc2a86e,
  },
  luxury: {
    name: 'Modern Luxury',
    wall: 0xeae6e0,
    wallTrim: 0xd1cbc1,
    floorTex: 'marble',
    wetTex: 'marble',
    wood: 0x5c4230,
    woodDark: 0x38271c,
    cabinet: 0xdbd4ca,
    kitLower: 0x3a3d42,
    counter: 0xf6f4f0,
    sofa: 0xe3ddd3,
    rug: 0xc8c1b6,
    bed: 0xf1ece5,
    pop1: 0x9e7d47,
    pop2: 0x4b6359,
    pop3: 0x7b5643,
    pop4: 0x3f4e63,
    metal: 0x1b1c1f,
    brass: 0xd4b26a,
  },
  wabisabi: {
    name: 'Wabi-Sabi',
    wall: 0xe5dccf,
    wallTrim: 0xcfc4b3,
    floorTex: 'microcement',
    wetTex: 'microcement',
    wood: 0x9b7c5b,
    woodDark: 0x624b35,
    cabinet: 0xdcd2c2,
    kitLower: 0xc8bba8,
    counter: 0xe8dfd1,
    sofa: 0xe3d8c7,
    rug: 0xcdc0ac,
    bed: 0xebe3d5,
    pop1: 0xb06a4d,
    pop2: 0x80876f,
    pop3: 0xba9560,
    pop4: 0x7e766b,
    metal: 0x34312d,
    brass: 0xa88a55,
  },
  mcm: {
    name: 'Mid-Century Modern',
    wall: 0xf2ece0,
    wallTrim: 0xd9cfbe,
    floorTex: 'wood_teak',
    wetTex: 'terrazzo',
    wood: 0xa66535,
    woodDark: 0x683c1c,
    cabinet: 0xe7decb,
    kitLower: 0x3f6e62,
    counter: 0xf4efe6,
    sofa: 0xba653b,
    rug: 0xdcd3c0,
    bed: 0xf3eee3,
    pop1: 0xd49d35,
    pop2: 0x3b6e61,
    pop3: 0xc85d3d,
    pop4: 0x456b86,
    metal: 0x222224,
    brass: 0xd1a447,
  },
  industrial: {
    name: 'Urban Industrial',
    wall: 0xdad8d4,
    wallTrim: 0xb8b5af,
    floorTex: 'concrete',
    wetTex: 'concrete',
    wood: 0x765439,
    woodDark: 0x4a3423,
    cabinet: 0x3f4348,
    kitLower: 0x2d3035,
    counter: 0xe0deda,
    sofa: 0x9e633c,
    rug: 0xb5b0a8,
    bed: 0xe6e3de,
    pop1: 0xb85a3a,
    pop2: 0x5c7265,
    pop3: 0xc69542,
    pop4: 0x50677a,
    metal: 0x16171a,
    brass: 0xb68e4a,
  },
};

// Orbit camera presets (target + spherical yaw/pitch/distance + interior wide-angle FOV!)
export const CAM_PRESETS = {
  dollhouse: { yaw: 0.62, pitch: 0.78, dist: 16.6, tx: 0.1, ty: 0.35, tz: 0.2, fov: 42 },
  top:       { yaw: 0.001, pitch: 1.54, dist: 21.5, tx: 0.0, ty: 0.0, tz: 0.0, fov: 42 },
  living:    { yaw: -2.42, pitch: 0.14, dist: 3.85, tx: 1.88, ty: 1.38, tz: 5.10, fov: 46 },
  kitchen:   { yaw: 0.92, pitch: 0.48, dist: 5.3, tx: -2.55, ty: 0.80, tz: 1.48, fov: 44 },
  dining:    { yaw: 0.446, pitch: 0.493, dist: 2.90, tx: -0.325, ty: 0.78, tz: 1.70, fov: 54 },
  brew:      { yaw: 0.28, pitch: 0.28, dist: 3.80, tx: -0.92, ty: 1.22, tz: 0.08, fov: 44 },
  brew_pen:  { yaw: 1.05, pitch: 0.44, dist: 3.65, tx: -1.55, ty: 0.72, tz: 2.35, fov: 44 },
  brew_liv:  { yaw: 1.95, pitch: 0.36, dist: 2.85, tx: 0.55, ty: 0.76, tz: 5.45, fov: 46 },
  bathyard:  { yaw: 2.42, pitch: 0.84, dist: 6.8, tx: -1.90, ty: 0.55, tz: -1.85, fov: 42 },
  // Strictly inside each room with 56 deg architectural interior lens -> unobstructed in BOTH Full 2.6m & Cutaway!
  his_wfh:   { yaw: 2.473, pitch: 0.386, dist: 2.92, tx: 2.505, ty: 0.82, tz: 2.23, fov: 56 },
  her_wfh:   { yaw: -0.761, pitch: 0.376, dist: 2.75, tx: 3.185, ty: 0.86, tz: -2.35, fov: 56 },
  study:     { yaw: 2.473, pitch: 0.386, dist: 2.92, tx: 2.505, ty: 0.82, tz: 2.23, fov: 56 },
  master:    { yaw: -0.884, pitch: 0.347, dist: 3.12, tx: 2.645, ty: 0.86, tz: -5.27, fov: 56 },
};

// First-person eye-level walk spawns (local X, local Z, yawRad looking toward focal point)
// Yaw convention in Walk Mode: 0 looks toward -Z (North), PI looks toward +Z (South), -PI/2 looks +X (East), +PI/2 looks -X (West)
export const WALK_SPOTS = {
  dollhouse: { lx: 3.70, lz: 10.15, yaw: -2.18, pitch: -0.04, label: 'Foyer & Living' },
  living:    { lx: 4.55, lz: 9.75,  yaw: -2.45, pitch: -0.02, label: 'Living Room' },
  kitchen:   { lx: 1.55, lz: 9.15,  yaw: 0.10,  pitch: -0.06, label: 'Kitchen' },
  dining:    { lx: 5.05, lz: 10.10, yaw: 0.42,  pitch: -0.08, label: 'Dining Zone' },
  brew:      { lx: 3.65, lz: 8.98,  yaw: 0.04,  pitch: -0.06, label: 'Dining & Brew Bar' },
  bathyard:  { lx: 4.88, lz: 5.45,  yaw: 1.52,  pitch: -0.08, label: 'Common Bath' },
  his_wfh:   { lx: 8.10, lz: 6.95,  yaw: 2.42,  pitch: -0.06, label: 'His WFH Room' },
  her_wfh:   { lx: 6.08, lz: 5.72,  yaw: -0.78, pitch: -0.06, label: 'Her WFH Room' },
  study:     { lx: 8.10, lz: 6.95,  yaw: 2.42,  pitch: -0.06, label: 'His WFH Room' },
  master:    { lx: 5.05, lz: 2.88,  yaw: -0.88, pitch: -0.04, label: 'Main Bedroom' },
  top:       { lx: 3.70, lz: 10.15, yaw: -2.18, pitch: -0.04, label: 'Foyer & Living' },
};
