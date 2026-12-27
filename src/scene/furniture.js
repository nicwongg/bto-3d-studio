import * as THREE from 'three';
import { X, Z, gx, gz } from './constants.js';

// =========================================================================
// INTERACTIVE THREE.JS FURNITURE, APPLIANCES, BREW BAR, AC, FANS & LIGHTS
// Tier 1 (Hinges/Fridge/Washer/Lids) + Tier 2 (Seats) + Tier 3 (Robo-Vac/AC/Fans/Lamps)
// =========================================================================

// Sculpted 3-Seat + Chaise Bouclé L-Sofa (Clickable Main Sofa & Chaise Seats!)
export function addSculptedSofa(sb, pal) {
  sb.contactAO(5.65, 9.52, 8.38, 10.64, 0.14);
  sb.contactAO(7.50, 10.60, 8.38, 11.72, 0.14);

  sb.pillBox(5.68, 0.12, 9.56, 8.34, 0.18, 10.52, { tex: 'veneer', col: pal.wood, r: 0.04, rough: 0.38 });
  sb.pillBox(7.52, 0.12, 10.50, 8.34, 0.18, 11.68, { tex: 'veneer', col: pal.wood, r: 0.04, rough: 0.38 });
  for (const [lx, lz] of [[5.78, 9.66], [5.78, 10.42], [8.22, 9.66], [8.22, 11.58], [7.62, 11.58]]) {
    sb.cylinder(lx, 0, lz, 0.13, 0.022, 0.03, 12, { col: pal.woodDark, rough: 0.42 });
  }

  const c1 = sb.pillBox(5.76, 0.18, 9.72, 6.58, 0.43, 10.56, { tex: 'boucle', col: pal.sofa, r: 0.09, bevTop: 0.045, rough: 0.92 });
  const c2 = sb.pillBox(6.60, 0.18, 9.72, 7.46, 0.43, 10.56, { tex: 'boucle', col: pal.sofa, r: 0.09, bevTop: 0.045, rough: 0.92 });
  const c3 = sb.pillBox(7.48, 0.18, 9.72, 8.28, 0.43, 11.68, { tex: 'boucle', col: pal.sofa, r: 0.10, bevTop: 0.045, rough: 0.92 });

  const backMain = sb.pillBox(5.66, 0.18, 9.52, 8.36, 0.78, 9.76, { tex: 'boucle', col: pal.sofa, r: 0.08, bevTop: 0.04, rough: 0.92 });
  sb.pillBox(5.62, 0.18, 9.56, 5.82, 0.62, 10.52, { tex: 'boucle', col: pal.sofa, r: 0.075, bevTop: 0.04, rough: 0.92 });
  sb.pillBox(8.22, 0.18, 9.56, 8.40, 0.62, 10.95, { tex: 'boucle', col: pal.sofa, r: 0.075, bevTop: 0.04, rough: 0.92 });

  const b1 = sb.pillBox(5.84, 0.41, 9.74, 6.56, 0.77, 9.96, { tex: 'boucle', col: pal.sofa, r: 0.08, bevTop: 0.045, rough: 0.93 });
  const b2 = sb.pillBox(6.62, 0.41, 9.74, 7.42, 0.77, 9.96, { tex: 'boucle', col: pal.sofa, r: 0.08, bevTop: 0.045, rough: 0.93 });
  const b3 = sb.pillBox(7.48, 0.41, 9.74, 8.18, 0.77, 9.96, { tex: 'boucle', col: pal.sofa, r: 0.08, bevTop: 0.045, rough: 0.93 });

  const throwMesh = sb.pillBox(7.52, 0.425, 11.16, 8.26, 0.47, 11.64, { tex: 'linen', col: pal.pop2, r: 0.045, bevTop: 0.015, rough: 0.92 });

  const p1 = sb.sphere(6.14, 0.56, 9.96, 0.18, 0.15, 0.08, { tex: 'boucle', col: pal.pop1, rough: 0.92 });
  const p2 = sb.sphere(6.46, 0.54, 10.02, 0.15, 0.13, 0.075, { tex: 'linen', col: pal.pop2, rough: 0.92 });
  const p3 = sb.sphere(7.86, 0.56, 10.00, 0.18, 0.15, 0.08, { tex: 'boucle', col: pal.pop1, rough: 0.92 });
  const p4 = sb.sphere(8.04, 0.53, 10.34, 0.14, 0.12, 0.08, { tex: 'linen', col: pal.pop3, rough: 0.92 });

  // Tier 2: Seated TV-viewing sightline on Main L-Sofa & Lounge sightline on Chaise!
  sb.registerSeat({
    id: 'seat_sofa_main',
    label: 'L-Sofa',
    note: 'Check TV Viewing Angle',
    localPos: [6.76, 10.16],
    seatHeight: 1.08,
    yaw: Math.PI - 0.06, // Facing South TV console
    pitch: -0.02,
  }, [c1, c2, b1, b2, p1, p2, backMain]);

  sb.registerSeat({
    id: 'seat_sofa_chaise',
    label: 'Sofa Chaise',
    note: 'Reclined Lounge View',
    localPos: [7.88, 10.42],
    seatHeight: 0.98,
    yaw: Math.PI + 0.34, // Reclined slightly SW toward TV & Coffee Table
    pitch: -0.01,
  }, [c3, b3, throwMesh, p3, p4]);
}

// Sculpted Bentwood Horseshoe Japandi Dining Chair (Clickable Seated View!)
// Sculpted Bentwood & Bouclé Dining Chair supporting any orientation ('N' | 'S' | 'E' | 'W' | radians)
export function addDiningChair(sb, cx, cz, faceDir, cushionCol, pal, seatId = null) {
  let faceYaw = 0;
  let seatNote = 'Dining Table View';
  if (typeof faceDir === 'number') {
    faceYaw = faceDir;
  } else if (faceDir === 'N') {
    faceYaw = 0;
    seatNote = 'Facing Coffee/Matcha Bar';
  } else if (faceDir === 'S') {
    faceYaw = Math.PI;
    seatNote = 'Facing Living Room';
  } else if (faceDir === 'E') {
    faceYaw = -Math.PI / 2;
    seatNote = 'Facing Corridor & Living';
  } else if (faceDir === 'W') {
    faceYaw = Math.PI / 2;
    seatNote = 'Facing Kitchen & Dining';
  }

  sb.contactAO(cx - 0.20, cz - 0.20, cx + 0.20, cz + 0.20, 0.04);

  const grp = new THREE.Group();
  grp.position.set(gx(cx), 0, gz(cz));
  grp.rotation.y = faceYaw;
  sb.root.add(grp);

  const woodMat = sb.getMaterial({ col: pal.wood, rough: 0.40 });
  const veneerMat = sb.getMaterial({ tex: 'veneer', col: pal.wood, rough: 0.36 });
  const cushionMat = sb.getMaterial({ tex: 'boucle', col: cushionCol, rough: 0.90 });

  // 4 gently tapered legs
  const legGeo = new THREE.CylinderGeometry(0.014, 0.019, 0.44, 10);
  for (const [dx, dz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) {
    const leg = sb.addMesh(legGeo, woodMat, { parent: grp });
    leg.position.set(dx, 0.22, dz);
  }

  // Sculpted rounded bouclé seat pad (y = 0.43 .. 0.485)
  const sh = new THREE.Shape();
  const hw = 0.19, hd = 0.18, rr = 0.08;
  sh.moveTo(-hw + rr, -hd);
  sh.lineTo(hw - rr, -hd);
  sh.quadraticCurveTo(hw, -hd, hw, -hd + rr);
  sh.lineTo(hw, hd - rr);
  sh.quadraticCurveTo(hw, hd, hw - rr, hd);
  sh.lineTo(-hw + rr, hd);
  sh.quadraticCurveTo(-hw, hd, -hw, hd - rr);
  sh.lineTo(-hw, -hd + rr);
  sh.quadraticCurveTo(-hw, -hd, -hw + rr, -hd);
  const seatGeo = new THREE.ExtrudeGeometry(sh, {
    depth: 0.025, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 3, curveSegments: 8,
  });
  seatGeo.rotateX(-Math.PI / 2);
  const seatMesh = sb.addMesh(seatGeo, cushionMat, { parent: grp });
  seatMesh.position.set(0, 0.445, 0);

  // Curved bentwood wishbone/hoop backrest behind seated user (+Z in local chair frame facing -Z)
  const arcPts = [];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI;
    arcPts.push(new THREE.Vector3(Math.cos(a) * 0.21, 0.65 + Math.sin(a) * 0.10, 0.01 + Math.sin(a) * 0.195));
  }
  const railMesh = sb.addMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPts), 22, 0.021, 10, false), veneerMat, { parent: grp });

  const spinGeo = new THREE.CylinderGeometry(0.010, 0.010, 0.28, 8);
  for (const sx of [-0.115, 0, 0.115]) {
    const sp = sb.addMesh(spinGeo, woodMat, { parent: grp });
    sp.position.set(sx, 0.60, 0.175);
  }

  if (seatId) {
    sb.registerSeat({
      id: seatId,
      label: 'Dining Chair',
      note: seatNote,
      localPos: [cx, cz],
      seatHeight: 1.12,
      yaw: faceYaw,
      pitch: -0.04,
    }, [seatMesh, railMesh]);
  }
}

// Ergonomic 5-Star Rolling WFH Task Chair (Clickable Seated Desk View!)
export function addWFHChair(sb, cx, cz, meshCol, pal, faceDir = 'S', seatId = null, seatLabel = 'WFH Ergonomic Chair', seatNote = 'Check Desk & Monitor View') {
  const dir = faceDir === 'S' ? 1 : -1;
  sb.contactAO(cx - 0.24, cz - 0.24, cx + 0.24, cz + 0.24, 0.05);

  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 + 0.3;
    const ex = cx + Math.cos(a) * 0.26;
    const ez = cz + Math.sin(a) * 0.26;
    sb.tube([[cx, 0.09, cz], [ex, 0.055, ez]], 0.014, 6, 8, { col: 0x242528, rough: 0.35, metal: 0.75 });
    sb.cylinder(ex, 0, ez, 0.045, 0.022, 0.022, 10, { col: 0x18191b, rough: 0.55 });
  }
  sb.cylinder(cx, 0.08, cz, 0.45, 0.024, 0.024, 12, { col: 0x26272b, rough: 0.30, metal: 0.80 });

  const seatMesh = sb.pillBox(cx - 0.24, 0.44, cz - 0.23, cx + 0.24, 0.505, cz + 0.23, {
    tex: 'linen', col: meshCol, r: 0.09, bevTop: 0.025, rough: 0.88,
  });
  const bz = cz - dir * 0.22;
  const backMesh = sb.pillBox(cx - 0.22, 0.54, bz - 0.035, cx + 0.22, 0.98, bz + 0.035, {
    tex: 'linen', col: meshCol, r: 0.06, bevTop: 0.02, rough: 0.86,
  });
  const hitMeshes = [seatMesh, backMesh];
  for (const side of [-0.25, 0.25]) {
    hitMeshes.push(sb.tube([
      [cx + side, 0.46, cz],
      [cx + side, 0.65, cz - dir * 0.05],
      [cx + side, 0.66, cz + dir * 0.12],
    ], 0.014, 12, 8, { col: 0x242528, rough: 0.36, metal: 0.55 }));
  }

  if (seatId) {
    sb.registerSeat({
      id: seatId,
      label: seatLabel,
      note: seatNote,
      localPos: [cx, cz],
      seatHeight: 1.12,
      yaw: faceDir === 'S' ? Math.PI : 0.0,
      pitch: -0.05,
    }, hitMeshes);
  }
}

// Sculpted Rounded Platform Bed (Clickable Propped-Up Bed View!)
export function addSculptedBed(sb, x0, z0, x1, z1, pal, throwCol, opts = {}) {
  const headH = opts.headH ?? 0.94;
  const headPad = opts.headPad ?? 0.04;
  sb.contactAO(x0, z0, x1, z1, 0.14);

  sb.pillBox(x0 - headPad, 0.14, z0, x1 + headPad, headH, z0 + 0.13, {
    tex: 'boucle', col: pal.sofa, r: 0.06, bevTop: 0.025, rough: 0.90,
  });
  sb.pillBox(x0, 0.10, z0 + 0.10, x1, 0.28, z1, {
    tex: 'veneer', col: pal.wood, r: 0.06, bevTop: 0.015, rough: 0.40,
  });
  for (const [lx, lz] of [[x0 + 0.10, z0 + 0.18], [x1 - 0.10, z0 + 0.18], [x0 + 0.10, z1 - 0.10], [x1 - 0.10, z1 - 0.10]]) {
    sb.cylinder(lx, 0, lz, 0.11, 0.024, 0.03, 10, { col: pal.woodDark, rough: 0.42 });
  }
  const mattress = sb.pillBox(x0 + 0.05, 0.27, z0 + 0.14, x1 - 0.05, 0.51, z1 - 0.05, {
    tex: 'linen', col: pal.bed, r: 0.08, bevTop: 0.04, rough: 0.90,
  });
  const throwMesh = sb.pillBox(x0 + 0.04, 0.48, z1 - 0.68, x1 - 0.04, 0.545, z1 - 0.04, {
    tex: 'linen', col: throwCol, r: 0.06, bevTop: 0.025, rough: 0.92,
  });
  const midX = (x0 + x1) * 0.5;
  const pw = (x1 - x0 - 0.28) * 0.48;
  const pL = sb.pillBox(midX - pw - 0.04, 0.50, z0 + 0.18, midX - 0.04, 0.63, z0 + 0.52, {
    tex: 'linen', col: 0xfbf9f4, r: 0.09, bevTop: 0.05, rough: 0.92,
  });
  const pR = sb.pillBox(midX + 0.04, 0.50, z0 + 0.18, midX + pw + 0.04, 0.63, z0 + 0.52, {
    tex: 'linen', col: 0xfbf9f4, r: 0.09, bevTop: 0.05, rough: 0.92,
  });
  const bedHits = [mattress, throwMesh, pL, pR];
  if (opts.accentPillows) {
    bedHits.push(
      sb.sphere(midX - 0.22, 0.60, z0 + 0.56, 0.16, 0.11, 0.08, { tex: 'boucle', col: pal.pop2, rough: 0.92 }),
      sb.sphere(midX + 0.22, 0.60, z0 + 0.56, 0.16, 0.11, 0.08, { tex: 'boucle', col: pal.pop3, rough: 0.92 }),
    );
  }

  if (opts.seatId) {
    sb.registerSeat({
      id: opts.seatId,
      label: opts.seatLabel || 'Bed',
      note: 'Check Room & AC Sightline',
      localPos: [midX, z0 + 0.68],
      seatHeight: 1.06,
      yaw: Math.PI, // Facing South toward foot of bed & bedroom AC!
      pitch: -0.02,
    }, bedHits);
  }
}

