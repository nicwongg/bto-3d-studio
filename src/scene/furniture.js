import * as THREE from 'three';
import { X, Z, gx, gz } from './constants.js';

// =========================================================================
// SCULPTED THREE.JS FURNITURE, APPLIANCES, BREW BAR, AC, SPINNING FANS & LIGHTS
// =========================================================================

// Sculpted 3-Seat + Chaise Bouclé L-Sofa with Plush Rounded Cushions & Color-Pop Pillows
export function addSculptedSofa(sb, pal) {
  sb.contactAO(5.65, 9.52, 8.38, 10.64, 0.14);
  sb.contactAO(7.50, 10.60, 8.38, 11.72, 0.14);

  // Slim solid-oak plinth base & turned legs
  sb.pillBox(5.68, 0.12, 9.56, 8.34, 0.18, 10.52, { tex: 'veneer', col: pal.wood, r: 0.04, rough: 0.38 });
  sb.pillBox(7.52, 0.12, 10.50, 8.34, 0.18, 11.68, { tex: 'veneer', col: pal.wood, r: 0.04, rough: 0.38 });
  for (const [lx, lz] of [[5.78, 9.66], [5.78, 10.42], [8.22, 9.66], [8.22, 11.58], [7.62, 11.58]]) {
    sb.cylinder(lx, 0, lz, 0.13, 0.022, 0.03, 12, { col: pal.woodDark, rough: 0.42 });
  }

  // Deep plush bouclé seat cushions (3 distinct soft pillows + chaise cushion)
  sb.pillBox(5.76, 0.18, 9.72, 6.58, 0.43, 10.56, { tex: 'boucle', col: pal.sofa, r: 0.09, bevTop: 0.045, rough: 0.92 });
  sb.pillBox(6.60, 0.18, 9.72, 7.46, 0.43, 10.56, { tex: 'boucle', col: pal.sofa, r: 0.09, bevTop: 0.045, rough: 0.92 });
  sb.pillBox(7.48, 0.18, 9.72, 8.28, 0.43, 11.68, { tex: 'boucle', col: pal.sofa, r: 0.10, bevTop: 0.045, rough: 0.92 });

  // Wrap-around backrest & sculpted rounded armrests
  sb.pillBox(5.66, 0.18, 9.52, 8.36, 0.78, 9.76, { tex: 'boucle', col: pal.sofa, r: 0.08, bevTop: 0.04, rough: 0.92 });
  sb.pillBox(5.62, 0.18, 9.56, 5.82, 0.62, 10.52, { tex: 'boucle', col: pal.sofa, r: 0.075, bevTop: 0.04, rough: 0.92 });
  sb.pillBox(8.22, 0.18, 9.56, 8.40, 0.62, 10.95, { tex: 'boucle', col: pal.sofa, r: 0.075, bevTop: 0.04, rough: 0.92 });

  // Soft back cushions
  for (const [x0, x1] of [[5.84, 6.56], [6.62, 7.42], [7.48, 8.18]]) {
    sb.pillBox(x0, 0.41, 9.74, x1, 0.77, 9.96, { tex: 'boucle', col: pal.sofa, r: 0.08, bevTop: 0.045, rough: 0.93 });
  }

  // Draped matcha sage throw blanket across chaise footrest
  sb.pillBox(7.52, 0.425, 11.16, 8.26, 0.47, 11.64, { tex: 'linen', col: pal.pop2, r: 0.045, bevTop: 0.015, rough: 0.92 });

  // Sculpted organic color-pop throw pillows (terracotta, sage, ochre)
  sb.sphere(6.14, 0.56, 9.96, 0.18, 0.15, 0.08, { tex: 'boucle', col: pal.pop1, rough: 0.92 });
  sb.sphere(6.46, 0.54, 10.02, 0.15, 0.13, 0.075, { tex: 'linen', col: pal.pop2, rough: 0.92 });
  sb.sphere(7.86, 0.56, 10.00, 0.18, 0.15, 0.08, { tex: 'boucle', col: pal.pop1, rough: 0.92 });
  sb.sphere(8.04, 0.53, 10.34, 0.14, 0.12, 0.08, { tex: 'linen', col: pal.pop3, rough: 0.92 });
}

// Sculpted Bentwood Horseshoe Japandi Dining Chair (real curved tube backrest!)
export function addDiningChair(sb, cx, cz, faceDir, cushionCol, pal) {
  const dir = faceDir === 'S' ? 1 : -1;
  sb.contactAO(cx - 0.20, cz - 0.20, cx + 0.20, cz + 0.20, 0.04);

  // 4 tapered solid-oak legs
  for (const [dx, dz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) {
    sb.cylinder(cx + dx, 0, cz + dz, 0.44, 0.014, 0.019, 10, { col: pal.wood, rough: 0.40 });
  }
  // Rounded sculpted upholstered seat pad
  sb.pillBox(cx - 0.21, 0.43, cz - 0.20, cx + 0.21, 0.485, cz + 0.20, {
    tex: 'boucle', col: cushionCol, r: 0.12, bevTop: 0.022, rough: 0.90,
  });

  // Curved bentwood wishbone / horseshoe top rail (smooth CatmullRom TubeGeometry!)
  const backZ = cz - dir * 0.19;
  const arcPts = [];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI; // 0 .. PI around back
    const ax = cx + Math.cos(a) * 0.22;
    const az = cz - dir * (0.01 + Math.sin(a) * 0.20);
    const ay = 0.65 + Math.sin(a) * 0.10;
    arcPts.push([ax, ay, az]);
  }
  sb.tube(arcPts, 0.022, 24, 10, { tex: 'veneer', col: pal.wood, rough: 0.36 });

  // Vertical spindle back struts connecting seat frame to horseshoe rail
  for (const s of [-0.12, 0, 0.12]) {
    sb.cylinder(cx + s, 0.46, backZ + dir * 0.02, 0.74, 0.010, 0.010, 8, { col: pal.wood, rough: 0.38 });
  }
}

