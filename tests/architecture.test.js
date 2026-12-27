import * as THREE from 'three';
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { W, L, Z, gx, gz, lx, lz, createInitialState, PRESETS, PALETTES, CAM_PRESETS, WALK_SPOTS } from '../src/scene/constants.js';
import { buildBTOUnit } from '../src/scene/buildUnit.js';
import { isInsideUnitInterior } from '../src/scene/walkability.js';

// Minimal empty texture map works cleanly in Node without DOM canvas!
const MOCK_TEXTURES = {};

function pointToSegmentDist(px, pz, x0, z0, x1, z1) {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 1e-9) return Math.hypot(px - x0, pz - z0);
  const t = Math.max(0, Math.min(1, ((px - x0) * dx + (pz - z0) * dz) / lenSq));
  return Math.hypot(px - (x0 + t * dx), pz - (z0 + t * dz));
}

function boxesOverlap(a, b, tol = 0.025) {
  return (
    Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x) > tol &&
    Math.min(a.max.y, b.max.y) - Math.max(a.min.y, b.min.y) > tol &&
    Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z) > tol
  );
}

function collectSolidMeshes(root) {
  root.updateMatrixWorld(true);
  const list = [];
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.visible || obj.userData?.ignoreRaycast) return;
    let hidden = false;
    for (let p = obj.parent; p; p = p.parent) {
      if (p.visible === false) { hidden = true; break; }
    }
    if (hidden) return;
    const box = new THREE.Box3().setFromObject(obj);
    const sz = box.getSize(new THREE.Vector3());
    if (sz.x < 1e-4 && sz.y < 1e-4 && sz.z < 1e-4) return;
    list.push({ mesh: obj, box, id: obj.userData?.interactId || '', name: obj.name || '' });
  });
  return list;
}

function applyDoorProgress(item, p) {
  if (item.type === 'hinge') {
    const axis = item.axis || 'y';
    for (const pv of item.pivots) {
      pv.group.rotation[axis] = pv.closedAngle + (pv.openAngle - pv.closedAngle) * p;
    }
  } else if (item.type === 'slide') {
    item.group.position.lerpVectors(item.closedPos, item.openPos, p);
  }
}