// Turned Ceramic Amphora Bedside Table Lamp (Individually Toggleable!)
export function addCeramicLamp(sb, cx, yBase, cz, pal, lampId = null, lampLabel = 'Bedside Lamp') {
  const base = sb.lathe(cx, cz, [
    [0.052, yBase],
    [0.084, yBase + 0.065],
    [0.078, yBase + 0.135],
    [0.036, yBase + 0.185],
    [0.042, yBase + 0.21],
  ], 18, { col: pal.pop3, rough: 0.28, clearcoat: 0.45 });

  const isOn = Boolean(sb.state.interiorLights);
  const shade = sb.lathe(cx, cz, [
    [0.115, yBase + 0.18],
    [0.098, yBase + 0.29],
    [0.072, yBase + 0.36],
  ], 20, {
    col: isOn ? 0xfff3d9 : 0xe5dfd2,
    rough: 0.85,
    emis: isOn ? 1.35 : 0.0,
    emisCol: 0xffe6b3,
    castShadow: false,
    unique: Boolean(lampId),
  });

  if (lampId) {
    sb.interactions.register({
      id: lampId,
      type: 'lamp',
      label: lampLabel,
      targets: [shade],
      on: isOn,
      onColor: 0xfff3d9,
      offColor: 0xe5dfd2,
      onEmissive: 0xffe6b3,
      onIntensity: 1.35,
    }, [base, shade]);
  }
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

// Realistic Sculpted Ceramic Rimless Toilet (Interactive Hinged Lid + Clickable WC Seat to Verify Knee Legroom!)
export function addToilet(sb, cx, cz, faceDir, pal, wcKey = 'main') {
  const dir = faceDir === 'S' ? 1 : -1;
  sb.contactAO(cx - 0.20, cz - 0.32, cx + 0.20, cz + 0.32, 0.04);

  const tz0 = dir > 0 ? cz : cz - 0.18;
  const tz1 = dir > 0 ? cz + 0.18 : cz;
  sb.pillBox(cx - 0.19, 0.36, tz0, cx + 0.19, 0.80, tz1, { col: 0xfbfbfa, r: 0.03, bevTop: 0.01, rough: 0.12, clearcoat: 0.75 });
  sb.cylinder(cx, 0.80, (tz0 + tz1) * 0.5, 0.812, 0.026, 0.026, 14, { col: pal.brass, rough: 0.22, metal: 0.88 });

  const bcz = cz + dir * 0.34;
  const bowl = sb.lathe(cx, bcz, [
    [0.12, 0], [0.13, 0.14], [0.16, 0.28], [0.185, 0.39], [0.175, 0.41],
  ], 20, { col: 0xfbfbfa, rough: 0.10, clearcoat: 0.85 });

  // Inner dark water shadow oval inside rim so lifting lid reveals a realistic toilet rim!
  const waterGeo = new THREE.CircleGeometry(0.115, 18);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMesh = sb.addMesh(waterGeo, sb.getMaterial({ col: 0xbcd6e2, rough: 0.08, clearcoat: 0.9 }), { castShadow: false, receiveShadow: false });
  waterMesh.position.set(gx(cx), 0.395, gz(bcz));

  // Fixed toilet seat ring
  const seatRing = sb.pillBox(cx - 0.175, 0.39, bcz - 0.20, cx + 0.175, 0.415, bcz + 0.20, {
    col: 0xffffff, r: 0.14, bevTop: 0.008, rough: 0.10, clearcoat: 0.85,
  });

  // Tier 1: Hinged Toilet Lid pivoting smoothly up against cistern!
  const lidId = `lid_wc_${wcKey}`;
  const hingeZ = cz + dir * 0.19;
  const lidPivot = new THREE.Group();
  lidPivot.position.set(gx(cx), 0.422, gz(hingeZ));
  sb.root.add(lidPivot);

  const lidGeo = new THREE.CylinderGeometry(0.172, 0.172, 0.020, 22);
  lidGeo.scale(0.95, 1, 1.12);
  const lidMesh = sb.addMesh(lidGeo, sb.getMaterial({ col: 0xffffff, rough: 0.10, clearcoat: 0.85 }), { parent: lidPivot });
  lidMesh.position.set(0, 0.010, dir * 0.165);

  // Check X-axis hinge direction:
  // If dir === -1 (facing North, lid extends -Z): +X rotation lifts -Z UP toward +Y!
  // If dir === +1 (facing South, lid extends +Z): -X rotation lifts +Z UP toward +Y!
  const openLidAngle = dir < 0 ? 1.48 : -1.48;
  sb.interactions.register({
    id: lidId,
    type: 'hinge',
    label: wcKey === 'main' ? 'Main Bath Toilet Lid' : 'Common Bath Toilet Lid',
    axis: 'x',
    pivots: [{ group: lidPivot, closedAngle: 0, openAngle: openLidAngle }],
    open: false,
    progress: 0,
    isDoorGroup: false, // Don't flip toilet lids when user clicks "Open All Doors"
  }, [lidMesh]);

  // Tier 2: Clickable WC Seat (auto-lifts lid & verifies real front knee legroom!)
  sb.registerSeat({
    id: `seat_wc_${wcKey}`,
    label: wcKey === 'main' ? 'Main Bath WC' : 'Common Bath WC',
    note: 'Check Front Knee Legroom',
    localPos: [cx, bcz],
    seatHeight: 1.02,
    yaw: faceDir === 'N' ? -0.18 : Math.PI - 0.14,
    pitch: wcKey === 'main' ? -0.22 : -0.20,
    linkedLidId: lidId,
  }, [bowl, seatRing, waterMesh]);

  sb.meta.toilets.push({ id: wcKey, cx, cz, frontZ: bcz + dir * 0.20, faceDir });
}

// Brushed-Brass Kitchen Gooseneck Faucet (realistic 30cm arch height, cleanly clear of above-sink dish rack!)
export function addGooseneckFaucet(sb, cx, cz, yBase, pal) {
  sb.cylinder(cx, yBase, cz, yBase + 0.045, 0.022, 0.018, 12, { col: pal.brass, rough: 0.20, metal: 0.90 });
  sb.tube([
    [cx, yBase + 0.04, cz],
    [cx, yBase + 0.22, cz],
    [cx + 0.04, yBase + 0.295, cz],
    [cx + 0.135, yBase + 0.30, cz],
    [cx + 0.185, yBase + 0.23, cz],
    [cx + 0.195, yBase + 0.175, cz],
  ], 0.010, 20, 10, { col: pal.brass, rough: 0.18, metal: 0.92 });
  sb.meta.sinkFaucet = { cx, cz, y0: yBase, y1: yBase + 0.31 };
}

// 2-Tier Matte-Black Above-Sink Plate & Cutlery Drying Rack (upright slotted plates, cleanly above gooseneck faucet!)
export function addAboveSinkDishRack(sb, wallX, z0, z1, yBase) {
  const metal = { col: 0x1e2023, rough: 0.30, metal: 0.82 };
  const depth = 0.27;
  const tier2 = yBase + 0.22;
  for (const sz of [z0 + 0.03, z1 - 0.03]) {
    sb.furn(wallX, yBase, sz - 0.01, wallX + 0.02, yBase + 0.36, sz + 0.01, metal);
    sb.furn(wallX, yBase, sz - 0.01, wallX + depth, yBase + 0.016, sz + 0.01, metal);
    sb.furn(wallX, tier2, sz - 0.01, wallX + depth, tier2 + 0.016, sz + 0.01, metal);
  }
  for (const sy of [yBase, tier2]) {
    for (const rx of [wallX + 0.05, wallX + 0.14, wallX + 0.24]) {
      sb.furn(rx, sy, z0 + 0.03, rx + 0.012, sy + 0.012, z1 - 0.03, metal);
    }
    sb.furn(wallX + depth - 0.012, sy, z0 + 0.03, wallX + depth, sy + 0.050, z1 - 0.03, metal);
  }
  // 6 vertical slotted ceramic drying plates on upper tier (zero plate-on-plate overlap!)
  const plateGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.012, 20);
  plateGeo.rotateX(Math.PI / 2);
  sb.geometries.push(plateGeo);
  for (let i = 0; i < 6; i++) {
    const pz = z0 + 0.11 + i * 0.062;
    const pm = sb.addMesh(
      plateGeo,
      sb.getMaterial({ col: i % 2 === 0 ? 0xfbf9f5 : 0xebe4d8, rough: 0.16, clearcoat: 0.6 }),
      { castShadow: false },
    );
    pm.position.set(gx(wallX + 0.14), tier2 + 0.095, gz(pz));
  }
  // 2 ceramic bowls + cutlery cup on lower tier
  for (const bz of [z0 + 0.16, z0 + 0.34]) {
    sb.lathe(wallX + 0.14, bz, [[0.035, yBase + 0.016], [0.068, yBase + 0.05], [0.072, yBase + 0.082]], 14, {
      col: 0xf7f4ee, rough: 0.18, clearcoat: 0.5,
    });
  }
  sb.cylinder(wallX + 0.15, yBase + 0.016, z1 - 0.13, yBase + 0.135, 0.044, 0.048, 12, metal);
  for (const [dx, dz] of [[-0.015, -0.01], [0.012, 0.012], [0.0, -0.016]]) {
    sb.cylinder(wallX + 0.15 + dx, yBase + 0.085, z1 - 0.13 + dz, yBase + 0.195, 0.005, 0.005, 6, { col: 0xd0d3d8, rough: 0.20, metal: 0.90 });
  }
  sb.meta.dishRack = { x0: wallX, x1: wallX + depth, z0, z1, y0: yBase, y1: tier2 + 0.185 };
}

// 100% Freestanding Openable Satin Brushed-Titanium French-Door Fridge (Real Dual Swing Doors + Chilled Interior!)
export function addFreestandingFridge(sb, x0, z0, x1, z1, faceDir, tallH) {
  const h = Math.min(1.82, Math.max(0.45, tallH + 0.22));
  sb.contactAO(x0, z0, x1, z1, 0.09);
  sb.meta.fridgeBounds = { x0, z0, x1, z1, faceDir, h };

  const bodyMat = sb.getMaterial({ col: 0x45494f, rough: 0.28, metal: 0.72, clearcoat: 0.25 });
  const doorMat = sb.getMaterial({ col: 0x4a4f56, rough: 0.26, metal: 0.74, clearcoat: 0.30 });
  const handleMat = sb.getMaterial({ col: 0xc8ccd2, rough: 0.20, metal: 0.92 });
  const innerMat = sb.getMaterial({ col: 0xe6edf2, rough: 0.35 });
  const shelfMat = sb.getGlassMaterial(0.35, 0xd8f0f8);

  const w = x1 - x0;
  const d = z1 - z0;
  const doorTh = 0.055;
  const hitMeshes = [];

  if (h <= 0.90) {
    sb.pillBox(x0, 0.02, z0, x1, h, z1, { col: 0x45494f, r: 0.028, rough: 0.28, metal: 0.72 });
    return;
  }

  // Lower freezer drawer + recessed upper shell so opening the French doors reveals chilled glass shelves!
  if (faceDir === 'N') {
    const fz = sb.furn(x0, 0.02, z0, x1, 0.61, z1, { col: 0x45494f, rough: 0.28, metal: 0.72 });
    const back = sb.furn(x0, 0.61, z0 + doorTh, x1, h, z1, { col: 0x45494f, rough: 0.28, metal: 0.72 });
    // Chilled backplate + glass shelves visible when doors swing open
    const backPlate = sb.furn(x0 + 0.04, 0.65, z0 + doorTh - 0.005, x1 - 0.04, h - 0.05, z0 + doorTh + 0.015, { col: 0xeaf2f7, rough: 0.35, castShadow: false });
    const lightMesh = sb.furn(x0 + 0.14, h - 0.07, z0 + doorTh - 0.012, x1 - 0.14, h - 0.045, z0 + doorTh + 0.01, {
      col: 0xe8f7ff, emis: 2.2, emisCol: 0xd8f2ff, castShadow: false,
    });
    lightMesh.visible = false;
    for (const sy of [0.92, 1.24, 1.54]) {
      const sg = new THREE.BoxGeometry(w - 0.09, 0.012, 0.05);
      const sm = sb.addMesh(sg, shelfMat, { castShadow: false });
      sm.position.set(gx((x0 + x1) * 0.5), sy, gz(z0 + doorTh + 0.01));
      hitMeshes.push(sm);
    }
    // Freezer handle
    const fzHandle = sb.furn(x0 + 0.14, 0.52, z0 - 0.022, x1 - 0.14, 0.54, z0, { col: 0xc8ccd2, rough: 0.20, metal: 0.92 });
    hitMeshes.push(fz, back, backPlate, fzHandle);

    // Left & Right Hinged French Doors (swing cleanly outward North-West & North-East!)
    const leafW = w * 0.5 - 0.006;
    const leafH = h - 0.625;
    const pLeft = new THREE.Group();
    pLeft.position.set(gx(x0), 0.62, gz(z0 + doorTh * 0.5));
    sb.root.add(pLeft);
    const lDoor = sb.addMesh(new THREE.BoxGeometry(leafW, leafH, doorTh), doorMat, { parent: pLeft });
    lDoor.position.set(leafW * 0.5, leafH * 0.5, 0);
    const lHandle = sb.addMesh(new THREE.BoxGeometry(0.018, 0.58, 0.022), handleMat, { parent: pLeft });
    lHandle.position.set(leafW - 0.032, leafH * 0.42, -doorTh * 0.5 - 0.012);

    const pRight = new THREE.Group();
    pRight.position.set(gx(x1), 0.62, gz(z0 + doorTh * 0.5));
    sb.root.add(pRight);
    const rDoor = sb.addMesh(new THREE.BoxGeometry(leafW, leafH, doorTh), doorMat, { parent: pRight });
    rDoor.position.set(-leafW * 0.5, leafH * 0.5, 0);
    const rHandle = sb.addMesh(new THREE.BoxGeometry(0.018, 0.58, 0.022), handleMat, { parent: pRight });
    rHandle.position.set(-leafW + 0.032, leafH * 0.42, -doorTh * 0.5 - 0.012);

    hitMeshes.push(lDoor, lHandle, rDoor, rHandle);
    sb.interactions.register({
      id: 'door_fridge',
      type: 'hinge',
      label: 'French-Door Fridge',
      axis: 'y',
      pivots: [
        { group: pLeft, closedAngle: 0, openAngle: 1.48 },
        { group: pRight, closedAngle: 0, openAngle: -1.48 },
      ],
      open: false,
      progress: 0,
      lightMesh,
      isDoorGroup: true,
    }, hitMeshes);
  } else if (faceDir === 'E') {
    // Facing East (+X)
    const fz = sb.furn(x0, 0.02, z0, x1, 0.61, z1, { col: 0x45494f, rough: 0.28, metal: 0.72 });
    const back = sb.furn(x0, 0.61, z0, x1 - doorTh, h, z1, { col: 0x45494f, rough: 0.28, metal: 0.72 });
    const backPlate = sb.furn(x1 - doorTh - 0.015, 0.65, z0 + 0.04, x1 - doorTh + 0.005, h - 0.05, z1 - 0.04, { col: 0xeaf2f7, rough: 0.35, castShadow: false });
    const lightMesh = sb.furn(x1 - doorTh - 0.01, h - 0.07, z0 + 0.14, x1 - doorTh + 0.012, h - 0.045, z1 - 0.14, {
      col: 0xe8f7ff, emis: 2.2, emisCol: 0xd8f2ff, castShadow: false,
    });
    lightMesh.visible = false;
    const fzHandle = sb.furn(x1, 0.52, z0 + 0.14, x1 + 0.022, 0.54, z1 - 0.14, { col: 0xc8ccd2, rough: 0.20, metal: 0.92 });
    hitMeshes.push(fz, back, backPlate, fzHandle);

    const leafD = d * 0.5 - 0.006;
    const leafH = h - 0.625;
    const pNorth = new THREE.Group();
    pNorth.position.set(gx(x1 - doorTh * 0.5), 0.62, gz(z0));
    sb.root.add(pNorth);
    const nDoor = sb.addMesh(new THREE.BoxGeometry(doorTh, leafH, leafD), doorMat, { parent: pNorth });
    nDoor.position.set(0, leafH * 0.5, leafD * 0.5);
    const nHandle = sb.addMesh(new THREE.BoxGeometry(0.022, 0.58, 0.018), handleMat, { parent: pNorth });
    nHandle.position.set(doorTh * 0.5 + 0.012, leafH * 0.42, leafD - 0.032);

    const pSouth = new THREE.Group();
    pSouth.position.set(gx(x1 - doorTh * 0.5), 0.62, gz(z1));
    sb.root.add(pSouth);
    const sDoor = sb.addMesh(new THREE.BoxGeometry(doorTh, leafH, leafD), doorMat, { parent: pSouth });
    sDoor.position.set(0, leafH * 0.5, -leafD * 0.5);
    const sHandle = sb.addMesh(new THREE.BoxGeometry(0.022, 0.58, 0.018), handleMat, { parent: pSouth });
    sHandle.position.set(doorTh * 0.5 + 0.012, leafH * 0.42, -leafD + 0.032);

    hitMeshes.push(nDoor, nHandle, sDoor, sHandle);
    sb.interactions.register({
      id: 'door_fridge',
      type: 'hinge',
      label: 'French-Door Fridge',
      axis: 'y',
      pivots: [
        { group: pNorth, closedAngle: 0, openAngle: 1.48 },
        { group: pSouth, closedAngle: 0, openAngle: -1.48 },
      ],
      open: false,
      progress: 0,
      lightMesh,
      isDoorGroup: true,
    }, hitMeshes);
  } else if (faceDir === 'W') {
    // Vented Parallel Galley East-spine orientation: facing West (-X) into the 1.39m central galley aisle!
    const fz = sb.furn(x0, 0.02, z0, x1, 0.61, z1, { col: 0x45494f, rough: 0.28, metal: 0.72 });
    const back = sb.furn(x0 + doorTh, 0.61, z0, x1, h, z1, { col: 0x45494f, rough: 0.28, metal: 0.72 });
    const backPlate = sb.furn(x0 + doorTh - 0.005, 0.65, z0 + 0.04, x0 + doorTh + 0.015, h - 0.05, z1 - 0.04, { col: 0xeaf2f7, rough: 0.35, castShadow: false });
    const lightMesh = sb.furn(x0 + doorTh - 0.012, h - 0.07, z0 + 0.14, x0 + doorTh + 0.01, h - 0.045, z1 - 0.14, {
      col: 0xe8f7ff, emis: 2.2, emisCol: 0xd8f2ff, castShadow: false,
    });
    lightMesh.visible = false;
    for (const sy of [0.92, 1.24, 1.54]) {
      const sg = new THREE.BoxGeometry(0.05, 0.012, d - 0.09);
      const sm = sb.addMesh(sg, shelfMat, { castShadow: false });
      sm.position.set(gx(x0 + doorTh + 0.01), sy, gz((z0 + z1) * 0.5));
      hitMeshes.push(sm);
    }
    const fzHandle = sb.furn(x0 - 0.022, 0.52, z0 + 0.14, x0, 0.54, z1 - 0.14, { col: 0xc8ccd2, rough: 0.20, metal: 0.92 });
    hitMeshes.push(fz, back, backPlate, fzHandle);

    const leafD = d * 0.5 - 0.006;
    const leafH = h - 0.625;
    const pNorth = new THREE.Group();
    pNorth.position.set(gx(x0 + doorTh * 0.5), 0.62, gz(z0));
    sb.root.add(pNorth);
    const nDoor = sb.addMesh(new THREE.BoxGeometry(doorTh, leafH, leafD), doorMat, { parent: pNorth });
    nDoor.position.set(0, leafH * 0.5, leafD * 0.5);
    const nHandle = sb.addMesh(new THREE.BoxGeometry(0.022, 0.58, 0.018), handleMat, { parent: pNorth });
    nHandle.position.set(-doorTh * 0.5 - 0.012, leafH * 0.42, leafD - 0.032);

    const pSouth = new THREE.Group();
    pSouth.position.set(gx(x0 + doorTh * 0.5), 0.62, gz(z1));
    sb.root.add(pSouth);
    const sDoor = sb.addMesh(new THREE.BoxGeometry(doorTh, leafH, leafD), doorMat, { parent: pSouth });
    sDoor.position.set(0, leafH * 0.5, -leafD * 0.5);
    const sHandle = sb.addMesh(new THREE.BoxGeometry(0.022, 0.58, 0.018), handleMat, { parent: pSouth });
    sHandle.position.set(-doorTh * 0.5 - 0.012, leafH * 0.42, -leafD + 0.032);

    hitMeshes.push(nDoor, nHandle, sDoor, sHandle);
    sb.interactions.register({
      id: 'door_fridge',
      type: 'hinge',
      label: 'French-Door Fridge',
      axis: 'y',
      pivots: [
        { group: pNorth, closedAngle: 0, openAngle: -1.48 },
        { group: pSouth, closedAngle: 0, openAngle: 1.48 },
      ],
      open: false,
      progress: 0,
      lightMesh,
      isDoorGroup: true,
    }, hitMeshes);
  }
}