// Ergonomic 5-Star Rolling WFH Task Chair
export function addWFHChair(sb, cx, cz, meshCol, pal, faceDir = 'S') {
  const dir = faceDir === 'S' ? 1 : -1;
  sb.contactAO(cx - 0.24, cz - 0.24, cx + 0.24, cz + 0.24, 0.05);

  // 5-star caster wheelbase + gas lift column
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 + 0.3;
    const ex = cx + Math.cos(a) * 0.26;
    const ez = cz + Math.sin(a) * 0.26;
    sb.tube([[cx, 0.09, cz], [ex, 0.055, ez]], 0.014, 6, 8, { col: 0x242528, rough: 0.35, metal: 0.75 });
    sb.cylinder(ex, 0, ez, 0.045, 0.022, 0.022, 10, { col: 0x18191b, rough: 0.55 });
  }
  sb.cylinder(cx, 0.08, cz, 0.45, 0.024, 0.024, 12, { col: 0x26272b, rough: 0.30, metal: 0.80 });

  // Contoured seat cushion + ergonomic lumbar backrest + curved armrests
  sb.pillBox(cx - 0.24, 0.44, cz - 0.23, cx + 0.24, 0.505, cz + 0.23, {
    tex: 'linen', col: meshCol, r: 0.09, bevTop: 0.025, rough: 0.88,
  });
  const bz = cz - dir * 0.22;
  sb.pillBox(cx - 0.22, 0.54, bz - 0.035, cx + 0.22, 0.98, bz + 0.035, {
    tex: 'linen', col: meshCol, r: 0.06, bevTop: 0.02, rough: 0.86,
  });
  for (const side of [-0.25, 0.25]) {
    sb.tube([
      [cx + side, 0.46, cz],
      [cx + side, 0.65, cz - dir * 0.05],
      [cx + side, 0.66, cz + dir * 0.12],
    ], 0.014, 12, 8, { col: 0x242528, rough: 0.36, metal: 0.55 });
  }
}

// Sculpted Rounded Platform Bed with Upholstered Headboard, Crisp Duvet & Pop Throw
export function addSculptedBed(sb, x0, z0, x1, z1, pal, throwCol, opts = {}) {
  const headH = opts.headH ?? 0.94;
  const headPad = opts.headPad ?? 0.04;
  sb.contactAO(x0, z0, x1, z1, 0.14);

  // Softly rounded upholstered headboard panel
  sb.pillBox(x0 - headPad, 0.14, z0, x1 + headPad, headH, z0 + 0.13, {
    tex: 'boucle', col: pal.sofa, r: 0.06, bevTop: 0.025, rough: 0.90,
  });
  // Solid timber platform frame
  sb.pillBox(x0, 0.10, z0 + 0.10, x1, 0.28, z1, {
    tex: 'veneer', col: pal.wood, r: 0.06, bevTop: 0.015, rough: 0.40,
  });
  for (const [lx, lz] of [[x0 + 0.10, z0 + 0.18], [x1 - 0.10, z0 + 0.18], [x0 + 0.10, z1 - 0.10], [x1 - 0.10, z1 - 0.10]]) {
    sb.cylinder(lx, 0, lz, 0.11, 0.024, 0.03, 10, { col: pal.woodDark, rough: 0.42 });
  }
  // Plush rounded mattress + hotel duvet
  sb.pillBox(x0 + 0.05, 0.27, z0 + 0.14, x1 - 0.05, 0.51, z1 - 0.05, {
    tex: 'linen', col: pal.bed, r: 0.08, bevTop: 0.04, rough: 0.90,
  });
  // Color-pop folded foot throw blanket
  sb.pillBox(x0 + 0.04, 0.48, z1 - 0.68, x1 - 0.04, 0.545, z1 - 0.04, {
    tex: 'linen', col: throwCol, r: 0.06, bevTop: 0.025, rough: 0.92,
  });
  // Soft rounded sleeping pillows + optional accent cushions
  const midX = (x0 + x1) * 0.5;
  const pw = (x1 - x0 - 0.28) * 0.48;
  sb.pillBox(midX - pw - 0.04, 0.50, z0 + 0.18, midX - 0.04, 0.63, z0 + 0.52, {
    tex: 'linen', col: 0xfbf9f4, r: 0.09, bevTop: 0.05, rough: 0.92,
  });
  sb.pillBox(midX + 0.04, 0.50, z0 + 0.18, midX + pw + 0.04, 0.63, z0 + 0.52, {
    tex: 'linen', col: 0xfbf9f4, r: 0.09, bevTop: 0.05, rough: 0.92,
  });
  if (opts.accentPillows) {
    sb.sphere(midX - 0.22, 0.60, z0 + 0.56, 0.16, 0.11, 0.08, { tex: 'boucle', col: pal.pop2, rough: 0.92 });
    sb.sphere(midX + 0.22, 0.60, z0 + 0.56, 0.16, 0.11, 0.08, { tex: 'boucle', col: pal.pop3, rough: 0.92 });
  }
}

// Turned Ceramic Amphora Bedside Table Lamp with Warm Glowing Linen Shade
export function addCeramicLamp(sb, cx, yBase, cz, pal) {
  sb.lathe(cx, cz, [
    [0.052, yBase],
    [0.084, yBase + 0.065],
    [0.078, yBase + 0.135],
    [0.036, yBase + 0.185],
    [0.042, yBase + 0.21],
  ], 18, { col: pal.pop3, rough: 0.28, clearcoat: 0.45 });

  sb.lathe(cx, cz, [
    [0.115, yBase + 0.18],
    [0.098, yBase + 0.29],
    [0.072, yBase + 0.36],
  ], 20, {
    col: 0xfff3d9,
    rough: 0.85,
    emis: sb.state.interiorLights ? 1.35 : 0.0,
    emisCol: 0xffe6b3,
    castShadow: false,
  });
}

// Sculpted Terracotta Planter + Organic Fiddle Leaf / Olive Tree
export function addOliveTree(sb, cx, cz, pal) {
  sb.contactAO(cx - 0.18, cz - 0.18, cx + 0.18, cz + 0.18, 0.05);
  sb.lathe(cx, cz, [
    [0.13, 0], [0.165, 0.18], [0.175, 0.36], [0.155, 0.38],
  ], 18, { col: pal.pop1, rough: 0.68 });
  sb.cylinder(cx, 0.33, cz, 0.365, 0.148, 0.148, 14, { col: 0x3b2c20, rough: 0.95 });

  sb.tube([[cx, 0.35, cz], [cx - 0.03, 0.85, cz + 0.02], [cx + 0.02, 1.32, cz - 0.02]], 0.019, 10, 8, { col: 0x6b4e34, rough: 0.82 });
  sb.tube([[cx - 0.01, 0.96, cz], [cx - 0.14, 1.24, cz + 0.08]], 0.012, 8, 6, { col: 0x6b4e34, rough: 0.82 });
  sb.tube([[cx + 0.01, 1.05, cz], [cx + 0.13, 1.34, cz - 0.06]], 0.012, 8, 6, { col: 0x6b4e34, rough: 0.82 });

  const clusters = [
    [0.02, 1.44, -0.02, 0.16, 0x4c714a],
    [-0.14, 1.30, 0.08, 0.13, 0x5c8256],
    [0.15, 1.36, -0.07, 0.13, 0x466b44],
    [-0.06, 1.16, -0.10, 0.12, 0x567a50],
    [0.09, 1.14, 0.11, 0.12, 0x63875b],
    [-0.08, 1.50, 0.08, 0.11, 0x6a8f60],
  ];
  for (const [dx, y, dz, r, col] of clusters) {
    sb.sphere(cx + dx, y, cz + dz, r, r * 0.82, r, { col, rough: 0.78 });
  }
}