describe('Architectural Ergonomics & Spatial Sanity Audits', () => {
  it('contains zero exact block/unit numbers in public presets, UI HTML, or room labels', () => {
    const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
    expect(html).not.toMatch(/30B|05-307|\b307\b/i);

    const unit = buildBTOUnit(MOCK_TEXTURES, { ...createInitialState(), wallHeightMode: 'full' });
    const allText = [
      ...Object.values(PRESETS).map((p) => `${p.name} ${p.note}`),
      ...Object.values(PALETTES).map((p) => p.name),
      ...unit.roomLabels.map((l) => `${l.text} ${l.sub}`),
      ...unit.meta.doors.map((d) => d.label),
      ...unit.meta.seats.map((s) => s.label),
    ].join(' ');
    expect(allText).not.toMatch(/30B|05-307|\b307\b/i);
    unit.builder.dispose();
  });

  it('spawns ZERO floating ceiling fans or ceiling lights in Cutaway or Low wall modes', () => {
    for (const wallHeightMode of ['low', 'cut']) {
      for (const lightStyle of ['fan_minimal', 'track', 'cove', 'recessed']) {
        const unit = buildBTOUnit(MOCK_TEXTURES, {
          ...createInitialState(),
          wallHeightMode,
          lightStyle,
          showFans: true,
          interiorLights: true,
        });
        expect(unit.meta.ceilingFans).toHaveLength(0);
        expect(unit.meta.ceilingLights).toHaveLength(0);
        unit.builder.dispose();
      }
    }
  });

  it('never places ceiling downlights or tracks near active ceiling fans across all 4 lighting styles', () => {
    for (const lightStyle of ['fan_minimal', 'track', 'cove', 'recessed']) {
      const unit = buildBTOUnit(MOCK_TEXTURES, {
        ...createInitialState(),
        wallHeightMode: 'full',
        showFans: true,
        interiorLights: true,
        lightStyle,
      });
      expect(unit.meta.ceilingFans).toHaveLength(4);

      const fanRoomZones = new Set(['living', 'master', 'bed2', 'study']);
      for (const light of unit.meta.ceilingLights) {
        expect(fanRoomZones.has(light.zone)).toBe(false);
        // Also enforce geometric anti-strobe distance from every fan center
        for (const fan of unit.meta.ceilingFans) {
          const dist = Math.hypot(light.cx - fan.cx, light.cz - fan.cz);
          expect(dist).toBeGreaterThanOrEqual(fan.radius + 0.35);
        }
      }
      unit.builder.dispose();
    }
  });

  it('automatically provides room ceiling lights when Fans are toggled OFF in Full 2.6m mode', () => {
    for (const lightStyle of ['fan_minimal', 'track', 'cove', 'recessed']) {
      const unit = buildBTOUnit(MOCK_TEXTURES, {
        ...createInitialState(),
        wallHeightMode: 'full',
        showFans: false,
        interiorLights: true,
        lightStyle,
      });
      expect(unit.meta.ceilingFans).toHaveLength(0);
      const roomLights = unit.meta.ceilingLights.filter((l) => ['living', 'master', 'bed2', 'study'].includes(l.zone));
      expect(roomLights.length).toBeGreaterThanOrEqual(4);
      unit.builder.dispose();
    }
  });

  it('keeps bathroom ceiling lights cleanly clear (>= 30cm) of shower glass screens and gives WCs >= 65cm front legroom', () => {
    for (const lightStyle of ['fan_minimal', 'recessed']) {
      const unit = buildBTOUnit(MOCK_TEXTURES, {
        ...createInitialState(),
        wallHeightMode: 'full',
        lightStyle,
        interiorLights: true,
      });

      const bathLights = unit.meta.ceilingLights.filter((l) => l.zone === 'bath_main' || l.zone === 'bath_common');
      expect(bathLights).toHaveLength(2);
      for (const bl of bathLights) {
        for (const sc of unit.meta.showerScreens) {
          const dist = pointToSegmentDist(bl.cx, bl.cz, sc.x0, sc.z0, sc.x1, sc.z1);
          expect(dist).toBeGreaterThanOrEqual(0.30);
        }
      }

      // Main Bath WC (facing North at Z=4.10) clearance to Main Bath shower glass at Z=2.78
      const mainWC = unit.meta.toilets.find((t) => t.id === 'main');
      expect(mainWC.faceDir).toBe('N');
      expect(mainWC.frontZ - 2.78).toBeGreaterThanOrEqual(0.65);

      // Common Bath WC (facing South at Z=4.25) clearance to Common Bath South wall (Z=6.125)
      const commonWC = unit.meta.toilets.find((t) => t.id === 'common');
      expect(commonWC.faceDir).toBe('S');
      expect(Z.BATH2_S - commonWC.frontZ).toBeGreaterThanOrEqual(1.0);

      unit.builder.dispose();
    }
  });

  it('keeps kitchen gooseneck sink tap cleanly below above-sink dish rack, dish rack below upper cabinets, and mounts a vented cooker hood in all 4 kitchen layouts', () => {
    for (const kitchenMode of ['island', 'galley', 'open', 'glass']) {
      const unit = buildBTOUnit(MOCK_TEXTURES, {
        ...createInitialState(),
        wallHeightMode: 'full',
        kitchenMode,
      });
      const fb = unit.meta.fridgeBounds;
      expect(fb).not.toBeNull();
      expect(fb.x0).toBeGreaterThanOrEqual(0.08);
      expect(fb.x1).toBeLessThanOrEqual(2.86);

      if (kitchenMode === 'galley') {
        // East-spine freestanding fridge facing West into open 1.39m galley aisle (while Hob + Cooker Hood sit on solid West wall!)
        expect(fb.faceDir).toBe('W');
        expect(fb.x0).toBeGreaterThanOrEqual(2.08);
        expect(fb.x1).toBeLessThanOrEqual(2.86);
        expect(fb.x0 - 0.73).toBeGreaterThanOrEqual(1.35);
      } else {
        expect(fb.faceDir).toBe('N');
      }

      if (kitchenMode === 'glass') {
        expect(unit.interactions.get('door_kitchen_glass')).not.toBeNull();
        // Freestanding fridge must stay strictly West of the Glass Partition at X = 2.55
        expect(fb.x1).toBeLessThanOrEqual(2.50);
      }

      // Cooker hood clearance: >= 60cm above 0.88m induction hob across ALL 4 layouts; Parallel Galley vents to Service Yard!
      const hood = unit.meta.cookerHood;
      expect(hood, `cookerHood in ${kitchenMode}`).toBeDefined();
      expect(hood.y0 - 0.88, `hood clearance in ${kitchenMode}`).toBeGreaterThanOrEqual(0.60);
      if (kitchenMode === 'galley') {
        expect(hood.faceDir).toBe('E');
        expect(hood.ventedToYard).toBe(true);
      }

      // Vertical clearance: gooseneck faucet arch < dish rack base < upper cabinet underside
      const { sinkFaucet, dishRack, sinkUpperCabY0 } = unit.meta;
      expect(sinkFaucet, `sinkFaucet in ${kitchenMode}`).toBeDefined();
      expect(dishRack, `dishRack in ${kitchenMode}`).toBeDefined();
      expect(dishRack.y0 - sinkFaucet.y1, `faucet-to-rack gap in ${kitchenMode}`).toBeGreaterThanOrEqual(0.10);
      expect(sinkUpperCabY0 - dishRack.y1, `rack-to-upper-cabinet gap in ${kitchenMode}`).toBeGreaterThanOrEqual(0.08);

      unit.builder.dispose();
    }
  });

  it('mounts optional 2nd Living/Dining Aircon cleanly >= 50cm above Brew Bar shelves in Full 2.6m and prevents Cutaway collision', () => {
    const fullUnit = buildBTOUnit(MOCK_TEXTURES, {
      ...createInitialState(),
      wallHeightMode: 'full',
      brewMode: 'drybar',
      dualLivingAC: true,
    });
    const diningAC = fullUnit.meta.acUnits.find((a) => a.id === 'ac_dining');
    expect(diningAC).toBeDefined();
    // Upper coffee bean bags top out around 1.64m; AC bottom is 2.16m -> >= 0.50m clearance!
    expect(diningAC.y0 - 1.645).toBeGreaterThanOrEqual(0.50);
    fullUnit.builder.dispose();

    // In Cutaway mode with Dining Dry Bar active, 2nd AC must NOT spawn on top of the bean shelves!
    const cutUnit = buildBTOUnit(MOCK_TEXTURES, {
      ...createInitialState(),
      wallHeightMode: 'cut',
      brewMode: 'drybar',
      dualLivingAC: true,
    });
    expect(cutUnit.meta.acUnits.find((a) => a.id === 'ac_dining')).toBeUndefined();
    cutUnit.builder.dispose();
  });

  it('places every door hinge (including both bi-fold bathroom doors), seat, and Walk Mode spawn strictly inside unit bounds', () => {
    for (const [key, spot] of Object.entries(WALK_SPOTS)) {
      expect(isInsideUnitInterior(spot.lx, spot.lz, 0.22), `WALK_SPOTS.${key}`).toBe(true);
    }

    for (const bed2Wall of ['solid', 'walkin']) {
      const unit = buildBTOUnit(MOCK_TEXTURES, {
        ...createInitialState(),
        wallHeightMode: 'full',
        bed2Wall,
      });

      // Both bathrooms MUST have interactive bi-fold doors
      const bathMain = unit.meta.doors.find((d) => d.id === 'door_bath_main');
      const bathCommon = unit.meta.doors.find((d) => d.id === 'door_bath_common');
      expect(bathMain?.isBifold).toBe(true);
      expect(bathCommon?.isBifold).toBe(true);

      // Right-side Bomb Shelter door hinge verification
      const shelter = unit.meta.doors.find((d) => d.id === 'door_shelter');
      expect(shelter).toBeDefined();
      expect(shelter.hingeX).toBeGreaterThan(shelter.freeX);

      for (const d of unit.meta.doors) {
        expect(d.hingeX).toBeGreaterThanOrEqual(0);
        expect(d.hingeX).toBeLessThanOrEqual(W);
        expect(d.hingeZ).toBeGreaterThanOrEqual(0);
        expect(d.hingeZ).toBeLessThanOrEqual(L);
        expect(d.span).toBeGreaterThanOrEqual(0.50);
        expect(d.span).toBeLessThanOrEqual(1.10);
      }

      expect(unit.meta.seats.length).toBeGreaterThanOrEqual(10);
      for (const s of unit.meta.seats) {
        expect(isInsideUnitInterior(s.localPos[0], s.localPos[1], 0.18), `Seat ${s.id}`).toBe(true);
        expect(s.seatHeight).toBeGreaterThanOrEqual(0.92);
        expect(s.seatHeight).toBeLessThanOrEqual(1.25);
      }
      unit.builder.dispose();
    }
  });

  it('guarantees ZERO 3D door-swing, door-on-door, and standing-desk collisions across all major layout combinations', () => {
    const configs = [
      { label: 'island+drybar', kitchenMode: 'island', brewMode: 'drybar', bed2Wall: 'solid' },
      { label: 'galley+drybar', kitchenMode: 'galley', brewMode: 'drybar', bed2Wall: 'solid' },
      { label: 'glass+drybar', kitchenMode: 'glass', brewMode: 'drybar', bed2Wall: 'solid' },
      { label: 'open+peninsula', kitchenMode: 'open', brewMode: 'peninsula', bed2Wall: 'solid' },
      { label: 'island+living_niche+walkin', kitchenMode: 'island', brewMode: 'living_niche', bed2Wall: 'walkin' },
    ];

    for (const cfg of configs) {
      const unit = buildBTOUnit(MOCK_TEXTURES, {
        ...createInitialState(),
        wallHeightMode: 'full',
        dualLivingAC: true,
        kitchenMode: cfg.kitchenMode,
        brewMode: cfg.brewMode,
        bed2Wall: cfg.bed2Wall,
      });

      const doors = unit.interactions.getAll().filter((i) => (i.type === 'hinge' || i.type === 'slide') && !i.id.startsWith('lid_'));
      expect(doors.length, `${cfg.label} door count`).toBeGreaterThanOrEqual(cfg.bed2Wall === 'walkin' ? 10 : 11);
      // Her WFH built-in wardrobe was removed -> door_wardrobe_bed2 must not exist!
      expect(unit.interactions.get('door_wardrobe_bed2')).toBeNull();

      // Test every door at 50% and 100% open simultaneously (catches door-vs-furniture AND door-vs-door clashes!)
      for (const prog of [0.5, 1.0]) {
        for (const d of doors) applyDoorProgress(d, prog);
        const solids = collectSolidMeshes(unit.root);

        for (const d of doors) {
          const doorMeshes = solids.filter((s) => s.id === d.id);
          expect(doorMeshes.length, `${d.id} meshes`).toBeGreaterThan(0);

          // Doorway hinge/jamb position for filtering out the wall framing directly touching the hinge pin
          const metaDoor = unit.meta.doors.find((md) => md.id === d.id);
          const hingeGX = metaDoor ? gx(metaDoor.hingeX) : null;
          const hingeGZ = metaDoor ? gz(metaDoor.hingeZ) : null;

          for (const dm of doorMeshes) {
            for (const other of solids) {
              if (other.id === d.id) continue;
              // Skip floor slab beneath doors (y <= 0.025)
              if (other.box.max.y <= 0.025) continue;
              if (!boxesOverlap(dm.box, other.box, 0.025)) continue;

              // Allow physical hinge-jamb / appliance-body / lintel contact on non-interactive structural shells
              const isOwnBodyContact =
                (d.id === 'door_fridge' || d.id === 'door_washer' || d.id === 'door_dryer' || d.id.startsWith('door_wardrobe_')) &&
                !other.id &&
                dm.box.clone().intersect(other.box).getSize(new THREE.Vector3()).x < 0.06 &&
                dm.box.clone().intersect(other.box).getSize(new THREE.Vector3()).z < 0.06;
              if (isOwnBodyContact) continue;

              // Allow structural/partition wall jamb right at the hinge pin (<= 0.14m from hinge)
              const inter = dm.box.clone().intersect(other.box);
              const ic = inter.getCenter(new THREE.Vector3());
              const isWall = other.name === 'structural_walls' || other.name === 'partition_walls';
              const nearHingeWall =
                isWall &&
                hingeGX !== null &&
                Math.hypot(ic.x - hingeGX, ic.z - hingeGZ) < 0.14;
              if (nearHingeWall) continue;

              // Allow glass sliding kitchen door overlapping only the parallel fixed glass pane it slides behind
              if (d.id === 'door_kitchen_glass' && other.name === 'glass') continue;

              throw new Error(
                `Collision in [${cfg.label}] @ ${Math.round(prog * 100)}% open: ` +
                `${d.id} overlaps ${other.id || other.name || 'mesh'} at local ` +
                `(${lx(ic.x).toFixed(2)}, ${ic.y.toFixed(2)}, ${lz(ic.z).toFixed(2)}) ` +
                `size=${inter.getSize(new THREE.Vector3()).toArray().map((n) => n.toFixed(3)).join('x')}`
              );
            }
          }
        }
      }

      // Reset doors closed, then verify motorized standing desks raised to 112 cm (+0.38m) have ZERO collisions!
      for (const d of doors) applyDoorProgress(d, 0);
      const deskIds = cfg.bed2Wall === 'walkin' ? ['desk_his'] : ['desk_his', 'desk_her'];
      for (const deskId of deskIds) {
        const desk = unit.interactions.get(deskId);
        expect(desk).not.toBeNull();
        desk.topGroup.position.y = desk.maxLift;
      }
      const deskSolids = collectSolidMeshes(unit.root);
      for (const deskId of deskIds) {
        const desk = unit.interactions.get(deskId);
        const topSet = new Set();
        desk.topGroup.traverse((o) => { if (o.isMesh) topSet.add(o); });
        const liftedMeshes = deskSolids.filter((s) => topSet.has(s.mesh));
        for (const lm of liftedMeshes) {
          for (const other of deskSolids) {
            if (topSet.has(other.mesh)) continue;
            // Telescoping motorized legs enter desk top bracket cleanly
            if (other.id === deskId) continue;
            if (!boxesOverlap(lm.box, other.box, 0.025)) continue;
            const inter = lm.box.clone().intersect(other.box);
            const ic = inter.getCenter(new THREE.Vector3());
            throw new Error(
              `Standing Desk collision in [${cfg.label}]: ${deskId} raised overlaps ` +
              `${other.id || other.name || 'mesh'} at local (${lx(ic.x).toFixed(2)}, ${ic.y.toFixed(2)}, ${lz(ic.z).toFixed(2)})`
            );
          }
        }
      }

      unit.builder.dispose();
    }
  });

  it('guarantees Standard layout naming (no Half-Wall concept) and ZERO wall-blocked room camera presets in Full 2.6m mode', () => {
    const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
    expect(PRESETS.flex_3br.name).toBe('Standard');
    expect(html).not.toMatch(/Half-Wall/i);
    expect(Object.values(PRESETS).some((p) => /Half-Wall/i.test(p.name))).toBe(false);

    const unit = buildBTOUnit(MOCK_TEXTURES, { ...createInitialState(), wallHeightMode: 'full' });
    unit.root.updateMatrixWorld(true);

    // Every interior room camera preset MUST have a clean wall-free line of sight to its target in Full 2.6m mode!
    const roomCams = ['living', 'dining', 'brew', 'his_wfh', 'her_wfh', 'master'];
    for (const key of roomCams) {
      const p = CAM_PRESETS[key];
      const camPos = new THREE.Vector3(
        p.tx + p.dist * Math.cos(p.pitch) * Math.sin(p.yaw),
        p.ty + p.dist * Math.sin(p.pitch),
        p.tz + p.dist * Math.cos(p.pitch) * Math.cos(p.yaw),
      );
      const targetPos = new THREE.Vector3(p.tx, p.ty, p.tz);
      const distToTarget = camPos.distanceTo(targetPos);

      // Camera must sit strictly inside the flat interior below the 2.60m ceiling!
      expect(camPos.y, `${key} cam Y below ceiling`).toBeLessThan(2.45);
      expect(isInsideUnitInterior(lx(camPos.x), lz(camPos.z), 0.14), `${key} cam inside unit`).toBe(true);

      const ray = new THREE.Raycaster(camPos, targetPos.clone().sub(camPos).normalize(), 0.02, distToTarget - 0.15);
      const hits = ray.intersectObject(unit.root, true);
      const wallHits = hits.filter((h) => h.object.name === 'structural_walls' || h.object.name === 'partition_walls');
      expect(wallHits, `${key} camera blocked by wall in Full 2.6m mode`).toHaveLength(0);
    }

    // Master bedroom camera must have generous framing (dist >= 3.0m & interior FOV >= 54 deg)
    expect(CAM_PRESETS.master.dist).toBeGreaterThanOrEqual(3.0);
    expect(CAM_PRESETS.master.fov).toBeGreaterThanOrEqual(54);

    unit.builder.dispose();
  });

  it('validates ALL 96 Expandable Dining Table combinations (4 kitchens × 3 styles × 2 orientations × 2 placements × compact/expanded) stay 100% collision-free', () => {
    const kitchenWestLimit = { island: 3.315, galley: 2.91, glass: 2.57, open: 2.48 };
    for (const kitchenMode of ['island', 'galley', 'open', 'glass']) {
      for (const diningStyle of ['timber', 'round', 'stone']) {
        for (const diningOrient of ['ew', 'ns']) {
          for (const diningPlace of ['center', 'wall']) {
            const compactUnit = buildBTOUnit(MOCK_TEXTURES, {
              ...createInitialState(),
              wallHeightMode: 'full',
              kitchenMode,
              diningStyle,
              diningOrient,
              diningPlace,
              diningExpanded: false,
            });
            const expandedUnit = buildBTOUnit(MOCK_TEXTURES, {
              ...createInitialState(),
              wallHeightMode: 'full',
              kitchenMode,
              diningStyle,
              diningOrient,
              diningPlace,
              diningExpanded: true,
            });

            const dc = compactUnit.meta.dining;
            const de = expandedUnit.meta.dining;
            const tag = `${kitchenMode}/${diningStyle}/${diningOrient}/${diningPlace}`;

            // Expanded mode must meaningfully expand table length (>= 44cm) and add seating (4 -> 6 or 8 pax)!
            expect(de.lengthM - dc.lengthM, `${tag} expansion delta`).toBeGreaterThanOrEqual(0.44);
            expect(dc.seatsCount, `${tag} compact seats`).toBe(4);
            expect(de.seatsCount, `${tag} expanded seats`).toBeGreaterThanOrEqual(6);

            // Verify both compact & expanded tabletops and EVERY dining chair clear all walls, kitchen, dry bar, and Bomb Shelter door!
            const westLim = kitchenWestLimit[kitchenMode];
            for (const [modeLabel, d] of [['compact', dc], ['expanded', de]]) {
              expect(d.x0, `${tag} ${modeLabel} x0`).toBeGreaterThanOrEqual(westLim);
              expect(d.x1, `${tag} ${modeLabel} x1`).toBeLessThanOrEqual(5.44);
              expect(d.z0, `${tag} ${modeLabel} z0`).toBeGreaterThanOrEqual(6.70);
              expect(d.z1, `${tag} ${modeLabel} z1`).toBeLessThanOrEqual(9.75);

              for (const ch of d.chairs) {
                expect(ch.x - 0.20, `${tag} ${modeLabel} chair ${ch.id} west`).toBeGreaterThanOrEqual(westLim);
                expect(ch.x + 0.20, `${tag} ${modeLabel} chair ${ch.id} east`).toBeLessThanOrEqual(5.46);
                expect(ch.z - 0.20, `${tag} ${modeLabel} chair ${ch.id} north`).toBeGreaterThanOrEqual(6.70);
                expect(ch.z + 0.20, `${tag} ${modeLabel} chair ${ch.id} south`).toBeLessThanOrEqual(10.05);
              }
            }

            compactUnit.builder.dispose();
            expandedUnit.builder.dispose();
          }
        }
      }
    }
  }, 45000);
});