// Interactive Stacked Front-Loading Washer + Heat-Pump Dryer Tower (Hinged Porthole Glass Doors!)
export function addStackedWasherDryer(sb, pal) {
  const x0 = 0.14, x1 = 0.76, z0 = 5.56, z1 = 6.18;
  const cz = (z0 + z1) * 0.5;
  sb.contactAO(x0, z0, x1, z1, 0.10);

  const units = sb.state.wallHeightMode === 'low'
    ? [{ id: 'door_washer', label: 'Washer Door', y0: 0, y1: 0.45, door: false }]
    : [
        { id: 'door_washer', label: 'Washer Door', y0: 0, y1: 0.81, door: true },
        { id: 'door_dryer', label: 'Heat-Pump Dryer Door', y0: 0.845, y1: 1.65, door: true },
      ];

  for (const u of units) {
    sb.pillBox(x0, u.y0, z0, x1, u.y1, z1, { col: 0xf7f7f5, r: 0.024, bevTop: 0.008, rough: 0.22, clearcoat: 0.40 });
    if (u.door) {
      const cy = u.y0 + 0.39;
      // Interior brushed stainless drum visible when glass porthole opens!
      sb.discX(x1 + 0.002, cy, cz, 0.17, 'E', { col: 0x626870, rough: 0.28, metal: 0.85 });
      sb.furn(x1 - 0.004, u.y1 - 0.13, z0 + 0.04, x1 + 0.006, u.y1 - 0.03, z1 - 0.04, { col: 0x1e2024, rough: 0.25 });
      sb.discX(x1 + 0.010, u.y1 - 0.08, cz, 0.032, 'E', { col: 0xc8ccd2, rough: 0.20, metal: 0.90 });

      // Hinged Porthole Door pivoting at South rim (cz + 0.20) swinging cleanly East-South into Service Yard!
      const pivot = new THREE.Group();
      pivot.position.set(gx(x1 + 0.008), cy, gz(cz + 0.20));
      sb.root.add(pivot);

      const bezelGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.024, 24);
      bezelGeo.rotateZ(Math.PI / 2);
      const bezel = sb.addMesh(bezelGeo, sb.getMaterial({ col: 0x26282c, rough: 0.22, metal: 0.78 }), { parent: pivot });
      bezel.position.set(0.010, 0, -0.20);

      const glassGeo = new THREE.CylinderGeometry(0.165, 0.165, 0.030, 24);
      glassGeo.rotateZ(Math.PI / 2);
      const glass = sb.addMesh(glassGeo, sb.getMaterial({ col: 0x14181f, rough: 0.08, metal: 0.35, clearcoat: 1.0 }), { parent: pivot });
      glass.position.set(0.012, 0, -0.20);

      sb.interactions.register({
        id: u.id,
        type: 'hinge',
        label: u.label,
        axis: 'y',
        pivots: [{ group: pivot, closedAngle: 0, openAngle: -1.65 }],
        open: false,
        progress: 0,
        isDoorGroup: false,
      }, [bezel, glass]);
    }
  }
  if (sb.state.wallHeightMode !== 'low') {
    sb.pillBox(x0, 0.81, z0, x1 + 0.02, 0.845, z1, { tex: 'veneer', col: pal.wood, r: 0.01, rough: 0.38 });
  }
}

// Open-Air Exterior HDB 5-Pole Stainless Steel Clothes-Drying Rack
export function addClothesDryingRack(sb, pal, bare) {
  const metal = { col: 0xc2c7ce, rough: 0.24, metal: 0.88 };
  for (const bx of [0.36, 2.18]) {
    sb.furn(bx - 0.018, 1.04, Z.SY_PARAPET - 0.36, bx + 0.018, 1.08, Z.SY_PARAPET - 0.04, metal);
  }
  for (let i = 0; i < 5; i++) {
    const pz = Z.SY_PARAPET - 0.34 + i * 0.072;
    sb.tube([[0.32, 1.07, pz], [2.22, 1.07, pz]], 0.009, 6, 8, metal);
  }
  if (!bare && sb.state.wallHeightMode !== 'low') {
    sb.pillBox(0.65, 0.64, Z.SY_PARAPET - 0.355, 1.08, 1.07, Z.SY_PARAPET - 0.325, { tex: 'linen', col: pal.sofa, r: 0.012, rough: 0.92 });
    sb.pillBox(1.22, 0.68, Z.SY_PARAPET - 0.283, 1.60, 1.07, Z.SY_PARAPET - 0.253, { tex: 'linen', col: pal.pop2, r: 0.012, rough: 0.92 });
  }
}

// Slim Countertop Tankless Water Purifier
export function addWaterPurifier(sb, cx, cz, yBase, faceDir) {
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
  sb.sphere(isE ? cx + w / 2 + 0.004 : cx, yBase + 0.30, isE ? cz : cz + d / 2 + 0.004, 0.008, 0.008, 0.008, {
    col: 0x66ccff, emis: sb.state.interiorLights ? 1.8 : 0.2, castShadow: false,
  });
  sb.lathe(sx, sz, [[0.024, yBase + 0.016], [0.030, yBase + 0.105]], 14, {
    col: 0xe6f2f7, rough: 0.08, opacity: 0.55, castShadow: false,
  });
}

// Ceremonial Matcha Set
export function addMatchaSet(sb, cx, cz, yBase, faceDir, pal) {
  const isE = faceDir === 'E';
  const tw = isE ? 0.20 : 0.30;
  const td = isE ? 0.30 : 0.20;
  sb.pillBox(cx - tw / 2, yBase, cz - td / 2, cx + tw / 2, yBase + 0.018, cz + td / 2, {
    tex: 'veneer', col: pal.wood, r: 0.02, bevTop: 0.005, rough: 0.36,
  });
  const bx = isE ? cx : cx - 0.065;
  const bz = isE ? cz - 0.065 : cz;
  sb.lathe(bx, bz, [
    [0.036, yBase + 0.018], [0.060, yBase + 0.048], [0.066, yBase + 0.095], [0.058, yBase + 0.095],
  ], 18, { col: 0x2e352e, rough: 0.35, clearcoat: 0.45 });
  sb.cylinder(bx, yBase + 0.072, bz, yBase + 0.082, 0.054, 0.054, 16, { col: 0x4f8c3d, rough: 0.45 });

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

// Specialty Pour-Over Coffee Station
export function addPourOverSet(sb, cx, cz, yBase, faceDir, pal) {
  const isE = faceDir === 'E';
  const dx = isE ? 0 : 0.11;
  const dz = isE ? 0.11 : 0;

  const sx = cx - dx, sz = cz - dz;
  sb.pillBox(sx - 0.068, yBase, sz - 0.068, sx + 0.068, yBase + 0.022, sz + 0.068, { col: 0x1b1c1f, r: 0.012, rough: 0.30 });
  sb.lathe(sx, sz, [
    [0.052, yBase + 0.022], [0.058, yBase + 0.065], [0.042, yBase + 0.115], [0.046, yBase + 0.13],
  ], 18, { col: 0x422514, rough: 0.12, clearcoat: 0.90 });
  sb.lathe(sx, sz, [
    [0.018, yBase + 0.125], [0.062, yBase + 0.215], [0.056, yBase + 0.215],
  ], 18, { col: pal.pop1, rough: 0.26, clearcoat: 0.55 });

  const kx = cx + dx, kz = cz + dz;
  sb.pillBox(kx - 0.072, yBase, kz - 0.072, kx + 0.072, yBase + 0.022, kz + 0.072, { col: 0x18191c, r: 0.014, rough: 0.32 });
  sb.lathe(kx, kz, [
    [0.064, yBase + 0.022], [0.060, yBase + 0.10], [0.054, yBase + 0.165], [0.058, yBase + 0.175],
  ], 20, { col: 0x1b1c1f, rough: 0.34, metal: 0.35 });
  sb.cylinder(kx, yBase + 0.175, kz, yBase + 0.195, 0.016, 0.018, 12, { col: pal.wood, rough: 0.42 });

  const spDirX = isE ? 0 : -1;
  const spDirZ = isE ? -1 : 0;
  sb.tube([
    [kx + spDirX * 0.058, yBase + 0.055, kz + spDirZ * 0.058],
    [kx + spDirX * 0.105, yBase + 0.095, kz + spDirZ * 0.105],
    [kx + spDirX * 0.125, yBase + 0.165, kz + spDirZ * 0.125],
    [kx + spDirX * 0.145, yBase + 0.172, kz + spDirZ * 0.145],
  ], 0.007, 16, 8, { col: 0x1b1c1f, rough: 0.32, metal: 0.40 });

  sb.tube([
    [kx - spDirX * 0.055, yBase + 0.14, kz - spDirZ * 0.055],
    [kx - spDirX * 0.105, yBase + 0.13, kz - spDirZ * 0.105],
    [kx - spDirX * 0.100, yBase + 0.06, kz - spDirZ * 0.100],
  ], 0.010, 10, 8, { col: pal.wood, rough: 0.40 });
}

// Floating Oak Coffee Bean Bag Display Ledges with Brass Guard Rails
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
      sb.pillBox(cx - length / 2, yS, cz, cx + length / 2, yS + 0.026, cz + depth, { tex: 'veneer', col: pal.wood, r: 0.008, rough: 0.36 });
      sb.tube([[cx - length / 2 + 0.02, yS + 0.052, cz + depth - 0.015], [cx + length / 2 - 0.02, yS + 0.052, cz + depth - 0.015]], 0.0045, 4, 8, {
        col: pal.brass, rough: 0.22, metal: 0.90,
      });
      if (li === 0 && sb.state.interiorLights) {
        sb.furn(cx - length / 2 + 0.04, yS - 0.012, cz + 0.02, cx + length / 2 - 0.04, yS, cz + 0.04, { col: 0xffe6b0, emis: 2.0, castShadow: false });
      }
      const count = Math.max(4, Math.floor(length / 0.22));
      for (let i = 0; i < count; i++) {
        const bx = cx - length / 2 + 0.12 + i * ((length - 0.24) / Math.max(1, count - 1));
        if (i === count - 1) {
          sb.cylinder(bx, yS + 0.026, cz + 0.07, yS + 0.155, 0.036, 0.036, 14, { col: 0x5c4230, rough: 0.42 });
          sb.cylinder(bx, yS + 0.155, cz + 0.07, yS + 0.17, 0.037, 0.037, 14, { col: pal.wood, rough: 0.38 });
        } else {
          sb.pillBox(bx - 0.038, yS + 0.026, cz + 0.035, bx + 0.038, yS + 0.165, cz + 0.10, { col: bagCols[(i + li * 2) % bagCols.length], r: 0.01, rough: 0.72 });
          sb.furn(bx - 0.026, yS + 0.07, cz + 0.098, bx + 0.026, yS + 0.135, cz + 0.104, { col: 0xf7f4ec, rough: 0.80, castShadow: false });
        }
      }
    } else {
      sb.pillBox(cx, yS, cz - length / 2, cx + depth, yS + 0.026, cz + length / 2, { tex: 'veneer', col: pal.wood, r: 0.008, rough: 0.36 });
      sb.tube([[cx + depth - 0.015, yS + 0.052, cz - length / 2 + 0.02], [cx + depth - 0.015, yS + 0.052, cz + length / 2 - 0.02]], 0.0045, 4, 8, {
        col: pal.brass, rough: 0.22, metal: 0.90,
      });
      if (li === 0 && sb.state.interiorLights) {
        sb.furn(cx + 0.02, yS - 0.012, cz - length / 2 + 0.04, cx + 0.04, yS, cz + length / 2 - 0.04, { col: 0xffe6b0, emis: 2.0, castShadow: false });
      }
      const count = Math.max(4, Math.floor(length / 0.22));
      for (let i = 0; i < count; i++) {
        const bz = cz - length / 2 + 0.12 + i * ((length - 0.24) / Math.max(1, count - 1));
        sb.pillBox(cx + 0.035, yS + 0.026, bz - 0.038, cx + 0.10, yS + 0.165, bz + 0.038, { col: bagCols[(i + li * 2) % bagCols.length], r: 0.01, rough: 0.72 });
      }
    }
  });
}