// Realistic Sculpted Ceramic Rimless Toilet (exact orientation N or S)
export function addToilet(sb, cx, cz, faceDir, pal) {
  const dir = faceDir === 'S' ? 1 : -1;
  sb.contactAO(cx - 0.20, cz - 0.32, cx + 0.20, cz + 0.32, 0.04);
  // Cistern tank against wall
  const tz0 = dir > 0 ? cz : cz - 0.18;
  const tz1 = dir > 0 ? cz + 0.18 : cz;
  sb.pillBox(cx - 0.19, 0.36, tz0, cx + 0.19, 0.80, tz1, { col: 0xfbfbfa, r: 0.03, bevTop: 0.01, rough: 0.12, clearcoat: 0.75 });
  // Brass dual-flush button on cistern top
  sb.cylinder(cx, 0.80, (tz0 + tz1) * 0.5, 0.812, 0.026, 0.026, 14, { col: pal.brass, rough: 0.22, metal: 0.88 });
  // Sculpted ceramic pedestal & elongated bowl
  const bcz = cz + dir * 0.34;
  sb.lathe(cx, bcz, [
    [0.12, 0], [0.13, 0.14], [0.16, 0.28], [0.185, 0.39], [0.175, 0.41],
  ], 20, { col: 0xfbfbfa, rough: 0.10, clearcoat: 0.85 });
  sb.pillBox(cx - 0.175, 0.39, bcz - 0.20, cx + 0.175, 0.43, bcz + 0.20, {
    col: 0xffffff, r: 0.14, bevTop: 0.014, rough: 0.10, clearcoat: 0.85,
  });
}

// Brushed-Brass Kitchen Gooseneck Faucet (smooth curved TubeGeometry!)
export function addGooseneckFaucet(sb, cx, cz, yBase, pal) {
  sb.cylinder(cx, yBase, cz, yBase + 0.05, 0.024, 0.020, 12, { col: pal.brass, rough: 0.20, metal: 0.90 });
  sb.tube([
    [cx, yBase + 0.04, cz],
    [cx, yBase + 0.26, cz],
    [cx + 0.04, yBase + 0.34, cz],
    [cx + 0.14, yBase + 0.35, cz],
    [cx + 0.19, yBase + 0.27, cz],
    [cx + 0.20, yBase + 0.21, cz],
  ], 0.011, 20, 10, { col: pal.brass, rough: 0.18, metal: 0.92 });
}

// 2-Tier Matte-Black Above-Sink Plate & Cutlery Drying Rack (with ceramic plates, bowls & utensil cup!)
export function addAboveSinkDishRack(sb, wallX, z0, z1, yBase, pal) {
  const metal = { col: 0x1e2023, rough: 0.30, metal: 0.82 };
  const depth = 0.27;
  // Side brackets & dual shelf rails
  for (const sz of [z0 + 0.03, z1 - 0.03]) {
    sb.furn(wallX, yBase, sz - 0.01, wallX + 0.02, yBase + 0.42, sz + 0.01, metal);
    sb.furn(wallX, yBase, sz - 0.01, wallX + depth, yBase + 0.016, sz + 0.01, metal);
    sb.furn(wallX, yBase + 0.26, sz - 0.01, wallX + depth, yBase + 0.276, sz + 0.01, metal);
  }
  for (const sy of [yBase, yBase + 0.26]) {
    for (const rx of [wallX + 0.05, wallX + 0.14, wallX + 0.24]) {
      sb.furn(rx, sy, z0 + 0.03, rx + 0.012, sy + 0.012, z1 - 0.03, metal);
    }
    sb.furn(wallX + depth - 0.012, sy, z0 + 0.03, wallX + depth, sy + 0.055, z1 - 0.03, metal);
  }
  // Row of vertical ceramic dinner plates drying on top tier
  for (let i = 0; i < 6; i++) {
    const pz = z0 + 0.10 + i * 0.055;
    sb.cylinder(wallX + 0.14, yBase + 0.275, pz, yBase + 0.289, 0.095, 0.095, 16, {
      col: i % 2 === 0 ? 0xfbf9f5 : 0xebe4d8, rough: 0.16, clearcoat: 0.6,
    });
  }
  // Lower tier bowls + hanging matte-black cutlery drying caddy
  for (const bz of [z0 + 0.16, z0 + 0.34]) {
    sb.lathe(wallX + 0.14, bz, [[0.035, yBase + 0.016], [0.068, yBase + 0.05], [0.072, yBase + 0.082]], 14, {
      col: 0xf7f4ee, rough: 0.18, clearcoat: 0.5,
    });
  }
  sb.cylinder(wallX + 0.15, yBase + 0.016, z1 - 0.13, yBase + 0.14, 0.044, 0.048, 12, metal);
  for (const [dx, dz] of [[-0.015, -0.01], [0.012, 0.012], [0.0, -0.016]]) {
    sb.cylinder(wallX + 0.15 + dx, yBase + 0.09, z1 - 0.13 + dz, yBase + 0.22, 0.005, 0.005, 6, { col: 0xd0d3d8, rough: 0.20, metal: 0.90 });
  }
}

// 100% Freestanding Satin Brushed-Titanium French-Door Fridge (ZERO wood box enclosure!)
export function addFreestandingFridge(sb, x0, z0, x1, z1, faceDir, tallH, pal) {
  const h = Math.min(1.82, Math.max(0.45, tallH + 0.22));
  sb.contactAO(x0, z0, x1, z1, 0.09);

  // Satin brushed titanium metallic body with subtle clearcoat sheen
  sb.pillBox(x0, 0.02, z0, x1, h, z1, {
    col: 0x45494f, r: 0.028, bevTop: 0.012, rough: 0.28, metal: 0.72, clearcoat: 0.25, group: 'appliances',
  });

  if (h > 0.90) {
    const seam = { col: 0x1a1c1f, rough: 0.45, metal: 0.50 };
    const handle = { col: 0xc2c6cc, rough: 0.22, metal: 0.92 };
    const mx = (x0 + x1) * 0.5;
    const mz = (z0 + z1) * 0.5;
    if (faceDir === 'N') {
      // French doors facing North (-Z): vertical center seam + horizontal freezer drawer seam + sleek recessed handles
      sb.furn(mx - 0.006, 0.62, z0 - 0.008, mx + 0.006, h - 0.02, z0 + 0.004, seam);
      sb.furn(x0 + 0.015, 0.61, z0 - 0.008, x1 - 0.015, 0.625, z0 + 0.004, seam);
      sb.furn(mx - 0.045, 0.78, z0 - 0.022, mx - 0.028, 1.38, z0 - 0.004, handle);
      sb.furn(mx + 0.028, 0.78, z0 - 0.022, mx + 0.045, 1.38, z0 - 0.004, handle);
      sb.furn(x0 + 0.14, 0.53, z0 - 0.022, x1 - 0.14, 0.55, z0 - 0.004, handle);
    } else if (faceDir === 'E') {
      // French doors facing East (+X) in Parallel Galley!
      sb.furn(x1 - 0.004, 0.62, mz - 0.006, x1 + 0.008, h - 0.02, mz + 0.006, seam);
      sb.furn(x1 - 0.004, 0.61, z0 + 0.015, x1 + 0.008, 0.625, z1 - 0.015, seam);
      sb.furn(x1 + 0.004, 0.78, mz - 0.045, x1 + 0.022, 1.38, mz - 0.028, handle);
      sb.furn(x1 + 0.004, 0.78, mz + 0.028, x1 + 0.022, 1.38, mz + 0.045, handle);
      sb.furn(x1 + 0.004, 0.53, z0 + 0.14, x1 + 0.022, 0.55, z1 - 0.14, handle);
    }
  }
}

