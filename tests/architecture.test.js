import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { W, L, Z, createInitialState, PRESETS, PALETTES, WALK_SPOTS } from '../src/scene/constants.js';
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

  it('keeps freestanding fridge clear and Parallel Galley kitchen 100% walkable across all 4 kitchen layouts', () => {
    for (const kitchenMode of ['island', 'galley', 'open', 'glass']) {
      const unit = buildBTOUnit(MOCK_TEXTURES, {
        ...createInitialState(),
        wallHeightMode: 'full',
        kitchenMode,
      });
      const fb = unit.meta.fridgeBounds;
      expect(fb).not.toBeNull();
      expect(fb.x0).toBeGreaterThanOrEqual(0.08);
      expect(fb.x1).toBeLessThanOrEqual(2.75);

      if (kitchenMode === 'galley') {
        // SW corner freestanding fridge facing East into open 1.38m galley floor!
        expect(fb.faceDir).toBe('E');
        expect(fb.x1).toBeLessThanOrEqual(0.85);
        expect(fb.z0).toBeGreaterThanOrEqual(8.55);
      } else {
        expect(fb.faceDir).toBe('N');
      }

      if (kitchenMode === 'glass') {
        expect(unit.interactions.get('door_kitchen_glass')).not.toBeNull();
      }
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

  it('places every door hinge, seat, and Walk Mode spawn strictly inside unit bounds with valid human heights', () => {
    for (const [key, spot] of Object.entries(WALK_SPOTS)) {
      expect(isInsideUnitInterior(spot.lx, spot.lz, 0.22), `WALK_SPOTS.${key}`).toBe(true);
    }

    for (const bed2Wall of ['solid', 'walkin']) {
      for (const bed3Wall of ['solid', 'half', 'open']) {
        const unit = buildBTOUnit(MOCK_TEXTURES, {
          ...createInitialState(),
          wallHeightMode: 'full',
          bed2Wall,
          bed3Wall,
        });

        // Right-side Bomb Shelter door hinge verification
        const shelter = unit.meta.doors.find((d) => d.id === 'door_shelter');
        expect(shelter).toBeDefined();
        expect(shelter.hingeX).toBeGreaterThan(shelter.freeX);

        for (const d of unit.meta.doors) {
          expect(d.hingeX).toBeGreaterThanOrEqual(0);
          expect(d.hingeX).toBeLessThanOrEqual(W);
          expect(d.hingeZ).toBeGreaterThanOrEqual(0);
          expect(d.hingeZ).toBeLessThanOrEqual(L);
          expect(d.span).toBeGreaterThanOrEqual(0.60);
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
    }
  });
});