// Tier 3: Autonomous Smart LiDAR Robot Vacuum + Auto-Wash Dock (Click to Launch Live Test Cruise!)
export function addRoboVacDock(sb, cx, cz, faceDir) {
  const dir = faceDir === 'S' ? 1 : -1;
  const tz0 = dir > 0 ? cz - 0.20 : cz + 0.02;
  const tz1 = dir > 0 ? cz - 0.02 : cz + 0.20;
  const dock = sb.pillBox(cx - 0.17, 0.0, tz0, cx + 0.17, 0.45, tz1, {
    col: 0xf4f3ef, r: 0.035, bevTop: 0.015, rough: 0.24, clearcoat: 0.45,
  });

  // Independent movable LiDAR vacuum puck group!
  const vz = cz + dir * 0.05;
  const puckGroup = new THREE.Group();
  puckGroup.position.set(gx(cx), 0, gz(vz));
  sb.root.add(puckGroup);

  const body = sb.addMesh(new THREE.CylinderGeometry(0.165, 0.165, 0.085, 24), sb.getMaterial({ col: 0xfbfbfa, rough: 0.22, clearcoat: 0.65 }), { parent: puckGroup });
  body.position.y = 0.052;
  const lidar = sb.addMesh(new THREE.CylinderGeometry(0.045, 0.045, 0.032, 16), sb.getMaterial({ col: 0x24262a, rough: 0.26, metal: 0.55 }), { parent: puckGroup });
  lidar.position.set(0, 0.11, -dir * 0.02);
  const led = sb.addMesh(new THREE.SphereGeometry(0.009, 10, 8), sb.getMaterial({ col: 0x4ae08a, emis: 2.0, emisCol: 0x4ae08a }), { parent: puckGroup, castShadow: false });
  led.position.set(0, 0.098, dir * 0.09);

  // Build collision-free local-floor cruise loop starting right in front of whichever dock is active!
  const exitPt = [cx, vz + dir * 0.48];
  const waypoints = [
    exitPt,
    [4.88, 9.55], // Clear Dining/Living throat
    [5.22, 10.65],
    [5.35, 11.78], // Clear West of Coffee Table
    [7.28, 11.86], // Along TV Console front
    [7.35, 10.75], // Between Sofa & Coffee Table
    [4.85, 10.15], // Foyer loop
    [3.55, 10.35],
    [4.85, 9.95],
    exitPt,
  ];

  sb.interactions.register({
    id: 'robovac_main',
    type: 'robovac',
    label: 'Smart LiDAR Robo-Vac',
    puckGroup,
    dockPos: [cx, vz],
    waypoints,
    active: false,
    returning: false,
    pathIdx: 0,
  }, [dock, body, lidar, led]);
}