// Realistic 3D Stacked Front-Loading Washer + Heat-Pump Dryer Tower (with real 3D glass porthole drums!)
export function addStackedWasherDryer(sb, pal) {
  const x0 = 0.14, x1 = 0.76, z0 = 5.56, z1 = 6.18;
  const cz = (z0 + z1) * 0.5;
  sb.contactAO(x0, z0, x1, z1, 0.10);

  const units = sb.state.wallHeightMode === 'low'
    ? [{ y0: 0, y1: 0.45, door: false }]
    : [
        { y0: 0, y1: 0.81, door: true },
        { y0: 0.845, y1: 1.65, door: true },
      ];

  for (const u of units) {
    sb.pillBox(x0, u.y0, z0, x1, u.y1, z1, { col: 0xf7f7f5, r: 0.024, bevTop: 0.008, rough: 0.22, clearcoat: 0.40 });
    if (u.door) {
      const cy = u.y0 + 0.39;
      // Outer metallic door bezel + dark tinted circular porthole glass facing East
      sb.discX(x1 + 0.006, cy, cz, 0.21, 'E', { col: 0x26282c, rough: 0.22, metal: 0.75 });
      sb.discX(x1 + 0.011, cy, cz, 0.165, 'E', { col: 0x12151a, rough: 0.08, metal: 0.35, clearcoat: 1.0 });
      // Sleek top control strip + chrome dial
      sb.furn(x1 - 0.004, u.y1 - 0.13, z0 + 0.04, x1 + 0.006, u.y1 - 0.03, z1 - 0.04, { col: 0x1e2024, rough: 0.25 });
      sb.discX(x1 + 0.010, u.y1 - 0.08, cz, 0.032, 'E', { col: 0xc8ccd2, rough: 0.20, metal: 0.90 });
    }
  }
  // Oak pull-out laundry folding tray sandwiched cleanly between stacked units!
  if (sb.state.wallHeightMode !== 'low') {
    sb.pillBox(x0, 0.81, z0, x1 + 0.02, 0.845, z1, { tex: 'veneer', col: pal.wood, r: 0.01, rough: 0.38 });
  }
}

// Open-Air Exterior HDB 5-Pole Stainless Steel Clothes-Drying Rack (Zero blocking glass!)
export function addClothesDryingRack(sb, pal, bare) {
  const metal = { col: 0xc2c7ce, rough: 0.24, metal: 0.88 };
  // Wall-mounted stainless steel side arms extending North over open-air bay
  for (const bx of [0.36, 2.18]) {
    sb.furn(bx - 0.018, 1.04, Z.SY_PARAPET - 0.36, bx + 0.018, 1.08, Z.SY_PARAPET - 0.04, metal);
  }
  for (let i = 0; i < 5; i++) {
    const pz = Z.SY_PARAPET - 0.34 + i * 0.072;
    sb.tube([[0.32, 1.07, pz], [2.22, 1.07, pz]], 0.009, 6, 8, metal);
  }
  if (!bare && sb.state.wallHeightMode !== 'low') {
    // Soft linen towels drying cleanly outside parapet
    sb.pillBox(0.65, 0.64, Z.SY_PARAPET - 0.355, 1.08, 1.07, Z.SY_PARAPET - 0.325, { tex: 'linen', col: pal.sofa, r: 0.012, rough: 0.92 });
    sb.pillBox(1.22, 0.68, Z.SY_PARAPET - 0.283, 1.60, 1.07, Z.SY_PARAPET - 0.253, { tex: 'linen', col: pal.pop2, r: 0.012, rough: 0.92 });
  }
}

// Slim Countertop Tankless Water Purifier (Korean / SG BTO style)
export function addWaterPurifier(sb, cx, cz, yBase, faceDir, pal) {
  const isE = faceDir === 'E';
  const w = isE ? 0.24 : 0.14;
  const d = isE ? 0.14 : 0.24;
  sb.pillBox(cx - w / 2, yBase, cz - d / 2, cx + w / 2, yBase + 0.34, cz + d / 2, {
    col: 0xf7f6f2, r: 0.025, bevTop: 0.01, rough: 0.22, clearcoat: 0.50,
  });
  const sx = isE ? cx + w / 2 + 0.035 : cx;
  const sz = isE ? cz : cz + d / 2 + 0.035;
  sb.cylinder(sx, yBase + 0.20, sz, yBase + 0.27, 0.010, 0.012, 10, { col: 0xbfc3c9, rough: 0.22, metal: 0.90 });
  sb.pillBox(sx - 0.05, yBase, sz - 0.05, sx + 0.05, yBase + 0.016, sz + 0.05, { col: 0x222326, r: 0.012, rough: 0.40 });
  // Glowing blue status LED + clear drinking glass
  sb.sphere(isE ? cx + w / 2 + 0.004 : cx, yBase + 0.30, isE ? cz : cz + d / 2 + 0.004, 0.008, 0.008, 0.008, {
    col: 0x66ccff, emis: sb.state.interiorLights ? 1.8 : 0.2, castShadow: false,
  });
  sb.lathe(sx, sz, [[0.024, yBase + 0.016], [0.030, yBase + 0.105]], 14, {
    col: 0xe6f2f7, rough: 0.08, opacity: 0.55, castShadow: false,
  });
}