// Tier 3: Interactive Inverter Split Air-Con FCU (Motorized Louver + Animated Cool-Airflow Stream!)
export function addAirconUnit(sb, cx, cz, faceDir, width = 0.88, pal, trunkToX = null, acId = null, acLabel = 'Air-Con Unit') {
  if (sb.state.wallHeightMode === 'low') return;
  const isFull = sb.state.wallHeightMode === 'full';
  const y0 = isFull ? 2.16 : 1.32;
  const y1 = isFull ? 2.44 : 1.56;
  const depth = 0.21;
  const dir = faceDir === 'S' ? 1 : -1;

  const z0 = dir > 0 ? cz : cz - depth;
  const z1 = dir > 0 ? cz + depth : cz;
  const body = sb.pillBox(cx - width / 2, y0, z0, cx + width / 2, y1, z1, {
    col: 0xf9f9f7, r: 0.025, bevTop: 0.014, rough: 0.24, clearcoat: 0.35, group: 'appliances',
  });
  const frontZ = dir > 0 ? z1 + 0.002 : z0 - 0.002;
  const ventStrip = sb.furn(cx - width * 0.44, y0 + 0.035, Math.min(frontZ, frontZ - dir * 0.012), cx + width * 0.44, y0 + 0.075, Math.max(frontZ, frontZ - dir * 0.012), {
    col: 0x1c1e22, rough: 0.50, castShadow: false,
  });
  const acLed = sb.sphere(cx + (dir > 0 ? width * 0.38 : -width * 0.38), y0 + 0.095, frontZ, 0.007, 0.007, 0.007, {
    col: 0x4ae090, emis: sb.state.interiorLights ? 1.8 : 0.2, castShadow: false,
  });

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

  // Motorized louver flap + 3 curved translucent cool-airflow ribbons (visible when clicked ON!)
  const louverPivot = new THREE.Group();
  louverPivot.position.set(gx(cx), y0 + 0.042, gz(frontZ));
  sb.root.add(louverPivot);
  const louverMesh = sb.addMesh(
    new THREE.BoxGeometry(width * 0.86, 0.032, 0.008),
    sb.getMaterial({ col: 0xf2f2ef, rough: 0.30 }),
    { parent: louverPivot, castShadow: false },
  );

  const airflowGroup = new THREE.Group();
  airflowGroup.visible = false;
  sb.root.add(airflowGroup);
  for (const offsetX of [-width * 0.28, 0, width * 0.28]) {
    const pts = [
      new THREE.Vector3(gx(cx + offsetX), y0 + 0.03, gz(frontZ + dir * 0.05)),
      new THREE.Vector3(gx(cx + offsetX), y0 - 0.24, gz(frontZ + dir * 0.65)),
      new THREE.Vector3(gx(cx + offsetX), y0 - 0.62, gz(frontZ + dir * 1.45)),
      new THREE.Vector3(gx(cx + offsetX), y0 - 0.96, gz(frontZ + dir * 2.15)),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeGeo = new THREE.TubeGeometry(curve, 18, 0.028, 8, false);
    const airMat = sb.getMaterial({
      col: 0x72dcff,
      emis: 0.85,
      emisCol: 0x5ccfff,
      rough: 0.35,
      opacity: 0.45,
      unique: true,
    });
    const ribbon = sb.addMesh(tubeGeo, airMat, { parent: airflowGroup, castShadow: false, receiveShadow: false });
    ribbon.userData.ignoreRaycast = true;
  }

  const id = acId || `ac_${Math.round(cx * 10)}_${Math.round(cz * 10)}`;
  sb.interactions.register({
    id,
    type: 'ac',
    label: acLabel,
    louverPivot,
    louverClosed: 0,
    louverOpen: dir > 0 ? -0.78 : 0.78,
    airflowGroup,
    open: false,
    progress: 0,
    flowPhase: 0,
  }, [body, louverMesh, ventStrip, acLed]);

  sb.meta.acUnits.push({ id, label: acLabel, cx, cz, y0, y1, faceDir, width });
}

// Authentic Singapore HDB System-4 (or System-5) Outdoor Aircon Condenser
export function addOutdoorACUnit(sb) {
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

// Tier 3: Interactive Animated 3-Blade Solid-Oak DC Ceiling Fan (Click to Cycle Speeds Off → Gentle → Med → Turbo!)
export function addCeilingFan(sb, lcx, lcz, radius = 0.58, pal, angleOffset = 0.35, fanId = 'fan_room', fanLabel = 'Ceiling Fan') {
  if (!sb.state.showFans || sb.state.wallHeightMode !== 'full') return;
  const yCeil = 2.58;

  const canopy = sb.cylinder(lcx, yCeil - 0.065, lcz, yCeil, 0.058, 0.068, 18, { col: 0xf4f3ef, rough: 0.30, castShadow: false });
  const rod = sb.cylinder(lcx, yCeil - 0.165, lcz, yCeil - 0.055, 0.015, 0.015, 12, { col: pal.brass, rough: 0.22, metal: 0.90, castShadow: false });

  const rotor = new THREE.Group();
  rotor.position.set(gx(lcx), yCeil - 0.195, gz(lcz));
  rotor.rotation.y = angleOffset;
  sb.root.add(rotor);
  sb.fanRotors.push(rotor);

  const hubPts = [
    new THREE.Vector2(0.088, -0.042),
    new THREE.Vector2(0.104, -0.012),
    new THREE.Vector2(0.102, 0.028),
    new THREE.Vector2(0.068, 0.044),
  ];
  const hubGeo = new THREE.LatheGeometry(hubPts, 24);
  const hubMesh = sb.addMesh(hubGeo, sb.getMaterial({ col: 0xf6f5f1, rough: 0.28 }), { parent: rotor, castShadow: false });

  const domePts = [
    new THREE.Vector2(0.002, -0.078),
    new THREE.Vector2(0.068, -0.068),
    new THREE.Vector2(0.095, -0.042),
  ];
  const domeGeo = new THREE.LatheGeometry(domePts, 24);
  const lit = Boolean(sb.state.interiorLights);
  const domeMesh = sb.addMesh(domeGeo, sb.getMaterial({
    col: lit ? 0xfff3d8 : 0xe4e2dc,
    rough: 0.65,
    emis: lit ? 1.85 : 0.0,
    emisCol: 0xffe4ad,
  }), { parent: rotor, castShadow: false });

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
  bladeGeo.rotateX(Math.PI / 2);
  bladeGeo.rotateX(0.14);

  const bladeMat = sb.getMaterial({
    col: pal.wood,
    tex: 'veneer',
    rough: 0.56,
    repeatX: 1.4,
    repeatY: 1.4,
  });

  const hitMeshes = [canopy, rod, hubMesh, domeMesh];
  for (let k = 0; k < 3; k++) {
    const holder = new THREE.Group();
    holder.rotation.y = (k * Math.PI * 2) / 3;
    const mesh = sb.addMesh(bladeGeo, bladeMat, { parent: holder, castShadow: true, receiveShadow: false });
    mesh.position.y = 0.005;
    rotor.add(holder);
    hitMeshes.push(mesh);
  }

  sb.interactions.register({
    id: fanId,
    type: 'fan',
    label: fanLabel,
    rotor,
    speedIndex: 1,
    speeds: [0, 1.35, 3.1, 5.6],
    speedNames: ['Off', 'Gentle', 'Medium', 'Turbo'],
    currentSpeed: 1.35,
  }, hitMeshes);

  sb.meta.ceilingFans.push({ id: fanId, label: fanLabel, cx: lcx, cz: lcz, radius });
}

// =========================================================================
// FAN-SAFE SINGAPORE HDB BTO CEILING LIGHTING FIXTURES (4 STYLES)
// =========================================================================

export function addFlushLamp(sb, lcx, lcz, radius = 0.14, pal, woodRim = false, zone = 'room') {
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
  sb.meta.ceilingLights.push({ kind: 'flush', zone, cx: lcx, cz: lcz, radius });
}

export function addLinearBatten(sb, x0, z0, x1, z1, zone = 'utility') {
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
  sb.meta.ceilingLights.push({ kind: 'batten', zone, cx: (x0 + x1) * 0.5, cz: (z0 + z1) * 0.5 });
}

export function addWallCove(sb, x0, z0, x1, z1, pal, zone = 'cove') {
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
  sb.meta.ceilingLights.push({ kind: 'cove', zone, cx: (x0 + x1) * 0.5, cz: (z0 + z1) * 0.5 });
}

export function addDownlight(sb, lcx, lcz, zone = 'room') {
  if (sb.state.wallHeightMode !== 'full' || !sb.state.interiorLights) return;
  const yCeil = 2.58;
  sb.cylinder(lcx, yCeil - 0.014, lcz, yCeil, 0.056, 0.056, 18, { col: 0xf6f5f1, rough: 0.36, castShadow: false });
  sb.cylinder(lcx, yCeil - 0.020, lcz, yCeil - 0.011, 0.040, 0.040, 18, {
    col: 0xfff0cc, rough: 0.48, emis: 2.0, emisCol: 0xffde9e, castShadow: false,
  });
  sb.meta.ceilingLights.push({ kind: 'downlight', zone, cx: lcx, cz: lcz });
}

export function addTrackLight(sb, x0, z0, x1, z1, spotCount = 3, zone = 'utility') {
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
  sb.meta.ceilingLights.push({ kind: 'track', zone, x0, z0, x1, z1, cx: (x0 + x1) * 0.5, cz: (z0 + z1) * 0.5 });
}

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

// Sleek Integrated Under-Cabinet Cooker Hood + Grease Baffle Filters + Exhaust Vent Ducting!
export function addCookerHood(sb, x0, z0, x1, z1, faceDir = 'N', pal, opts = {}) {
  const y0 = 1.50;
  const y1 = 1.58;
  sb.meta.cookerHood = {
    x0, z0, x1, z1, y0, y1, faceDir,
    ventedToYard: Boolean(opts.ventToYardZ),
  };
  if (sb.state.wallHeightMode !== 'full') return;

  const bodyCol = 0x222429;
  const filterCol = 0x9aa0a8;
  const glassCol = 0x14161a;

  // Main slimline matte-charcoal hood housing flush under upper cabinet (62cm clear above 0.88m hob!)
  sb.pillBox(x0, y0, z0, x1, y1, z1, { col: bodyCol, r: 0.012, bevTop: 0.004, rough: 0.34, metal: 0.68 });

  if (faceDir === 'E') {
    // Mounted on solid structural West wall (Parallel Galley) facing East into kitchen aisle!
    const zMid = (z0 + z1) * 0.5;
    // Two stainless aluminum mesh grease baffle filters on underside
    sb.furn(x0 + 0.06, y0 - 0.004, z0 + 0.05, x1 - 0.07, y0 + 0.004, zMid - 0.015, { col: filterCol, rough: 0.30, metal: 0.84, castShadow: false });
    sb.furn(x0 + 0.06, y0 - 0.004, zMid + 0.015, x1 - 0.07, y0 + 0.004, z1 - 0.05, { col: filterCol, rough: 0.30, metal: 0.84, castShadow: false });
    // Glossy front touch-control glass fascia + glowing fan icons
    sb.furn(x1 - 0.012, y0 + 0.012, z0 + 0.03, x1 + 0.006, y1 - 0.012, z1 - 0.03, { col: glassCol, rough: 0.12, clearcoat: 0.90, castShadow: false });
    for (const dz of [-0.07, 0, 0.07]) {
      sb.sphere(x1 + 0.006, (y0 + y1) * 0.5, zMid + dz, 0.004, 0.004, 0.004, { col: 0xdff6ff, emis: 1.8, emisCol: 0x9ce2ff, castShadow: false });
    }
    // Warm under-hood LED cooking task light strip
    if (sb.state.interiorLights) {
      sb.furn(x0 + 0.03, y0 - 0.006, z0 + 0.09, x0 + 0.065, y0 + 0.002, z1 - 0.09, { col: 0xffe4a8, emis: 2.0, castShadow: false });
    }
    // Exhaust ducting chase above upper cabinets running straight North out to the Service Yard!
    if (opts.ventToYardZ) {
      sb.furn(0.11, 2.48, opts.ventToYardZ, 0.32, 2.585, zMid + 0.14, { col: 0xd2d4d8, rough: 0.36, metal: 0.65, castShadow: false });
      // Exterior Service Yard louvered exhaust vent grille
      sb.furn(0.13, 2.47, opts.ventToYardZ - 0.025, 0.30, 2.58, opts.ventToYardZ + 0.005, { col: 0x5c6066, rough: 0.40, metal: 0.75, castShadow: false });
    }
  } else {
    // Mounted on solid structural South wall (L + Peninsula, Open L-Shape, Glass Enclosed) facing North!
    const xMid = (x0 + x1) * 0.5;
    sb.furn(x0 + 0.05, y0 - 0.004, z0 + 0.07, xMid - 0.015, y0 + 0.004, z1 - 0.06, { col: filterCol, rough: 0.30, metal: 0.84, castShadow: false });
    sb.furn(xMid + 0.015, y0 - 0.004, z0 + 0.07, x1 - 0.05, y0 + 0.004, z1 - 0.06, { col: filterCol, rough: 0.30, metal: 0.84, castShadow: false });
    sb.furn(x0 + 0.03, y0 + 0.012, z0 - 0.006, x1 - 0.03, y1 - 0.012, z0 + 0.012, { col: glassCol, rough: 0.12, clearcoat: 0.90, castShadow: false });
    for (const dx of [-0.07, 0, 0.07]) {
      sb.sphere(xMid + dx, (y0 + y1) * 0.5, z0 - 0.006, 0.004, 0.004, 0.004, { col: 0xdff6ff, emis: 1.8, emisCol: 0x9ce2ff, castShadow: false });
    }
    if (sb.state.interiorLights) {
      sb.furn(x0 + 0.09, y0 - 0.006, z1 - 0.065, x1 - 0.09, y0 + 0.002, z1 - 0.03, { col: 0xffe4a8, emis: 2.0, castShadow: false });
    }
    // Concealed top exhaust chase running along South-West pelmet toward Service Yard
    sb.furn(0.11, 2.48, 9.14, xMid + 0.14, 2.585, 9.35, { col: 0xd2d4d8, rough: 0.36, metal: 0.65, castShadow: false });
  }
}

// =========================================================================
// HIS & HERS INDIVIDUAL WFH ROOM FURNITURE (Interactive Electronic Standing Desks!)
// =========================================================================

// Iconic Herman Miller Aeron Ergonomic Chair (Graphite or Mineral Pellicle Mesh + PostureFit SL + Arched Frame)
export function addHermanMillerAeron(sb, cx, cz, faceDir = 'S', seatId = 'seat_wfh_his', opts = {}) {
  const dir = faceDir === 'S' ? 1 : -1;
  const isMineral = opts.finish === 'mineral';
  const label = opts.label || 'Herman Miller Aeron';
  const note = opts.note || 'His Dual-27" + MacBook Pro View';
  sb.contactAO(cx - 0.28, cz - 0.28, cx + 0.28, cz + 0.28, 0.05);

  const graphiteFrame = isMineral
    ? { col: 0xd6d3de, rough: 0.34, metal: 0.42 }
    : { col: 0x2a2d32, rough: 0.34, metal: 0.62 };
  const castAlum = isMineral
    ? { col: 0xc9ccd4, rough: 0.24, metal: 0.82 }
    : { col: 0x3b3f46, rough: 0.28, metal: 0.78 };
  const pellicleMesh = isMineral
    ? { col: 0xb7b2c4, tex: 'linen', rough: 0.86, opacity: 0.92 }
    : { col: 0x1e2024, tex: 'linen', rough: 0.88, opacity: 0.90 };
  const armPadMat = isMineral
    ? { col: 0xc9c4d4, rough: 0.62 }
    : { col: 0x222428, rough: 0.68 };
  const casterCol = isMineral ? 0x62606b : 0x151618;

  // 1. 5-Star Cast Aluminum Base + Twin-Wheel Casters
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 + 0.22;
    const ex = cx + Math.cos(a) * 0.30;
    const ez = cz + Math.sin(a) * 0.30;
    sb.tube([[cx, 0.11, cz], [cx + Math.cos(a) * 0.16, 0.088, cz + Math.sin(a) * 0.16], [ex, 0.062, ez]], 0.015, 10, 8, castAlum);
    sb.cylinder(ex, 0.0, ez, 0.054, 0.025, 0.025, 12, { col: casterCol, rough: 0.50 });
  }
  // Pneumatic cylinder + iconic under-seat tilt mechanism box
  sb.cylinder(cx, 0.09, cz, 0.41, 0.024, 0.024, 14, { col: isMineral ? 0xb4b7c0 : 0x222428, rough: 0.28, metal: 0.85 });
  const tiltBox = sb.pillBox(cx - 0.11, 0.36, cz - 0.12, cx + 0.11, 0.435, cz + 0.10, { ...graphiteFrame, r: 0.022, bevTop: 0.008 });

  // 2. Contoured Aeron Seat Frame Rim + Translucent Pellicle Mesh Pan
  const seatRim = sb.pillBox(cx - 0.265, 0.435, cz - 0.235, cx + 0.265, 0.482, cz + 0.245, {
    ...graphiteFrame, r: 0.10, bevTop: 0.018,
  });
  const seatMesh = sb.pillBox(cx - 0.225, 0.455, cz - 0.20, cx + 0.225, 0.494, cz + 0.205, {
    ...pellicleMesh, r: 0.085, bevTop: 0.014,
  });

  // 3. Signature Arched Aeron Backrest Frame (continuous curved loop!) + Pellicle Mesh
  const bz = cz - dir * 0.22;
  const archPts = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 = left base, 0.5 = top arch center, 1 = right base
    const ang = Math.PI * (1 - t); // PI -> 0
    const ax = cx + Math.cos(ang) * 0.245;
    const ay = 0.52 + Math.sin(ang) * 0.52; // rises smoothly up to 1.04m
    const curveBack = Math.sin(ang) * 0.055; // ergonomic lumbar-to-shoulder S-curve
    const az = bz - dir * curveBack;
    archPts.push([ax, ay, az]);
  }
  const backArch = sb.tube(archPts, 0.019, 28, 10, graphiteFrame);
  // Lower horizontal backrest crossbar
  const backBaseBar = sb.tube([[cx - 0.24, 0.52, bz], [cx, 0.51, bz - dir * 0.02], [cx + 0.24, 0.52, bz]], 0.016, 12, 8, graphiteFrame);
  // Taut curved Pellicle mesh backrest inset
  const backMesh = sb.pillBox(cx - 0.22, 0.54, bz - dir * 0.032 - 0.012, cx + 0.22, 1.00, bz - dir * 0.032 + 0.012, {
    ...pellicleMesh, r: 0.12, bevTop: 0.010,
  });

  // 4. Iconic Rear Y-Frame Cast-Aluminum Spine & PostureFit SL Dual Lumbar Support Pads
  const spineCenter = sb.tube([
    [cx, 0.39, cz - dir * 0.08],
    [cx, 0.44, bz - dir * 0.05],
    [cx, 0.72, bz - dir * 0.085],
  ], 0.018, 14, 10, castAlum);
  const spineL = sb.tube([[cx, 0.70, bz - dir * 0.082], [cx - 0.14, 0.85, bz - dir * 0.068]], 0.012, 8, 8, castAlum);
  const spineR = sb.tube([[cx, 0.70, bz - dir * 0.082], [cx + 0.14, 0.85, bz - dir * 0.068]], 0.012, 8, 8, castAlum);
  const padL = sb.pillBox(cx - 0.14, 0.62, bz - dir * 0.064 - 0.014, cx - 0.025, 0.75, bz - dir * 0.064 + 0.014, { ...graphiteFrame, r: 0.025, bevTop: 0.008 });
  const padR = sb.pillBox(cx + 0.025, 0.62, bz - dir * 0.064 - 0.014, cx + 0.14, 0.75, bz - dir * 0.064 + 0.014, { ...graphiteFrame, r: 0.025, bevTop: 0.008 });

  // 5. Adjustable T-Armrests with Contoured Arm Pads
  const hitMeshes = [tiltBox, seatRim, seatMesh, backArch, backBaseBar, backMesh, spineCenter, spineL, spineR, padL, padR];
  for (const side of [-1, 1]) {
    const ax = cx + side * 0.29;
    hitMeshes.push(
      sb.tube([[cx + side * 0.20, 0.43, cz - dir * 0.08], [ax, 0.46, cz - dir * 0.08], [ax, 0.66, cz - dir * 0.04]], 0.013, 12, 8, castAlum),
      sb.pillBox(ax - 0.042, 0.655, cz - 0.13, ax + 0.042, 0.688, cz + 0.11, { ...armPadMat, r: 0.026, bevTop: 0.010 }),
    );
  }

  if (seatId) {
    sb.registerSeat({
      id: seatId,
      label,
      note,
      localPos: [cx, cz],
      seatHeight: 1.12,
      yaw: faceDir === 'S' ? Math.PI : 0.0,
      pitch: -0.05,
    }, hitMeshes);
  }
}

// Modern Mid-Tower Workstation PC on a Ventilated Walnut & Steel Side Stand (Fractal North Japandi-Tech Style!)
export function addWorkstationPC(sb, cx, cz, faceDir = 'N', pal) {
  const dir = faceDir === 'N' ? -1 : 1; // front intake slats face into the room
  sb.contactAO(cx - 0.18, cz - 0.27, cx + 0.18, cz + 0.27, 0.06);

  // Low ventilated CPU side pedestal (keeps tower off the floor for clean airflow & mopping!)
  const standMat = { col: 0x1e2024, rough: 0.36, metal: 0.72 };
  for (const [dx, dz] of [[-0.145, -0.235], [0.145, -0.235], [-0.145, 0.235], [0.145, 0.235]]) {
    sb.cylinder(cx + dx, 0.0, cz + dz, 0.10, 0.012, 0.012, 10, standMat);
  }
  sb.pillBox(cx - 0.17, 0.095, cz - 0.26, cx + 0.17, 0.122, cz + 0.26, { tex: 'veneer', col: pal.woodDark, r: 0.016, bevTop: 0.005, rough: 0.40 });

  // Mid-Tower Chassis (0.23m W x 0.47m H x 0.45m D, y = 0.122..0.592)
  const x0 = cx - 0.115, x1 = cx + 0.115;
  const z0 = cz - 0.225, z1 = cz + 0.225;
  const y0 = 0.135, y1 = 0.605;
  // Little machined feet under tower
  for (const [fx, fz] of [[x0 + 0.03, z0 + 0.04], [x1 - 0.03, z0 + 0.04], [x0 + 0.03, z1 - 0.04], [x1 - 0.03, z1 - 0.04]]) {
    sb.cylinder(fx, 0.122, fz, y0, 0.014, 0.016, 10, { col: pal.brass, rough: 0.24, metal: 0.85 });
  }
  // Solid matte-charcoal core recessed slightly on +X side for tempered glass view
  sb.pillBox(x0, y0, z0, x1 - 0.012, y1, z1, { col: 0x1a1c20, r: 0.010, bevTop: 0.004, rough: 0.38, metal: 0.42 });
  // Top perforated exhaust grille + brass power button / front USB-C IO
  sb.furn(x0 + 0.025, y1 - 0.002, z0 + 0.04, x1 - 0.035, y1 + 0.006, z1 - 0.05, { col: 0x26282e, rough: 0.62, metal: 0.45, castShadow: false });
  const frontZ = dir < 0 ? z0 : z1;
  sb.cylinder(cx + 0.04, y1, frontZ - dir * 0.025, y1 + 0.008, 0.008, 0.008, 10, { col: pal.brass, rough: 0.22, metal: 0.90, castShadow: false });
  sb.sphere(cx + 0.07, y1 + 0.006, frontZ - dir * 0.025, 0.005, 0.005, 0.005, { col: 0xffd28a, emis: 2.0, emisCol: 0xffc46b, castShadow: false });

  // Vertical Walnut Front Intake Slats (Japandi Fractal-North signature!)
  for (let i = 0; i < 6; i++) {
    const sx = x0 + 0.022 + i * ((0.23 - 0.044) / 5);
    sb.furn(sx - 0.008, y0 + 0.018, frontZ + dir * 0.002, sx + 0.008, y1 - 0.018, frontZ + dir * 0.014, {
      tex: 'veneer', col: pal.wood, rough: 0.44, castShadow: false,
    });
  }

  // Tempered-Glass Right (+X) Side Panel showing subtle glowing workstation hardware inside!
  const glassX = x1 - 0.002;
  const gGeo = new THREE.PlaneGeometry(0.39, 0.41);
  gGeo.rotateY(Math.PI / 2);
  const gMesh = sb.addMesh(gGeo, sb.getGlassMaterial(0.26, 0x1e242c), { castShadow: false, receiveShadow: false });
  gMesh.position.set(gx(glassX), (y0 + y1) * 0.5, gz(cz));
  // Subtle interior GPU LED strip + CPU AIO pump ring + warm intake glow visible through glass
  sb.furn(x1 - 0.014, y0 + 0.16, cz - 0.11, x1 - 0.006, y0 + 0.175, cz + 0.12, { col: 0xffb86c, emis: 1.65, emisCol: 0xffaa52, castShadow: false });
  sb.discX(x1 - 0.010, y0 + 0.30, cz - dir * 0.03, 0.030, 'E', { col: 0x72dcff, emis: 1.45, emisCol: 0x60d4ff, castShadow: false });
  sb.furn(x1 - 0.014, y0 + 0.27, cz + dir * 0.045, x1 - 0.007, y0 + 0.34, cz + dir * 0.056, { col: 0xfff0d4, emis: 1.1, emisCol: 0xffe0a8, castShadow: false });
}