// Ceremonial Matcha Set (Wooden Tray + Hand-Thrown Chawan + Bamboo Chasen + Caddie)
export function addMatchaSet(sb, cx, cz, yBase, faceDir, pal) {
  const isE = faceDir === 'E';
  const tw = isE ? 0.20 : 0.30;
  const td = isE ? 0.30 : 0.20;
  sb.pillBox(cx - tw / 2, yBase, cz - td / 2, cx + tw / 2, yBase + 0.018, cz + td / 2, {
    tex: 'veneer', col: pal.wood, r: 0.02, bevTop: 0.005, rough: 0.36,
  });
  // Dark ceramic chawan bowl filled with vibrant ceremonial matcha!
  const bx = isE ? cx : cx - 0.065;
  const bz = isE ? cz - 0.065 : cz;
  sb.lathe(bx, bz, [
    [0.036, yBase + 0.018], [0.060, yBase + 0.048], [0.066, yBase + 0.095], [0.058, yBase + 0.095],
  ], 18, { col: 0x2e352e, rough: 0.35, clearcoat: 0.45 });
  sb.cylinder(bx, yBase + 0.072, bz, yBase + 0.082, 0.054, 0.054, 16, { col: 0x4f8c3d, rough: 0.45 });

  // Bamboo chasen whisk + sealed matte-green matcha tin
  const wx = isE ? cx + 0.02 : cx + 0.025;
  const wz = isE ? cz + 0.02 : cz + 0.01;
  sb.lathe(wx, wz, [[0.014, yBase + 0.018], [0.018, yBase + 0.055], [0.028, yBase + 0.092], [0.022, yBase + 0.115]], 14, {
    col: 0xdcc084, rough: 0.55,
  });
  const tx = isE ? cx - 0.02 : cx + 0.095;
  const tz = isE ? cz + 0.09 : cz - 0.01;
  sb.cylinder(tx, yBase + 0.018, tz, yBase + 0.105, 0.029, 0.029, 14, { col: 0x3b6344, rough: 0.36, metal: 0.25 });
  sb.cylinder(tx, yBase + 0.105, tz, yBase + 0.118, 0.030, 0.030, 14, { col: pal.brass, rough: 0.22, metal: 0.88 });
}

// Specialty Pour-Over Coffee Station (V60 Glass Server + Ceramic Dripper + Scale + Matte-Black Gooseneck Kettle!)
export function addPourOverSet(sb, cx, cz, yBase, faceDir, pal) {
  const isE = faceDir === 'E';
  const dx = isE ? 0 : 0.11;
  const dz = isE ? 0.11 : 0;

  // Digital coffee scale + Glass range server + Terracotta V60 dripper
  const sx = cx - dx, sz = cz - dz;
  sb.pillBox(sx - 0.068, yBase, sz - 0.068, sx + 0.068, yBase + 0.022, sz + 0.068, { col: 0x1b1c1f, r: 0.012, rough: 0.30 });
  sb.lathe(sx, sz, [
    [0.052, yBase + 0.022], [0.058, yBase + 0.065], [0.042, yBase + 0.115], [0.046, yBase + 0.13],
  ], 18, { col: 0x422514, rough: 0.12, clearcoat: 0.90 });
  sb.lathe(sx, sz, [
    [0.018, yBase + 0.125], [0.062, yBase + 0.215], [0.056, yBase + 0.215],
  ], 18, { col: pal.pop1, rough: 0.26, clearcoat: 0.55 });

  // Matte-Black Fellow-Style Electric Gooseneck Kettle with Wood Handle + Smooth Curved Spout!
  const kx = cx + dx, kz = cz + dz;
  sb.pillBox(kx - 0.072, yBase, kz - 0.072, kx + 0.072, yBase + 0.022, kz + 0.072, { col: 0x18191c, r: 0.014, rough: 0.32 });
  sb.lathe(kx, kz, [
    [0.064, yBase + 0.022], [0.060, yBase + 0.10], [0.054, yBase + 0.165], [0.058, yBase + 0.175],
  ], 20, { col: 0x1b1c1f, rough: 0.34, metal: 0.35 });
  sb.cylinder(kx, yBase + 0.175, kz, yBase + 0.195, 0.016, 0.018, 12, { col: pal.wood, rough: 0.42 });

  // Graceful gooseneck spout
  const spDirX = isE ? 0 : -1;
  const spDirZ = isE ? -1 : 0;
  sb.tube([
    [kx + spDirX * 0.058, yBase + 0.055, kz + spDirZ * 0.058],
    [kx + spDirX * 0.105, yBase + 0.095, kz + spDirZ * 0.105],
    [kx + spDirX * 0.125, yBase + 0.165, kz + spDirZ * 0.125],
    [kx + spDirX * 0.145, yBase + 0.172, kz + spDirZ * 0.145],
  ], 0.007, 16, 8, { col: 0x1b1c1f, rough: 0.32, metal: 0.40 });

  // Counterweighted oak handle opposite spout
  sb.tube([
    [kx - spDirX * 0.055, yBase + 0.14, kz - spDirZ * 0.055],
    [kx - spDirX * 0.105, yBase + 0.13, kz - spDirZ * 0.105],
    [kx - spDirX * 0.100, yBase + 0.06, kz - spDirZ * 0.100],
  ], 0.010, 10, 8, { col: pal.wood, rough: 0.40 });
}

// Floating Oak Coffee Bean Bag Display Ledges with Brushed-Brass Guard Rails + Warm Under-LED!
export function addBeanBagRack(sb, cfg, pal) {
  if (sb.state.wallHeightMode === 'low') return;
  const bagCols = [pal.pop1, pal.pop2, pal.pop3, 0xf2ece0, pal.pop4, 0x8c5638];

  if (cfg.mode === 'tableRack') {
    const { cx, cz, yBase } = cfg;
    sb.pillBox(cx - 0.12, yBase, cz - 0.18, cx + 0.12, yBase + 0.02, cz + 0.18, { tex: 'veneer', col: pal.wood, r: 0.01, rough: 0.38 });
    for (let i = 0; i < 4; i++) {
      const bz = cz - 0.12 + i * 0.08;
      sb.pillBox(cx - 0.04, yBase + 0.02, bz - 0.028, cx + 0.04, yBase + 0.15, bz + 0.028, { col: bagCols[i], r: 0.01, rough: 0.72 });
    }
    return;
  }

  const { cx, cz, faceDir, length = 1.20, levels = [1.24, 1.48] } = cfg;
  const maxY = sb.state.wallHeightMode === 'full' ? 2.40 : 1.54;
  const isS = faceDir === 'S';
  const depth = 0.14;

  levels.forEach((yS, li) => {
    if (yS > maxY) return;
    if (isS) {
      sb.pillBox(cx - length / 2, yS, cz, cx + length / 2, yS + 0.026, cz + depth, {
        tex: 'veneer', col: pal.wood, r: 0.008, rough: 0.36,
      });
      // Slim brass retaining rail along front edge
      sb.tube([[cx - length / 2 + 0.02, yS + 0.052, cz + depth - 0.015], [cx + length / 2 - 0.02, yS + 0.052, cz + depth - 0.015]], 0.0045, 4, 8, {
        col: pal.brass, rough: 0.22, metal: 0.90,
      });
      if (li === 0 && sb.state.interiorLights) {
        sb.furn(cx - length / 2 + 0.04, yS - 0.012, cz + 0.02, cx + length / 2 - 0.04, yS, cz + 0.04, {
          col: 0xffe6b0, emis: 2.0, castShadow: false,
        });
      }
      // Specialty coffee bean bags & canisters lined cleanly on oak ledge
      const count = Math.max(4, Math.floor(length / 0.22));
      for (let i = 0; i < count; i++) {
        const bx = cx - length / 2 + 0.12 + i * ((length - 0.24) / Math.max(1, count - 1));
        if (i === count - 1) {
          sb.cylinder(bx, yS + 0.026, cz + 0.07, yS + 0.155, 0.036, 0.036, 14, { col: 0x5c4230, rough: 0.42 });
          sb.cylinder(bx, yS + 0.155, cz + 0.07, yS + 0.17, 0.037, 0.037, 14, { col: pal.wood, rough: 0.38 });
        } else {
          sb.pillBox(bx - 0.038, yS + 0.026, cz + 0.035, bx + 0.038, yS + 0.165, cz + 0.10, {
            col: bagCols[(i + li * 2) % bagCols.length], r: 0.01, rough: 0.72,
          });
          sb.furn(bx - 0.026, yS + 0.07, cz + 0.098, bx + 0.026, yS + 0.135, cz + 0.104, { col: 0xf7f4ec, rough: 0.80, castShadow: false });
        }
      }
    } else {
      // Facing East (+X)
      sb.pillBox(cx, yS, cz - length / 2, cx + depth, yS + 0.026, cz + length / 2, {
        tex: 'veneer', col: pal.wood, r: 0.008, rough: 0.36,
      });
      sb.tube([[cx + depth - 0.015, yS + 0.052, cz - length / 2 + 0.02], [cx + depth - 0.015, yS + 0.052, cz + length / 2 - 0.02]], 0.0045, 4, 8, {
        col: pal.brass, rough: 0.22, metal: 0.90,
      });
      if (li === 0 && sb.state.interiorLights) {
        sb.furn(cx + 0.02, yS - 0.012, cz - length / 2 + 0.04, cx + 0.04, yS, cz + length / 2 - 0.04, {
          col: 0xffe6b0, emis: 2.0, castShadow: false,
        });
      }
      const count = Math.max(4, Math.floor(length / 0.22));
      for (let i = 0; i < count; i++) {
        const bz = cz - length / 2 + 0.12 + i * ((length - 0.24) / Math.max(1, count - 1));
        sb.pillBox(cx + 0.035, yS + 0.026, bz - 0.038, cx + 0.10, yS + 0.165, bz + 0.038, {
          col: bagCols[(i + li * 2) % bagCols.length], r: 0.01, rough: 0.72,
        });
      }
    }
  });
}

// Smart LiDAR Robot Vacuum + Auto-Wash Base Station
export function addRoboVacDock(sb, cx, cz, faceDir, pal) {
  const dir = faceDir === 'S' ? 1 : -1;
  // Auto-wash tower base
  const tz0 = dir > 0 ? cz - 0.20 : cz + 0.02;
  const tz1 = dir > 0 ? cz - 0.02 : cz + 0.20;
  sb.pillBox(cx - 0.17, 0.0, tz0, cx + 0.17, 0.45, tz1, {
    col: 0xf4f3ef, r: 0.035, bevTop: 0.015, rough: 0.24, clearcoat: 0.45,
  });
  // Circular LiDAR robo-vac puck docked in front
  const vz = cz + dir * 0.05;
  sb.cylinder(cx, 0.01, vz, 0.095, 0.165, 0.165, 24, { col: 0xfbfbfa, rough: 0.22, clearcoat: 0.65 });
  sb.cylinder(cx, 0.095, vz - dir * 0.02, 0.125, 0.045, 0.045, 16, { col: 0x24262a, rough: 0.26, metal: 0.55 });
  sb.sphere(cx, 0.102, vz + dir * 0.08, 0.008, 0.006, 0.008, {
    col: 0x4ae08a, emis: sb.state.interiorLights ? 1.8 : 0.2, castShadow: false,
  });
}

// Sleek Inverter Split Air-Con FCU (with concealed white PVC trunking + green status LED)
export function addAirconUnit(sb, cx, cz, faceDir, width = 0.88, pal, trunkToX = null) {
  if (sb.state.wallHeightMode === 'low') return;
  const isFull = sb.state.wallHeightMode === 'full';
  const y0 = isFull ? 2.16 : 1.32;
  const y1 = isFull ? 2.44 : 1.56;
  const depth = 0.21;
  const dir = faceDir === 'S' ? 1 : -1;

  const z0 = dir > 0 ? cz : cz - depth;
  const z1 = dir > 0 ? cz + depth : cz;
  sb.pillBox(cx - width / 2, y0, z0, cx + width / 2, y1, z1, {
    col: 0xf9f9f7, r: 0.025, bevTop: 0.014, rough: 0.24, clearcoat: 0.35, group: 'appliances',
  });
  // Dark louvered air vent slot + subtle status indicator
  const frontZ = dir > 0 ? z1 + 0.002 : z0 - 0.002;
  sb.furn(cx - width * 0.44, y0 + 0.035, Math.min(frontZ, frontZ - dir * 0.012), cx + width * 0.44, y0 + 0.075, Math.max(frontZ, frontZ - dir * 0.012), {
    col: 0x1c1e22, rough: 0.50, castShadow: false,
  });
  sb.sphere(cx + (dir > 0 ? width * 0.38 : -width * 0.38), y0 + 0.095, frontZ, 0.007, 0.007, 0.007, {
    col: 0x4ae090, emis: sb.state.interiorLights ? 1.8 : 0.2, castShadow: false,
  });

  // Concealed white PVC refrigerant trunking routing neatly toward corridor/bath shaft
  if (trunkToX != null) {
    const tx0 = Math.min(cx - width / 2, trunkToX);
    const tx1 = Math.max(cx + width / 2, trunkToX);
    const tzA = dir > 0 ? cz : cz - 0.065;
    const tzB = dir > 0 ? cz + 0.065 : cz;
    if (trunkToX < cx - width / 2) {
      sb.furn(tx0, y0 + 0.04, tzA, cx - width / 2 + 0.02, y0 + 0.115, tzB, { col: 0xf4f3ef, rough: 0.45, castShadow: false });
    } else if (trunkToX > cx + width / 2) {
      sb.furn(cx + width / 2 - 0.02, y0 + 0.04, tzA, tx1, y0 + 0.115, tzB, { col: 0xf4f3ef, rough: 0.45, castShadow: false });
    }
  }
}