// Helper: Build an angled open MacBook clamshell on a standing desk's moving topGroup
function addOpenMacBook(sb, parentGroup, lx, yBase, lz, faceDir, {
  width = 0.35,
  depth = 0.24,
  bodyCol = 0x2b2d31,
  screenCol = 0x2c4b68,
  screenEmis = 0x3b6891,
  yawOffset = -0.26,
  screenTargets = null,
} = {}) {
  const grp = new THREE.Group();
  grp.position.set(gx(lx), yBase, gz(lz));
  grp.rotation.y = faceDir === 'S' ? yawOffset : (Math.PI - yawOffset);
  parentGroup.add(grp);

  const bodyMat = sb.getMaterial({ col: bodyCol, rough: 0.26, metal: 0.82 });
  const keyMat = sb.getMaterial({ col: 0x141518, rough: 0.55 });
  const trackMat = sb.getMaterial({ col: bodyCol, rough: 0.20, metal: 0.78 });

  // Aluminum base chassis
  const baseH = width > 0.32 ? 0.013 : 0.009;
  const base = sb.addMesh(new THREE.BoxGeometry(width, baseH, depth), bodyMat, { parent: grp });
  base.position.set(0, baseH * 0.5, 0);

  // Dark recessed keyboard well & Force Touch trackpad
  const kb = sb.addMesh(new THREE.BoxGeometry(width * 0.84, 0.003, depth * 0.44), keyMat, { parent: grp, castShadow: false });
  kb.position.set(0, baseH + 0.001, 0.018);
  const tp = sb.addMesh(new THREE.BoxGeometry(width * 0.38, 0.002, depth * 0.28), trackMat, { parent: grp, castShadow: false });
  tp.position.set(0, baseH + 0.001, -depth * 0.28);

  // Open clamshell lid hinged at rear (+Z) edge, tilted back +0.28 rad (~106 deg open), screen facing -Z user!
  const lidH = depth * 0.92;
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, baseH, depth * 0.48);
  lidPivot.rotation.x = 0.28;
  grp.add(lidPivot);

  const lidShell = sb.addMesh(new THREE.BoxGeometry(width, lidH, 0.0055), bodyMat, { parent: lidPivot });
  lidShell.position.set(0, lidH * 0.5, 0);

  const screenMat = sb.getMaterial({
    col: screenCol,
    rough: 0.10,
    metal: 0.10,
    clearcoat: 0.90,
    emis: 0.95,
    emisCol: screenEmis,
    unique: true,
  });
  const screenMesh = sb.addMesh(new THREE.BoxGeometry(width - 0.014, lidH - 0.016, 0.003), screenMat, { parent: lidPivot, castShadow: false });
  screenMesh.position.set(0, lidH * 0.5 + 0.002, -0.0035);

  if (screenTargets) screenTargets.push(screenMesh);
  return { group: grp, lidShell, screenMesh, base };
}

// His Electronic Standing Desk (1.76m × 0.76m) + Dual 27" Monitors on Dual Monitor Arms + MacBook Pro!
export function addHisStandingDesk(sb, cx, cz, faceDir = 'S', pal) {
  const dir = faceDir === 'S' ? 1 : -1;
  const w = 1.76, d = 0.76;
  const x0 = cx - w * 0.5, x1 = cx + w * 0.5;
  const z0 = cz - d * 0.5, z1 = cz + d * 0.5;
  const backZ = dir > 0 ? z1 : z0;
  const frontZ = dir > 0 ? z0 : z1;
  const deskY = 0.74;
  sb.contactAO(x0, z0, x1, z1, 0.10);

  const frameMatOpts = { col: 0x1b1d21, rough: 0.34, metal: 0.74 };

  // 1. Fixed Lower Dual-Motor T-Frame Steel Legs (always grounded on floor!)
  const legXs = [x0 + 0.16, x1 - 0.16];
  const deskHits = [];
  for (const lx of legXs) {
    sb.pillBox(lx - 0.036, 0.0, cz - 0.33, lx + 0.036, 0.030, cz + 0.33, { ...frameMatOpts, r: 0.016, bevTop: 0.005 });
    deskHits.push(sb.furn(lx - 0.035, 0.030, cz - 0.035, lx + 0.035, 0.66, cz + 0.035, frameMatOpts));
  }

  // 2. Motorized Rising topGroup (Tabletop + Inner Telescopic Columns + Keypad + Dual Arms + Dual 27" + MacBook Pro!)
  const topGroup = new THREE.Group();
  sb.root.add(topGroup);

  for (const lx of legXs) {
    // Inner telescopic columns stay nested 6cm inside outer sleeves even at full +0.38m standing height!
    deskHits.push(sb.furn(lx - 0.026, 0.22, cz - 0.026, lx + 0.026, deskY - 0.035, cz + 0.026, { ...frameMatOpts, parent: topGroup }));
  }
  // Under-desk dual-motor steel beam & rear cable management tray
  deskHits.push(
    sb.furn(x0 + 0.14, deskY - 0.072, cz - 0.03, x1 - 0.14, deskY - 0.035, cz + 0.03, { ...frameMatOpts, parent: topGroup }),
    sb.furn(x0 + 0.30, deskY - 0.12, backZ - dir * 0.14, x1 - 0.30, deskY - 0.035, backZ - dir * 0.05, { col: 0x222428, rough: 0.45, metal: 0.60, parent: topGroup, castShadow: false }),
  );

  // Beveled Solid Oak/Walnut Tabletop
  const tabletop = sb.pillBox(x0, deskY - 0.035, z0, x1, deskY, z1, {
    tex: 'veneer', col: pal.wood, r: 0.026, bevTop: 0.008, rough: 0.34, parent: topGroup,
  });
  deskHits.push(tabletop);

  // Digital Height Control Keypad under front right-hand edge (relative to seated user!)
  const kpX = dir > 0 ? (x0 + 0.17) : (x1 - 0.17);
  const kpZ0 = Math.min(frontZ, frontZ + dir * 0.06);
  const kpZ1 = Math.max(frontZ, frontZ + dir * 0.06);
  deskHits.push(
    sb.pillBox(kpX - 0.07, deskY - 0.056, kpZ0 - dir * 0.012, kpX + 0.07, deskY - 0.034, kpZ1 - dir * 0.012, { col: 0x16181c, r: 0.008, rough: 0.30, parent: topGroup, castShadow: false }),
    sb.furn(kpX - 0.035, deskY - 0.050, frontZ - dir * 0.015, kpX + 0.015, deskY - 0.040, frontZ - dir * 0.008, { col: 0x6ee7ff, emis: 1.9, emisCol: 0x4fd8ff, parent: topGroup, castShadow: false }),
  );

  // 3. Dual Articulated Gas-Spring Monitor Arms (mounted at back center-right of tabletop)
  const armBaseX = cx + 0.14;
  const clampZ = backZ - dir * 0.045;
  sb.furn(armBaseX - 0.055, deskY - 0.042, clampZ - 0.04, armBaseX + 0.055, deskY + 0.026, clampZ + 0.04, { ...frameMatOpts, parent: topGroup });
  sb.cylinder(armBaseX, deskY + 0.02, clampZ, deskY + 0.35, 0.019, 0.019, 14, { ...frameMatOpts, parent: topGroup });

  // Dual 27" Monitors (true 27" 16:9 scale: 0.61m W × 0.36m H) ergonomically angled inward!
  const monW = 0.61, monH = 0.36;
  const monY = deskY + 0.34; // bottom at deskY+0.16 (0.90m sit / 1.28m stand), top at 1.26m sit / 1.64m stand
  const monZ = backZ - dir * 0.16;
  const leftMonX = cx - 0.17;
  const rightMonX = cx + 0.45;

  // Articulated left & right gas-spring arms reaching from pole to both VESA backs
  sb.tube([
    [armBaseX, deskY + 0.22, clampZ],
    [armBaseX - 0.16, deskY + 0.30, backZ - dir * 0.06],
    [leftMonX, monY, monZ + dir * 0.025],
  ], 0.014, 14, 8, { ...frameMatOpts, parent: topGroup });
  sb.tube([
    [armBaseX, deskY + 0.22, clampZ],
    [armBaseX + 0.16, deskY + 0.30, backZ - dir * 0.06],
    [rightMonX, monY, monZ + dir * 0.025],
  ], 0.014, 14, 8, { ...frameMatOpts, parent: topGroup });

  const monitorTargets = [];
  const monitorHits = [];
  const monFrameMat = sb.getMaterial({ col: 0x16181c, rough: 0.26, metal: 0.45 });
  const monBarMat = sb.getMaterial({ col: 0x202226, rough: 0.30, metal: 0.72 });

  for (const [idx, [mx, toeIn]] of [[leftMonX, -0.15], [rightMonX, 0.15]].entries()) {
    const mGrp = new THREE.Group();
    mGrp.position.set(gx(mx), monY, gz(monZ));
    mGrp.rotation.y = faceDir === 'S' ? toeIn : (Math.PI - toeIn);
    topGroup.add(mGrp);

    const chassis = sb.addMesh(new THREE.BoxGeometry(monW, monH, 0.022), monFrameMat, { parent: mGrp });
    const vesa = sb.addMesh(new THREE.BoxGeometry(0.10, 0.10, 0.018), monBarMat, { parent: mGrp, castShadow: false });
    vesa.position.set(0, 0, 0.016);

    const scrMat = sb.getMaterial({
      col: idx === 0 ? 0x233a54 : 0x2c4a52,
      rough: 0.12,
      metal: 0.10,
      clearcoat: 0.85,
      emis: 0.90,
      emisCol: idx === 0 ? 0x36648f : 0x3b767c,
      unique: true,
    });
    const screen = sb.addMesh(new THREE.BoxGeometry(monW - 0.018, monH - 0.020, 0.004), scrMat, { parent: mGrp, castShadow: false });
    screen.position.set(0, 0.002, -0.012);

    // Subtle LED monitor light bar atop the primary (left) 27" monitor!
    if (idx === 0) {
      const bar = sb.addMesh(new THREE.CylinderGeometry(0.010, 0.010, 0.42, 12), monBarMat, { parent: mGrp, castShadow: false });
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, monH * 0.5 + 0.014, -0.024);
    }

    monitorTargets.push(screen);
    monitorHits.push(chassis, screen);
  }

  // 4. MacBook Pro 16" on the Table (West side next to side PC!) + Thunderbolt Dock
  const mbp = addOpenMacBook(sb, topGroup, cx - 0.68, deskY, cz - dir * 0.02, faceDir, {
    width: 0.35,
    depth: 0.24,
    bodyCol: 0x2a2c30, // Space Black aluminum
    screenCol: 0x28415c,
    screenEmis: 0x3c6996,
    yawOffset: -0.30,
    screenTargets: monitorTargets,
  });
  monitorHits.push(mbp.screenMesh, mbp.lidShell);
  // Compact aluminum Thunderbolt 4 dock behind MacBook Pro
  sb.pillBox(cx - 0.76, deskY, backZ - dir * 0.15, cx - 0.58, deskY + 0.028, backZ - dir * 0.07, {
    col: 0x3a3d42, r: 0.008, rough: 0.26, metal: 0.82, parent: topGroup, castShadow: false,
  });

  // 5. Wool-Felt Desk Mat, 75% Mechanical Keyboard, Right-Hand Sculpted Mouse & Coffee Mug
  const matCenterX = cx + 0.14;
  const kbCenterX = matCenterX + (dir > 0 ? 0.06 : -0.06);
  const mouseCenterX = matCenterX + (dir > 0 ? -0.24 : 0.24);
  deskHits.push(
    sb.pillBox(matCenterX - 0.42, deskY, frontZ + dir * 0.05, matCenterX + 0.42, deskY + 0.005, frontZ + dir * 0.37, {
      col: 0x323438, tex: 'linen', r: 0.014, bevTop: 0.002, rough: 0.92, parent: topGroup, castShadow: false,
    }),
    sb.pillBox(kbCenterX - 0.16, deskY + 0.005, frontZ + dir * 0.13, kbCenterX + 0.16, deskY + 0.024, frontZ + dir * 0.26, {
      col: 0x202226, r: 0.008, bevTop: 0.004, rough: 0.42, parent: topGroup, castShadow: false,
    }),
    sb.pillBox(mouseCenterX - 0.035, deskY + 0.005, frontZ + dir * 0.15, mouseCenterX + 0.035, deskY + 0.032, frontZ + dir * 0.26, {
      col: 0x1e2024, r: 0.028, bevTop: 0.012, rough: 0.34, parent: topGroup, castShadow: false,
    }),
    sb.cylinder(cx + 0.72, deskY, frontZ + dir * 0.20, deskY + 0.092, 0.036, 0.038, 16, {
      col: pal.pop1, rough: 0.32, clearcoat: 0.45, parent: topGroup, castShadow: false,
    }),
  );

  // Register clickable motorized standing desk + clickable dual-27" & MacBook Pro screens!
  sb.interactions.register({
    id: 'desk_his',
    type: 'desk',
    label: 'His Standing Desk',
    topGroup,
    liftHeight: 0.38,
    sitCm: 74,
    standCm: 112,
    open: false,
    progress: 0,
    isDoorGroup: false,
  }, deskHits);

  sb.interactions.register({
    id: 'tv_his_monitors',
    type: 'tv',
    label: 'His Dual 27" Monitors + MacBook Pro',
    targets: monitorTargets,
    on: true,
    onColor: 0x26425c,
    offColor: 0x101216,
    onEmissive: 0x396b94,
    onIntensity: 0.90,
  }, monitorHits);
}