// Authentic Singapore HDB System-4 (or taller System-5) Twin-Fan Outdoor Aircon Condenser on AC Ledge
export function addOutdoorACUnit(sb, pal) {
  const isSys5 = Boolean(sb.state.dualLivingAC);
  const x0 = X.AC_W + 0.22, x1 = X.BATH_W - 0.16;
  const z0 = Z.BATH1_N + (isSys5 ? 0.26 : 0.36);
  const z1 = Z.BATH1_N + (isSys5 ? 1.58 : 1.48);
  const yTop = sb.state.wallHeightMode === 'low' ? 0.44 : (isSys5 ? 1.38 : 1.18);

  for (const bz of [z0 + 0.12, z1 - 0.12]) {
    sb.furn(x0 + 0.02, -0.02, bz - 0.06, x1 - 0.02, 0.05, bz + 0.06, { col: 0x26272a, rough: 0.85 });
  }
  sb.pillBox(x0, 0.05, z0, x1, yTop, z1, { col: 0xdedfda, r: 0.022, bevTop: 0.01, rough: 0.46, metal: 0.22 });

  if (yTop > 0.85) {
    const fz = (z0 + z1) * 0.5 - 0.08;
    const fanYs = isSys5 ? [0.40, 1.00] : [0.36, 0.86];
    for (const fy of fanYs) {
      sb.discX(x0 - 0.006, fy, fz, isSys5 ? 0.24 : 0.21, 'W', { col: 0x2e3034, rough: 0.65, metal: 0.35 });
      sb.discX(x0 - 0.010, fy, fz, 0.058, 'W', { col: 0x5c5e62, rough: 0.38, metal: 0.60 });
    }
    const pipes = isSys5 ? [0.22, 0.31, 0.40, 0.49, 0.58] : [0.28, 0.38, 0.48];
    for (const py of pipes) {
      sb.tube([[x1 - 0.02, py, z1 - 0.12], [X.BATH_W - 0.06, py, z1 - 0.12], [X.BATH_W - 0.06, py + 0.35, z1 - 0.12]], 0.017, 10, 8, {
        col: 0x38383c, rough: 0.78,
      });
    }
  }
}

// =========================================================================
// ANIMATED 3-BLADE SOLID-OAK DC CEILING FAN WITH INTEGRATED DIMMABLE LED!
// =========================================================================
export function addCeilingFan(sb, lcx, lcz, radius = 0.58, pal, angleOffset = 0.35) {
  if (!sb.state.showFans || sb.state.wallHeightMode !== 'full') return;
  const yCeil = 2.58;

  // Fixed ceiling canopy + brushed-brass low-profile downrod
  sb.cylinder(lcx, yCeil - 0.065, lcz, yCeil, 0.058, 0.068, 18, { col: 0xf4f3ef, rough: 0.30, castShadow: false });
  sb.cylinder(lcx, yCeil - 0.165, lcz, yCeil - 0.055, 0.015, 0.015, 12, { col: pal.brass, rough: 0.22, metal: 0.90, castShadow: false });

  // Rotating fan rotor pivot centered cleanly at (gx(lcx), yCeil - 0.195, gz(lcz))
  const rotor = new THREE.Group();
  rotor.position.set(gx(lcx), yCeil - 0.195, gz(lcz));
  rotor.rotation.y = angleOffset;
  sb.root.add(rotor);
  sb.fanRotors.push(rotor);

  // Motor drum housing (lathed around local Y=0)
  const hubPts = [
    new THREE.Vector2(0.088, -0.042),
    new THREE.Vector2(0.104, -0.012),
    new THREE.Vector2(0.102, 0.028),
    new THREE.Vector2(0.068, 0.044),
  ];
  const hubGeo = new THREE.LatheGeometry(hubPts, 24);
  sb.addMesh(hubGeo, sb.getMaterial({ col: 0xf6f5f1, rough: 0.28 }), { parent: rotor, castShadow: false });

  // Built-in 24W tri-tone frosted warm-LED hugger dome (main room light when Fans are ON!)
  const domePts = [
    new THREE.Vector2(0.002, -0.078),
    new THREE.Vector2(0.068, -0.068),
    new THREE.Vector2(0.095, -0.042),
  ];
  const domeGeo = new THREE.LatheGeometry(domePts, 24);
  const lit = Boolean(sb.state.interiorLights);
  sb.addMesh(domeGeo, sb.getMaterial({
    col: lit ? 0xfff3d8 : 0xe4e2dc,
    rough: 0.65,
    emis: lit ? 1.85 : 0.0,
    emisCol: 0xffe4ad,
  }), { parent: rotor, castShadow: false });

  // 3 Sculpted Aerodynamic Tapered Solid-Oak Airfoil Blades (smooth ExtrudeGeometry!)
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0.085, -0.024);
  bladeShape.quadraticCurveTo(radius * 0.36, -0.072, radius * 0.78, -0.056);
  bladeShape.quadraticCurveTo(radius * 0.99, -0.036, radius, 0.0);
  bladeShape.quadraticCurveTo(radius * 0.99, 0.032, radius * 0.78, 0.048);
  bladeShape.quadraticCurveTo(radius * 0.36, 0.064, 0.085, 0.024);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.010,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
    curveSegments: 14,
  });
  bladeGeo.rotateX(Math.PI / 2); // Lay flat in XZ plane
  bladeGeo.rotateX(0.14); // Authentic 8° aerodynamic pitch twist!

  const bladeMat = sb.getMaterial({
    col: pal.wood,
    tex: 'veneer',
    rough: 0.56,
    repeatX: 1.4,
    repeatY: 1.4,
  });

  for (let k = 0; k < 3; k++) {
    const holder = new THREE.Group();
    holder.rotation.y = (k * Math.PI * 2) / 3;
    const mesh = sb.addMesh(bladeGeo, bladeMat, { parent: holder, castShadow: true, receiveShadow: false });
    mesh.position.y = 0.005;
    rotor.add(holder);
  }
}

// =========================================================================
// FAN-SAFE SINGAPORE HDB BTO CEILING LIGHTING FIXTURES (4 STYLES)
// =========================================================================

// Slim Surface-Mounted Opal / Timber-Rim Flush Ceiling Lamp (HDB concrete-slab friendly!)
export function addFlushLamp(sb, lcx, lcz, radius = 0.14, pal, woodRim = false) {
  if (sb.state.wallHeightMode !== 'full' || !sb.state.interiorLights) return;
  const yCeil = 2.58;
  sb.cylinder(lcx, yCeil - 0.036, lcz, yCeil, radius, radius, 24, {
    col: woodRim ? pal.wood : 0xf4f3ef,
    tex: woodRim ? 'veneer' : null,
    rough: woodRim ? 0.42 : 0.32,
    castShadow: false,
  });
  sb.cylinder(lcx, yCeil - 0.046, lcz, yCeil - 0.030, radius * 0.85, radius * 0.88, 24, {
    col: 0xfff5de, rough: 0.55, emis: 1.85, emisCol: 0xffe4ad, castShadow: false,
  });
}

// Low-Profile Linear Surface LED Batten (Kitchen & Service Yard — zero false ceiling!)
export function addLinearBatten(sb, x0, z0, x1, z1) {
  if (sb.state.wallHeightMode !== 'full' || !sb.state.interiorLights) return;
  const yCeil = 2.58;
  const alongZ = Math.abs(z1 - z0) >= Math.abs(x1 - x0);
  const hw = 0.036;
  const bx0 = alongZ ? x0 - hw : Math.min(x0, x1);
  const bx1 = alongZ ? x0 + hw : Math.max(x0, x1);
  const bz0 = alongZ ? Math.min(z0, z1) : z0 - hw;
  const bz1 = alongZ ? Math.max(z0, z1) : z0 + hw;
  sb.furn(bx0, yCeil - 0.026, bz0, bx1, yCeil, bz1, { col: 0xf4f3ef, rough: 0.34, castShadow: false });
  sb.furn(
    alongZ ? x0 - 0.028 : bx0 + 0.02, yCeil - 0.038, alongZ ? bz0 + 0.02 : z0 - 0.028,
    alongZ ? x0 + 0.028 : bx1 - 0.02, yCeil - 0.024, alongZ ? bz1 - 0.02 : z0 + 0.028,
    { col: 0xfff5de, rough: 0.50, emis: 1.90, emisCol: 0xffe5b0, castShadow: false },
  );
}

// Indirect Architectural Wall-Wash LED Pelmet (grazes walls cleanly away from ceiling fans — zero spinning shadow!)
export function addWallCove(sb, x0, z0, x1, z1, pal) {
  if (sb.state.wallHeightMode !== 'full' || !sb.state.interiorLights) return;
  const yCeil = 2.58;
  const alongZ = Math.abs(z1 - z0) >= Math.abs(x1 - x0);
  const hw = 0.044;
  const bx0 = alongZ ? x0 - hw : Math.min(x0, x1);
  const bx1 = alongZ ? x0 + hw : Math.max(x0, x1);
  const bz0 = alongZ ? Math.min(z0, z1) : z0 - hw;
  const bz1 = alongZ ? Math.max(z0, z1) : z0 + hw;
  sb.furn(bx0, yCeil - 0.095, bz0, bx1, yCeil, bz1, { col: pal.wall, rough: 0.78, castShadow: false });
  sb.furn(
    alongZ ? x0 - 0.020 : bx0 + 0.04, yCeil - 0.106, alongZ ? bz0 + 0.04 : z0 - 0.020,
    alongZ ? x0 + 0.020 : bx1 - 0.04, yCeil - 0.092, alongZ ? bz1 - 0.04 : z0 + 0.020,
    { col: 0xffe6a8, rough: 0.45, emis: 2.25, emisCol: 0xffd788, castShadow: false },
  );
}

// Satin-White Recessed Downlight (False Ceiling / Recessed mode)
export function addDownlight(sb, lcx, lcz) {
  if (sb.state.wallHeightMode !== 'full' || !sb.state.interiorLights) return;
  const yCeil = 2.58;
  sb.cylinder(lcx, yCeil - 0.014, lcz, yCeil, 0.056, 0.056, 18, { col: 0xf6f5f1, rough: 0.36, castShadow: false });
  sb.cylinder(lcx, yCeil - 0.020, lcz, yCeil - 0.011, 0.040, 0.040, 18, {
    col: 0xfff0cc, rough: 0.48, emis: 2.0, emisCol: 0xffde9e, castShadow: false,
  });
}

// Slim Surface-Mounted Magnetic Track Light Rail + Gimbal Spotlights (strictly non-fan zones unless Fans are OFF!)
export function addTrackLight(sb, x0, z0, x1, z1, spotCount = 3) {
  if (sb.state.wallHeightMode !== 'full' || !sb.state.interiorLights) return;
  const yCeil = 2.58;
  const alongZ = Math.abs(z1 - z0) >= Math.abs(x1 - x0);
  const hw = 0.019;
  const bx0 = alongZ ? x0 - hw : Math.min(x0, x1);
  const bx1 = alongZ ? x0 + hw : Math.max(x0, x1);
  const bz0 = alongZ ? Math.min(z0, z1) : z0 - hw;
  const bz1 = alongZ ? Math.max(z0, z1) : z0 + hw;
  sb.furn(bx0, yCeil - 0.028, bz0, bx1, yCeil, bz1, { col: 0x242528, rough: 0.32, metal: 0.62, castShadow: false });
  const pad = 0.08;
  sb.furn(
    alongZ ? x0 - 0.010 : bx0 + pad, yCeil - 0.033, alongZ ? bz0 + pad : z0 - 0.010,
    alongZ ? x0 + 0.010 : bx1 - pad, yCeil - 0.025, alongZ ? bz1 - pad : z0 + 0.010,
    { col: 0xffefc6, rough: 0.45, emis: 1.75, emisCol: 0xffdf9c, castShadow: false },
  );
  for (let i = 0; i < spotCount; i++) {
    const t = spotCount === 1 ? 0.5 : (0.14 + (0.72 * i) / (spotCount - 1));
    const sx = x0 + (x1 - x0) * t;
    const sz = z0 + (z1 - z0) * t;
    sb.cylinder(sx, yCeil - 0.082, sz, yCeil - 0.026, 0.021, 0.021, 14, { col: 0x222326, rough: 0.30, metal: 0.68, castShadow: false });
    sb.cylinder(sx, yCeil - 0.087, sz, yCeil - 0.079, 0.016, 0.016, 14, { col: 0xffefc6, rough: 0.40, emis: 2.35, emisCol: 0xffdb8e, castShadow: false });
  }
}

// Sheer Translucent Pleated Linen Curtains framing East Windows
export function addSheerCurtain(sb, lx, z0, z1, wallCap) {
  if (sb.state.wallHeightMode === 'low') return;
  const h = Math.min(2.42, wallCap - 0.04);
  const pleats = 5;
  const dz = (z1 - z0) / pleats;
  for (let i = 0; i < pleats; i++) {
    const pz = z0 + (i + 0.5) * dz;
    const waveX = lx + (i % 2 === 0 ? -0.022 : 0.022);
    sb.cylinder(waveX, 0.04, pz, h, dz * 0.48, dz * 0.44, 10, {
      col: 0xf7f3eb, rough: 0.92, opacity: 0.72, castShadow: false,
    });
  }
}

// Realistic Black Ceramic Glass 3-Zone Induction Hob with Metallic Rings
export function addInductionHob(sb, x0, z0, x1, z1, yTop = 0.88) {
  sb.pillBox(x0, yTop, z0, x1, yTop + 0.014, z1, {
    col: 0x141518, r: 0.015, bevTop: 0.004, rough: 0.10, metal: 0.20, clearcoat: 1.0, castShadow: false,
  });
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const alongZ = (z1 - z0) > (x1 - x0);
  const burners = alongZ
    ? [[cx, z0 + (z1 - z0) * 0.28, 0.095], [cx, z0 + (z1 - z0) * 0.72, 0.115]]
    : [[x0 + (x1 - x0) * 0.28, cz, 0.095], [x0 + (x1 - x0) * 0.72, cz, 0.115]];
  for (const [bx, bz, r] of burners) {
    const geo = new THREE.RingGeometry(r * 0.78, r, 24);
    geo.rotateX(-Math.PI / 2);
    const mesh = sb.addMesh(geo, sb.getMaterial({ col: 0x7b8089, rough: 0.35, metal: 0.65, doubleSide: true }), { castShadow: false, receiveShadow: false });
    mesh.position.set(gx(bx), yTop + 0.016, gz(bz));
  }
}