// Her Simple Electronic Standing Desk (1.50m × 0.74m) + Single Large 32" Monitor + MacBook Air!
export function addHerStandingDesk(sb, cx, cz, faceDir = 'N', pal) {
  const dir = faceDir === 'S' ? 1 : -1;
  const w = 1.50, d = 0.74;
  const x0 = cx - w * 0.5, x1 = cx + w * 0.5;
  const z0 = cz - d * 0.5, z1 = cz + d * 0.5;
  const backZ = dir > 0 ? z1 : z0;
  const frontZ = dir > 0 ? z0 : z1;
  const deskY = 0.74;
  sb.contactAO(x0, z0, x1, z1, 0.10);

  // Warm-white powder-coated standing desk frame for an airy, calm Japandi feel!
  const frameMatOpts = { col: 0xf1efe9, rough: 0.34, metal: 0.28 };
  const legXs = [x0 + 0.15, x1 - 0.15];
  const deskHits = [];

  for (const lx of legXs) {
    sb.pillBox(lx - 0.034, 0.0, cz - 0.31, lx + 0.034, 0.028, cz + 0.31, { ...frameMatOpts, r: 0.016, bevTop: 0.005 });
    deskHits.push(sb.furn(lx - 0.033, 0.028, cz - 0.033, lx + 0.033, 0.66, cz + 0.033, frameMatOpts));
  }

  // Motorized Rising topGroup (Tabletop + Inner Columns + Keypad + 32" Monitor + MacBook Air + Lamp!)
  const topGroup = new THREE.Group();
  sb.root.add(topGroup);

  for (const lx of legXs) {
    deskHits.push(sb.furn(lx - 0.024, 0.22, cz - 0.024, lx + 0.024, deskY - 0.035, cz + 0.024, { ...frameMatOpts, parent: topGroup }));
  }
  deskHits.push(
    sb.furn(x0 + 0.14, deskY - 0.068, cz - 0.028, x1 - 0.14, deskY - 0.035, cz + 0.028, { ...frameMatOpts, parent: topGroup }),
  );

  // Beveled Warm Oak Tabletop
  const tabletop = sb.pillBox(x0, deskY - 0.035, z0, x1, deskY, z1, {
    tex: 'veneer', col: pal.wood, r: 0.030, bevTop: 0.008, rough: 0.34, parent: topGroup,
  });
  deskHits.push(tabletop);

  // Slim White Digital Height Keypad under front-right corner
  const kpZ0 = Math.min(frontZ, frontZ + dir * 0.06);
  const kpZ1 = Math.max(frontZ, frontZ + dir * 0.06);
  deskHits.push(
    sb.pillBox(x1 - 0.22, deskY - 0.054, kpZ0 - dir * 0.010, x1 - 0.09, deskY - 0.034, kpZ1 - dir * 0.010, { col: 0xf4f3ef, r: 0.008, rough: 0.32, parent: topGroup, castShadow: false }),
    sb.furn(x1 - 0.19, deskY - 0.048, frontZ - dir * 0.013, x1 - 0.14, deskY - 0.039, frontZ - dir * 0.007, { col: 0xffe09c, emis: 1.7, emisCol: 0xffd278, parent: topGroup, castShadow: false }),
  );

  // Single Large 32" 4K Monitor (true 32" 16:9 scale: 0.72m W × 0.42m H) on Sleek Brushed-Silver Stand
  const monX = cx + 0.14;
  const monZ = backZ - dir * 0.14;
  const monW = 0.72, monH = 0.42;
  const monY = deskY + 0.36; // bottom at deskY+0.15 (0.89m sit / 1.27m stand), top at 1.31m sit / 1.69m stand

  const silverAlum = { col: 0xd6d9de, rough: 0.22, metal: 0.86, parent: topGroup };
  sb.pillBox(monX - 0.13, deskY, monZ - 0.09, monX + 0.13, deskY + 0.012, monZ + 0.09, { ...silverAlum, r: 0.014, bevTop: 0.003 });
  sb.tube([[monX, deskY + 0.010, monZ + dir * 0.03], [monX, deskY + 0.18, monZ + dir * 0.045], [monX, monY, monZ + dir * 0.015]], 0.018, 12, 8, silverAlum);

  const mGrp = new THREE.Group();
  mGrp.position.set(gx(monX), monY, gz(monZ));
  mGrp.rotation.y = faceDir === 'S' ? 0 : Math.PI;
  topGroup.add(mGrp);

  const monChassis = sb.addMesh(new THREE.BoxGeometry(monW, monH, 0.020), sb.getMaterial({ col: 0xe6e8ec, rough: 0.24, metal: 0.75 }), { parent: mGrp });
  const monBezel = sb.addMesh(new THREE.BoxGeometry(monW - 0.008, monH - 0.008, 0.004), sb.getMaterial({ col: 0x16181c, rough: 0.20 }), { parent: mGrp, castShadow: false });
  monBezel.position.set(0, 0, -0.010);

  const mon32Mat = sb.getMaterial({
    col: 0x6f6794,
    rough: 0.10,
    metal: 0.08,
    clearcoat: 0.88,
    emis: 0.85,
    emisCol: 0x978cc2,
    unique: true,
  });
  const mon32Screen = sb.addMesh(new THREE.BoxGeometry(monW - 0.022, monH - 0.024, 0.003), mon32Mat, { parent: mGrp, castShadow: false });
  mon32Screen.position.set(0, 0.002, -0.0125);

  // MacBook Air (Starlight / Silver ultra-slim clamshell) on the left side of the standing desk!
  const screenTargets = [mon32Screen];
  const mba = addOpenMacBook(sb, topGroup, cx - 0.44, deskY, cz - dir * 0.02, faceDir, {
    width: 0.305,
    depth: 0.215,
    bodyCol: 0xdedad0, // Starlight / Silver aluminum
    screenCol: 0x7b72a0,
    screenEmis: 0xa195cc,
    yawOffset: -0.24,
    screenTargets,
  });

  // Soft Lilac Wool-Felt Desk Pad, Slim White Keyboard & Mouse, Glazed Lavender Mug & Petite Brass Desk Lamp
  deskHits.push(
    sb.pillBox(monX - 0.36, deskY, frontZ + dir * 0.06, monX + 0.36, deskY + 0.004, frontZ + dir * 0.36, {
      col: 0xd9cee5, tex: 'linen', r: 0.016, bevTop: 0.002, rough: 0.88, parent: topGroup, castShadow: false,
    }),
    sb.pillBox(monX - 0.17, deskY + 0.004, frontZ + dir * 0.14, monX + 0.11, deskY + 0.016, frontZ + dir * 0.25, {
      col: 0xf7f7f5, r: 0.008, bevTop: 0.003, rough: 0.32, parent: topGroup, castShadow: false,
    }),
    sb.pillBox(monX + 0.19, deskY + 0.004, frontZ + dir * 0.16, monX + 0.25, deskY + 0.024, frontZ + dir * 0.25, {
      col: 0xf7f7f5, r: 0.024, bevTop: 0.010, rough: 0.24, clearcoat: 0.60, parent: topGroup, castShadow: false,
    }),
    sb.cylinder(cx + 0.58, deskY, frontZ + dir * 0.20, deskY + 0.082, 0.034, 0.037, 16, {
      col: 0xb196cc, rough: 0.30, clearcoat: 0.45, parent: topGroup, castShadow: false,
    }),
  );
  // Petite warm brass minimalist dome lamp on far back-right corner
  const lpx = x1 - 0.14, lpz = backZ - dir * 0.16;
  sb.cylinder(lpx, deskY, lpz, deskY + 0.016, 0.055, 0.050, 16, { col: pal.brass, rough: 0.22, metal: 0.88, parent: topGroup, castShadow: false });
  sb.cylinder(lpx, deskY + 0.016, lpz, deskY + 0.27, 0.008, 0.008, 10, { col: pal.brass, rough: 0.22, metal: 0.88, parent: topGroup, castShadow: false });
  sb.lathe(lpx, lpz, [[0.105, deskY + 0.23], [0.090, deskY + 0.29], [0.025, deskY + 0.32]], 18, {
    col: pal.brass, rough: 0.24, metal: 0.82, emis: sb.state.interiorLights ? 0.55 : 0.0, emisCol: 0xffe4a8, parent: topGroup, castShadow: false,
  });

  sb.interactions.register({
    id: 'desk_her',
    type: 'desk',
    label: 'Her Standing Desk',
    topGroup,
    liftHeight: 0.38,
    sitCm: 74,
    standCm: 112,
    open: false,
    progress: 0,
    isDoorGroup: false,
  }, deskHits);

  sb.interactions.register({
    id: 'tv_her_monitor',
    type: 'tv',
    label: 'Her 32" Monitor + MacBook Air',
    targets: screenTargets,
    on: true,
    onColor: 0x736b98,
    offColor: 0x101216,
    onEmissive: 0x998ec4,
    onIntensity: 0.85,
  }, [monChassis, monBezel, mon32Screen, mba.screenMesh, mba.lidShell]);
}

// =========================================================================
// EXPANDABLE DINING TABLE EXPLORER (3 Styles × 3 Orientations × Compact/Expanded!)
// Clickable directly in 3D to toggle Compact (4-Pax) <-> Expanded (6-8 Pax)!
// =========================================================================
export function addExpandableDiningSet(sb, state, pal) {
  const style = state.diningStyle || 'timber';       // 'timber' | 'round' | 'stone'
  const rawOrient = state.diningOrient || 'ew';
  const orient = rawOrient === 'wall' ? 'ns' : rawOrient; // 'ew' (East-West) | 'ns' (North-South)
  const place = rawOrient === 'wall' ? 'wall' : (state.diningPlace || 'center'); // 'center' | 'wall'
  const expanded = Boolean(state.diningExpanded);
  const kit = state.kitchenMode || 'island';
  const isIsland = kit === 'island';
  const isGalley = kit === 'galley';

  // Compute exact collision-free tabletop geometry & chair placements for every combination!
  let cx = 3.94;
  let cz = 8.16;
  let spanX = 1.24;
  let spanZ = 0.84;
  let buttToPeninsula = false;
  const chairs = []; // [x, z, faceDir, cushionCol, seatId]
  const c1 = pal.pop1;
  const c2 = pal.pop2;

  if (orient === 'ew') {
    if (style === 'round') {
      cz = 8.22;
      if (!expanded) {
        if (place === 'wall') {
          spanX = 1.04;
          spanZ = 1.04;
          cx = 4.88;
          // 4 chairs arrayed on open West, NW, SW & South sides (100% clear of X=5.44 wall!)
          const angles = [Math.PI * 0.72, Math.PI, -Math.PI * 0.72, -Math.PI * 0.42];
          const ids = ['seat_dining_nw', 'seat_dining_sw', 'seat_dining_se', 'seat_dining_ne'];
          const cols = [c1, c2, c1, c2];
          angles.forEach((a, idx) => {
            const qx = cx + Math.cos(a) * 0.62;
            const qz = cz + Math.sin(a) * 0.62;
            chairs.push([qx, qz, Math.atan2(-(cx - qx), -(cz - qz)), cols[idx], ids[idx]]);
          });
        } else {
          spanX = 1.08;
          spanZ = 1.08;
          cx = isIsland ? 4.26 : (isGalley ? 4.18 : 4.06);
          const r = 0.62;
          const diag = r * Math.SQRT1_2;
          const pts = [
            [cx - diag, cz - diag, c1, 'seat_dining_nw'],
            [cx + diag, cz - diag, c2, 'seat_dining_ne'],
            [cx - diag, cz + diag, c2, 'seat_dining_sw'],
            [cx + diag, cz + diag, c1, 'seat_dining_se'],
          ];
          for (const [qx, qz, col, id] of pts) {
            chairs.push([qx, qz, Math.atan2(-(cx - qx), -(cz - qz)), col, id]);
          }
        }
      } else {
        spanX = 1.64;
        spanZ = 1.08;
        cx = place === 'wall' ? (5.40 - spanX * 0.5) : (isIsland ? 4.28 : 4.18);
        const dx = place === 'wall' ? 0.48 : 0.50;
        const xs = [cx - dx, cx, cx + dx];
        chairs.push(
          [xs[0], cz - 0.74, 'S', c1, 'seat_dining_nw'],
          [xs[1], cz - 0.76, 'S', c2, 'seat_dining_e1'],
          [xs[2], cz - 0.74, 'S', c1, 'seat_dining_ne'],
          [xs[0], cz + 0.74, 'N', c2, 'seat_dining_sw'],
          [xs[1], cz + 0.76, 'N', c1, 'seat_dining_e2'],
          [xs[2], cz + 0.74, 'N', c2, 'seat_dining_se'],
        );
      }
    } else {
      spanZ = style === 'stone' ? 0.86 : 0.84;
      cz = 8.16;
      if (place === 'wall') {
        // Short East end sits cleanly against solid Study outer wall (X=5.42), extending West!
        spanX = expanded
          ? (isIsland ? (style === 'stone' ? 1.72 : 1.70) : (style === 'stone' ? 1.78 : 1.76))
          : (style === 'stone' ? 1.26 : 1.24);
        cx = 5.42 - spanX * 0.5;
      } else if (isIsland) {
        buttToPeninsula = true;
        spanX = expanded ? (style === 'stone' ? 1.72 : 1.70) : (style === 'stone' ? 1.26 : 1.24);
        cx = 3.32 + spanX * 0.5;
      } else {
        spanX = expanded ? (style === 'stone' ? 1.78 : 1.76) : (style === 'stone' ? 1.26 : 1.24);
        cx = isGalley ? 4.16 : 4.04;
      }
      const nZ = cz - spanZ * 0.5 - 0.27;
      const sZ = cz + spanZ * 0.5 + 0.27;
      if (!expanded) {
        chairs.push(
          [cx - 0.30, nZ, 'S', c1, 'seat_dining_nw'],
          [cx + 0.30, nZ, 'S', c2, 'seat_dining_ne'],
          [cx - 0.30, sZ, 'N', c2, 'seat_dining_sw'],
          [cx + 0.30, sZ, 'N', c1, 'seat_dining_se'],
        );
      } else {
        const dx = place === 'wall' ? (spanX * 0.30) : (spanX * 0.32);
        chairs.push(
          [cx - dx, nZ, 'S', c1, 'seat_dining_nw'],
          [cx,      nZ, 'S', c2, 'seat_dining_e1'],
          [cx + dx, nZ, 'S', c1, 'seat_dining_ne'],
          [cx - dx, sZ, 'N', c2, 'seat_dining_sw'],
          [cx,      sZ, 'N', c1, 'seat_dining_e2'],
          [cx + dx, sZ, 'N', c2, 'seat_dining_se'],
        );
      }
    }
  } else {
    // 'ns' (North-South — Long axis along deep 3.3m Dining-Living spine!)
    if (place === 'wall' && !expanded) {
      // Compact Wall-Hugging North-South along solid Study outer wall (X = 5.44) for maximum walkway!
      if (style === 'round') {
        spanX = 1.04;
        spanZ = 1.04;
        cx = 4.88;
        cz = 8.34;
        const angles = [Math.PI * 0.72, Math.PI, -Math.PI * 0.72, -Math.PI * 0.42];
        const ids = ['seat_dining_nw', 'seat_dining_sw', 'seat_dining_se', 'seat_dining_ne'];
        const cols = [c1, c2, c1, c2];
        angles.forEach((a, idx) => {
          const qx = cx + Math.cos(a) * 0.62;
          const qz = cz + Math.sin(a) * 0.62;
          chairs.push([qx, qz, Math.atan2(-(cx - qx), -(cz - qz)), cols[idx], ids[idx]]);
        });
      } else {
        spanX = style === 'stone' ? 0.80 : 0.78;
        spanZ = style === 'stone' ? 1.26 : 1.24;
        cx = 5.42 - spanX * 0.5;
        cz = 8.34;
        const wX = cx - spanX * 0.5 - 0.25;
        chairs.push(
          [wX, cz - 0.30, 'E', c1, 'seat_dining_nw'],
          [wX, cz + 0.30, 'E', c2, 'seat_dining_sw'],
          [cx, cz - spanZ * 0.5 - 0.26, 'S', c2, 'seat_dining_ne'],
          [cx, cz + spanZ * 0.5 + 0.26, 'N', c1, 'seat_dining_se'],
        );
      }
    } else {
      // Centered NS (or pulled slightly out from wall when expanded for 6-8 pax hosting!)
      cx = isIsland ? 4.38 : (place === 'wall' ? 4.26 : 4.18);
      if (style === 'round') {
        if (!expanded) {
          spanX = 1.08;
          spanZ = 1.08;
          cz = 8.32;
          const r = 0.62;
          const diag = r * Math.SQRT1_2;
          const pts = [
            [cx - diag, cz - diag, c1, 'seat_dining_nw'],
            [cx + diag, cz - diag, c2, 'seat_dining_ne'],
            [cx - diag, cz + diag, c2, 'seat_dining_sw'],
            [cx + diag, cz + diag, c1, 'seat_dining_se'],
          ];
          for (const [qx, qz, col, id] of pts) {
            chairs.push([qx, qz, Math.atan2(-(cx - qx), -(cz - qz)), col, id]);
          }
        } else {
          spanX = 1.02;
          spanZ = 1.66;
          cz = 8.36;
          const zs = [cz - 0.48, cz, cz + 0.48];
          const sideOff = isIsland ? 0.66 : 0.72;
          chairs.push(
            [cx - sideOff, zs[0], 'E', c1, 'seat_dining_nw'],
            [cx - sideOff, zs[1], 'E', c2, 'seat_dining_e1'],
            [cx - sideOff, zs[2], 'E', c1, 'seat_dining_sw'],
            [cx + sideOff, zs[0], 'W', c2, 'seat_dining_ne'],
            [cx + sideOff, zs[1], 'W', c1, 'seat_dining_e2'],
            [cx + sideOff, zs[2], 'W', c2, 'seat_dining_se'],
          );
        }
      } else {
        spanX = style === 'stone' ? 0.84 : 0.82;
        spanZ = expanded ? (style === 'stone' ? 1.82 : 1.80) : (style === 'stone' ? 1.28 : 1.26);
        cz = expanded ? 8.36 : 8.32;
        const sideOff = spanX * 0.5 + (isIsland ? 0.23 : 0.26);
        if (!expanded) {
          chairs.push(
            [cx - sideOff, cz - 0.30, 'E', c1, 'seat_dining_nw'],
            [cx - sideOff, cz + 0.30, 'E', c2, 'seat_dining_sw'],
            [cx + sideOff, cz - 0.30, 'W', c2, 'seat_dining_ne'],
            [cx + sideOff, cz + 0.30, 'W', c1, 'seat_dining_se'],
          );
        } else {
          const dz = 0.54;
          chairs.push(
            [cx - sideOff, cz - dz, 'E', c1, 'seat_dining_nw'],
            [cx - sideOff, cz,      'E', c2, 'seat_dining_e1'],
            [cx - sideOff, cz + dz, 'E', c1, 'seat_dining_sw'],
            [cx + sideOff, cz - dz, 'W', c2, 'seat_dining_ne'],
            [cx + sideOff, cz,      'W', c1, 'seat_dining_e2'],
            [cx + sideOff, cz + dz, 'W', c2, 'seat_dining_se'],
            [cx, cz - spanZ * 0.5 - 0.26, 'S', c1, 'seat_dining_h1'],
            [cx, cz + spanZ * 0.5 + 0.26, 'N', c2, 'seat_dining_h2'],
          );
        }
      }
    }
  }

  const x0 = cx - spanX * 0.5;
  const x1 = cx + spanX * 0.5;
  const z0 = cz - spanZ * 0.5;
  const z1 = cz + spanZ * 0.5;
  const longAxisX = spanX >= spanZ;
  const tableHits = [];

  sb.contactAO(x0 + 0.04, z0 + 0.04, x1 - 0.04, z1 - 0.04, 0.18);

  // --- BUILD TABLETOP + UNDERFRAME + EXPANSION LEAF SEAMS ---
  if (style === 'round') {
    if (!expanded) {
      // Sculptural round solid-oak knife-edge top + fluted cylindrical Japandi pedestal
      const radius = spanX * 0.5;
      const topDisc = sb.cylinder(cx, 0.735, cz, 0.775, radius, radius, 44, { tex: 'veneer', col: pal.wood, rough: 0.34 });
      const bevelUnder = sb.cylinder(cx, 0.715, cz, 0.736, radius - 0.04, radius - 0.005, 44, { tex: 'veneer', col: pal.woodDark, rough: 0.40 });
      sb.lathe(cx, cz, [
        [0.24, 0.0], [0.23, 0.04], [0.16, 0.10], [0.135, 0.36], [0.145, 0.62], [0.22, 0.715],
      ], 28, { tex: 'fluted', col: pal.woodDark, rough: 0.44 });
      tableHits.push(topDisc, bevelUnder);
    } else {
      // Expanded Oval / Stadium table with visible center leaf split seams & split twin pedestals!
      const ovalTop = sb.pillBox(x0, 0.72, z0, x1, 0.775, z1, {
        tex: 'veneer', col: pal.wood, r: Math.min(spanX, spanZ) * 0.48, bevTop: 0.014, rough: 0.34,
      });
      tableHits.push(ovalTop);
      // Visible center butterfly leaf reveal seams (0.52m center insert)
      const leafHalf = 0.26;
      if (longAxisX) {
        for (const sx of [cx - leafHalf, cx + leafHalf]) {
          tableHits.push(sb.furn(sx - 0.004, 0.773, z0 + 0.03, sx + 0.004, 0.778, z1 - 0.03, { col: pal.woodDark, rough: 0.55, castShadow: false }));
        }
        // Split twin fluted pedestals + steel under-glide rails
        for (const px of [cx - 0.34, cx + 0.34]) {
          sb.lathe(px, cz, [[0.18, 0.0], [0.16, 0.05], [0.11, 0.14], [0.105, 0.64], [0.16, 0.72]], 22, { tex: 'fluted', col: pal.woodDark, rough: 0.44 });
        }
        sb.furn(cx - 0.42, 0.685, cz - 0.14, cx + 0.42, 0.715, cz + 0.14, { col: 0x26282c, rough: 0.40, metal: 0.70, castShadow: false });
      } else {
        for (const sz of [cz - leafHalf, cz + leafHalf]) {
          tableHits.push(sb.furn(x0 + 0.03, 0.773, sz - 0.004, x1 - 0.03, 0.778, sz + 0.004, { col: pal.woodDark, rough: 0.55, castShadow: false }));
        }
        for (const pz of [cz - 0.34, cz + 0.34]) {
          sb.lathe(cx, pz, [[0.18, 0.0], [0.16, 0.05], [0.11, 0.14], [0.105, 0.64], [0.16, 0.72]], 22, { tex: 'fluted', col: pal.woodDark, rough: 0.44 });
        }
        sb.furn(cx - 0.14, 0.685, cz - 0.42, cx + 0.14, 0.715, cz + 0.42, { col: 0x26282c, rough: 0.40, metal: 0.70, castShadow: false });
      }
    }
  } else if (style === 'stone') {
    // Sleek matte sintered-stone top on architectural crossed matte-black steel spider base!
    const topSlab = sb.pillBox(x0, 0.735, z0, x1, 0.775, z1, {
      tex: 'quartz', col: pal.counter, r: 0.045, bevTop: 0.008, rough: 0.16, clearcoat: 0.32,
    });
    const subFrame = sb.furn(x0 + 0.08, 0.695, z0 + 0.08, x1 - 0.08, 0.735, z1 - 0.08, { col: 0x1e2024, rough: 0.36, metal: 0.78 });
    tableHits.push(topSlab, subFrame);

    // Architectural crossed steel spider V-legs (zero corner interference for chair knees!)
    const steelMat = { col: 0x1d1f23, rough: 0.30, metal: 0.80 };
    const lxSpan = Math.min(spanX * 0.36, 0.54);
    const lzSpan = Math.min(spanZ * 0.36, 0.54);
    if (buttToPeninsula) {
      // Peninsula-anchored steel frame + sculpted steel V-leg on East end
      sb.tube([[x1 - 0.24, 0.0, cz - 0.26], [x1 - 0.36, 0.36, cz], [x1 - 0.24, 0.70, cz + 0.26]], 0.026, 10, 8, steelMat);
      sb.tube([[x1 - 0.24, 0.0, cz + 0.26], [x1 - 0.36, 0.36, cz], [x1 - 0.24, 0.70, cz - 0.26]], 0.026, 10, 8, steelMat);
    } else {
      sb.tube([[cx - lxSpan, 0.0, cz - lzSpan], [cx, 0.34, cz], [cx + lxSpan, 0.70, cz + lzSpan]], 0.028, 12, 8, steelMat);
      sb.tube([[cx + lxSpan, 0.0, cz - lzSpan], [cx, 0.34, cz], [cx - lxSpan, 0.70, cz + lzSpan]], 0.028, 12, 8, steelMat);
      sb.tube([[cx - lxSpan, 0.0, cz + lzSpan], [cx, 0.34, cz], [cx + lxSpan, 0.70, cz - lzSpan]], 0.028, 12, 8, steelMat);
      sb.tube([[cx + lxSpan, 0.0, cz + lzSpan], [cx, 0.34, cz], [cx - lxSpan, 0.70, cz - lzSpan]], 0.028, 12, 8, steelMat);
    }

    // Crisp hairline slide-out end-leaf extension seams when expanded!
    if (expanded) {
      if (longAxisX) {
        for (const sx of [x0 + 0.28, x1 - 0.28]) {
          tableHits.push(sb.furn(sx - 0.003, 0.773, z0 + 0.015, sx + 0.003, 0.778, z1 - 0.015, { col: 0x8a8780, rough: 0.45, castShadow: false }));
        }
      } else {
        for (const sz of [z0 + 0.28, z1 - 0.28]) {
          tableHits.push(sb.furn(x0 + 0.015, 0.773, sz - 0.003, x1 - 0.015, 0.778, sz + 0.003, { col: 0x8a8780, rough: 0.45, castShadow: false }));
        }
      }
    }
  } else {
    // 'timber' — Japandi Extendable Solid-Oak Butterfly-Leaf Table with gently splayed tapered legs!
    const topOak = sb.pillBox(x0, 0.725, z0, x1, 0.775, z1, {
      tex: 'veneer', col: pal.wood, r: 0.09, bevTop: 0.012, rough: 0.34,
    });
    const apron = sb.furn(x0 + 0.09, 0.678, z0 + 0.09, x1 - 0.09, 0.725, z1 - 0.09, { tex: 'veneer', col: pal.woodDark, rough: 0.44 });
    tableHits.push(topOak, apron);

    const legMat = { tex: 'veneer', col: pal.woodDark, rough: 0.42 };
    if (buttToPeninsula) {
      for (const pz of [z0 + 0.16, z1 - 0.16]) {
        sb.tube([[x1 - 0.14, 0.0, pz], [x1 - 0.18, 0.70, pz + (pz < cz ? 0.03 : -0.03)]], 0.028, 8, 10, legMat);
      }
    } else {
      const ix = 0.14, iz = 0.13;
      const corners = [
        [x0 + ix, z0 + iz, -0.03, -0.03],
        [x1 - ix, z0 + iz,  0.03, -0.03],
        [x0 + ix, z1 - iz, -0.03,  0.03],
        [x1 - ix, z1 - iz,  0.03,  0.03],
      ];
      for (const [lx0, lz0, sx, sz] of corners) {
        sb.tube([[lx0 + sx, 0.0, lz0 + sz], [lx0, 0.70, lz0]], 0.027, 8, 10, legMat);
      }
    }

    // Concealed aluminum butterfly-leaf slide tracks + visible center leaf inlay seams when expanded!
    if (expanded) {
      const leafHalf = 0.25;
      if (longAxisX) {
        sb.furn(cx - 0.42, 0.672, cz - 0.16, cx + 0.42, 0.692, cz + 0.16, { col: 0x3b3e44, rough: 0.34, metal: 0.76, castShadow: false });
        for (const sx of [cx - leafHalf, cx + leafHalf]) {
          tableHits.push(sb.furn(sx - 0.004, 0.773, z0 + 0.02, sx + 0.004, 0.778, z1 - 0.02, { col: pal.woodDark, rough: 0.52, castShadow: false }));
        }
      } else {
        sb.furn(cx - 0.16, 0.672, cz - 0.42, cx + 0.16, 0.692, cz + 0.42, { col: 0x3b3e44, rough: 0.34, metal: 0.76, castShadow: false });
        for (const sz of [cz - leafHalf, cz + leafHalf]) {
          tableHits.push(sb.furn(x0 + 0.02, 0.773, sz - 0.004, x1 - 0.02, 0.778, sz + 0.004, { col: pal.woodDark, rough: 0.52, castShadow: false }));
        }
      }
    }
  }

  // Centerpiece Ceramic Vase + Dining Bowls (2 compact, 4 expanded for hosting!)
  sb.lathe(cx, cz, [[0.044, 0.775], [0.082, 0.84], [0.078, 0.90], [0.036, 0.96], [0.042, 0.99]], 18, { col: pal.pop3, rough: 0.24, clearcoat: 0.45 });
  const bowlOffsets = expanded
    ? (longAxisX ? [[-0.44, -0.22], [0.44, -0.22], [-0.44, 0.22], [0.44, 0.22]] : [[-0.22, -0.44], [0.22, -0.44], [-0.22, 0.44], [0.22, 0.44]])
    : (longAxisX ? [[-0.28, -0.20], [0.28, 0.20]] : [[-0.20, -0.28], [0.20, 0.28]]);
  for (const [bx, bz] of bowlOffsets) {
    sb.lathe(cx + bx, cz + bz, [[0.045, 0.775], [0.078, 0.798], [0.086, 0.822]], 16, { col: 0xf8f6f0, rough: 0.22, clearcoat: 0.40 });
  }

  // Spawn all 4 (compact) or 6–8 (expanded) clickable sculpted dining chairs!
  for (const [qx, qz, dir, col, sid] of chairs) {
    addDiningChair(sb, qx, qz, dir, col, pal, sid);
  }

  const styleNames = {
    timber: 'Extendable Oak Table',
    round: expanded ? 'Oval Extended Table' : 'Round Extendable Table',
    stone: 'Sintered Stone Table',
  };
  const lengthM = Number(Math.max(spanX, spanZ).toFixed(2));
  const widthM = Number(Math.min(spanX, spanZ).toFixed(2));
  const label = styleNames[style] || 'Dining Table';

  // Register direct 3D click-to-expand interactivity right on the dining tabletop!
  sb.interactions.register({
    id: 'dining_table',
    type: 'dining_toggle',
    label,
    expanded,
    seatsCount: chairs.length,
    lengthM,
    widthM,
    compactTip: `Expand ${label} (${lengthM.toFixed(2)}m · ${chairs.length}-Pax → Click to Expand)`,
    expandedTip: `Fold ${label} (${lengthM.toFixed(2)}m · ${chairs.length}-Pax → Click for Compact)`,
  }, tableHits);

  sb.meta.dining = {
    style,
    orient,
    expanded,
    cx,
    cz,
    x0,
    x1,
    z0,
    z1,
    lengthM,
    widthM,
    seatsCount: chairs.length,
    label,
    chairs: chairs.map(([qx, qz, dir, , id]) => ({ x: qx, z: qz, dir, id })),
  };

  return { cx, cz, x0, x1, z0, z1, seatsCount: chairs.length, lengthM, widthM };
}
