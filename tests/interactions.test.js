import * as THREE from 'three';
import { describe, it, expect, vi } from 'vitest';
import { createInitialState, gx, gz, lx, lz } from '../src/scene/constants.js';
import { buildBTOUnit } from '../src/scene/buildUnit.js';
import { isInsideUnitInterior } from '../src/scene/walkability.js';

const MOCK_TEXTURES = {};

function stepSim(interactions, seconds = 1.5, dt = 0.05) {
  const steps = Math.ceil(seconds / dt);
  for (let i = 0; i < steps; i++) interactions.update(dt, true);
}

function makeLocalRay(fromLocal, toLocal) {
  const orig = new THREE.Vector3(gx(fromLocal[0]), fromLocal[1], gz(fromLocal[2]));
  const dest = new THREE.Vector3(gx(toLocal[0]), toLocal[1], gz(toLocal[2]));
  return new THREE.Raycaster(orig, dest.sub(orig).normalize());
}

describe('Tier 1, 2 & 3 Scene Interactions (Integration Tests)', () => {
  it('Tier 1: opens & closes hinged doors, French-door fridge (with interior light), washer, and sliding glass kitchen door', () => {
    const unit = buildBTOUnit(MOCK_TEXTURES, {
      ...createInitialState(),
      wallHeightMode: 'full',
      kitchenMode: 'glass',
    });
    const { interactions } = unit;

    // Regression: even though Service Yard bi-fold starts open, Doors toggle must treat initial state as closed
    expect(interactions.areAnyDoorsOpen()).toBe(false);

    // Main Entrance Door hinges open smoothly
    const mainDoor = interactions.get('door_main');
    expect(mainDoor.open).toBe(false);
    interactions.trigger('door_main');
    stepSim(interactions, 1.5);
    expect(mainDoor.open).toBe(true);
    expect(Math.abs(mainDoor.pivots[0].group.rotation.y - mainDoor.pivots[0].openAngle)).toBeLessThan(0.02);

    // French-Door Fridge swings BOTH leaves open and illuminates interior light!
    const fridge = interactions.get('door_fridge');
    expect(fridge.pivots).toHaveLength(2);
    expect(fridge.lightMesh.visible).toBe(false);
    interactions.trigger('door_fridge');
    stepSim(interactions, 1.5);
    expect(fridge.lightMesh.visible).toBe(true);
    expect(fridge.pivots[0].group.rotation.y).toBeGreaterThan(1.35);
    expect(fridge.pivots[0].group.rotation.y).toBeLessThanOrEqual(1.52);
    expect(fridge.pivots[1].group.rotation.y).toBeLessThan(-1.35);
    expect(fridge.pivots[1].group.rotation.y).toBeGreaterThanOrEqual(-1.52);

    // Glass Enclosed Kitchen Sliding Door glides North cleanly
    const glassSlide = interactions.get('door_kitchen_glass');
    const startZ = glassSlide.group.position.z;
    interactions.trigger('door_kitchen_glass');
    stepSim(interactions, 1.5);
    expect(glassSlide.group.position.z).toBeLessThan(startZ - 0.85);

    // "Open All Doors" opens room doors + fridge without opening toilet lids or lifting standing desks
    interactions.setAllDoorsOpen(true);
    expect(interactions.areAnyDoorsOpen()).toBe(true);
    expect(interactions.get('door_study').open).toBe(true);
    expect(interactions.get('lid_wc_main').open).toBe(false);
    expect(interactions.get('desk_his').open).toBe(false);
    expect(interactions.get('desk_her').open).toBe(false);

    interactions.setAllDoorsOpen(false);
    expect(interactions.areAnyDoorsOpen()).toBe(false);
    unit.builder.dispose();
  });

  it('Tier 1 Bi-Fold Bathroom Doors: both Main & Common Bath doors fold cleanly inward West (<= 42cm) without entering corridor', () => {
    for (const bareMode of [false, true]) {
      const unit = buildBTOUnit(MOCK_TEXTURES, {
        ...createInitialState(),
        wallHeightMode: 'full',
        bareMode,
      });
      const { interactions, root } = unit;

      for (const id of ['door_bath_main', 'door_bath_common']) {
        const item = interactions.get(id);
        expect(item, `${id} (bare=${bareMode})`).not.toBeNull();
        expect(item.pivots).toHaveLength(2);
        // Inner leaf rotates -2x outer leaf so tip tracks straight along doorway track
        expect(Math.abs(item.pivots[1].openAngle + 2 * item.pivots[0].openAngle)).toBeLessThan(1e-6);

        interactions.trigger(id);
        stepSim(interactions, 1.5);
        expect(item.open).toBe(true);

        root.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(item.pivots[0].group);
        const minLocalX = lx(box.min.x);
        const maxLocalX = lx(box.max.x);
        // Doorway sits at X.COR_W = 4.55: bi-fold must fold strictly West (inside bath) by <= 0.42m!
        expect(minLocalX, `${id} minLocalX`).toBeGreaterThanOrEqual(4.12);
        expect(maxLocalX, `${id} maxLocalX`).toBeLessThanOrEqual(4.62);

        // Close cleanly back flush along doorway
        interactions.trigger(id);
        stepSim(interactions, 1.5);
        expect(item.open).toBe(false);
        expect(Math.abs(item.pivots[0].group.rotation.y)).toBeLessThan(0.02);
      }
      unit.builder.dispose();
    }
  });

  it('His & Hers WFH: motorizes both electronic standing desks (74 <-> 112 cm) and toggles dual-27"/MBP & 32"/MBA displays', () => {
    const unit = buildBTOUnit(MOCK_TEXTURES, { ...createInitialState(), wallHeightMode: 'full' });
    const { interactions } = unit;

    const deskHis = interactions.get('desk_his');
    const deskHer = interactions.get('desk_her');
    expect(deskHis).not.toBeNull();
    expect(deskHer).not.toBeNull();
    expect(deskHis.topGroup.position.y).toBe(0);
    expect(deskHer.topGroup.position.y).toBe(0);

    // Raise both standing desks smoothly to +0.38m (112 cm)
    expect(interactions.trigger('desk_his').action).toBe('desk_up');
    expect(interactions.trigger('desk_her').action).toBe('desk_up');
    stepSim(interactions, 2.0);
    expect(deskHis.topGroup.position.y).toBeGreaterThan(0.36);
    expect(deskHer.topGroup.position.y).toBeGreaterThan(0.36);

    // Lower back to seated height (74 cm)
    expect(interactions.trigger('desk_his').action).toBe('desk_down');
    stepSim(interactions, 2.0);
    expect(deskHis.topGroup.position.y).toBeLessThan(0.02);

    // Verify His dual 27" monitors + MacBook Pro (3 screens) & Her 32" monitor + MacBook Air (2 screens)
    const hisScreens = interactions.get('tv_his_monitors');
    const herScreens = interactions.get('tv_her_monitor');
    expect(hisScreens.targets).toHaveLength(3);
    expect(herScreens.targets).toHaveLength(2);
    interactions.trigger('tv_his_monitors');
    expect(hisScreens.on).toBe(false);
    expect(hisScreens.targets.every((m) => m.material.emissiveIntensity === 0)).toBe(true);
    expect(herScreens.on).toBe(true);

    // Verify Herman Miller Aeron in BOTH His & Hers WFH rooms!
    expect(interactions.get('seat_wfh_his').label).toBe('Herman Miller Aeron');
    expect(interactions.get('seat_wfh_her').label).toBe('Her Herman Miller Aeron');

    // Verify clickable Expandable Dining Table toggles cleanly and updates tooltips
    const diningItem = interactions.get('dining_table');
    expect(diningItem).not.toBeNull();
    expect(diningItem.expanded).toBe(false);
    expect(interactions.getTooltip('dining_table')).toMatch(/Expand/i);
    const onToggleDining = vi.fn();
    const res = interactions.trigger('dining_table', { onToggleDining });
    expect(res.action).toBe('dining_expanded');
    expect(onToggleDining).toHaveBeenCalledWith(true, diningItem);

    unit.builder.dispose();
  });

  it('Wall Occlusion: blocks hovering/clicking interactive objects and floors through solid walls while hitting unobstructed targets', () => {
    const unit = buildBTOUnit(MOCK_TEXTURES, { ...createInitialState(), wallHeightMode: 'full' });
    const { interactions, root, floorMeshes } = unit;
    const floorSet = new Set(floorMeshes);

    // 1. Living Room -> North through solid Bedroom 3 wall (z = 9.25) toward His standing desk & Aeron -> MUST BE BLOCKED!
    const rayThroughStudyWall = makeLocalRay([7.12, 0.95, 10.60], [7.12, 0.72, 8.76]);
    expect(interactions.pickInteractive(rayThroughStudyWall, root)).toBeNull();

    // 2. Corridor -> East through solid Bedroom 2 wall (x = 5.50) toward Her standing desk -> MUST BE BLOCKED!
    const rayThroughBed2Wall = makeLocalRay([5.00, 1.05, 4.40], [7.78, 0.72, 3.79]);
    expect(interactions.pickInteractive(rayThroughBed2Wall, root)).toBeNull();

    // 3. Walk Mode floor click from Living Room aimed through solid Study wall at Study floor -> MUST BE BLOCKED!
    const floorThroughWall = makeLocalRay([7.12, 1.50, 10.60], [7.12, 0.0, 7.60]);
    expect(interactions.pickWalkFloor(floorThroughWall, root, floorSet)).toBeNull();

    // 4. Unobstructed clicks INSIDE His WFH Room hit Herman Miller Aeron & His Standing Desk!
    const rayToAeron = makeLocalRay([7.26, 1.15, 7.10], [7.26, 0.72, 7.82]);
    expect(interactions.pickInteractive(rayToAeron, root)?.id).toBe('seat_wfh_his');

    const rayToHisDesk = makeLocalRay([7.12, 1.35, 8.15], [7.12, 0.74, 8.60]);
    expect(interactions.pickInteractive(rayToHisDesk, root)?.id).toBe('desk_his');

    // 5. Unobstructed clicks INSIDE Her WFH Room hit Her Herman Miller Aeron & Her Standing Desk!
    const rayToHerChair = makeLocalRay([7.92, 1.15, 5.20], [7.92, 0.75, 4.64]);
    expect(interactions.pickInteractive(rayToHerChair, root)?.id).toBe('seat_wfh_her');

    const rayToHerDesk = makeLocalRay([7.78, 1.35, 4.25], [7.78, 0.74, 3.92]);
    expect(interactions.pickInteractive(rayToHerDesk, root)?.id).toBe('desk_her');

    unit.builder.dispose();
  });

  it('Tier 2: sitting on toilet bowls auto-lifts their hinged lids and triggers seated callback', () => {
    const unit = buildBTOUnit(MOCK_TEXTURES, { ...createInitialState(), wallHeightMode: 'full' });
    const { interactions } = unit;
    const onSit = vi.fn();

    const lidMain = interactions.get('lid_wc_main');
    expect(lidMain.open).toBe(false);

    interactions.trigger('seat_wc_main', { onSit });
    stepSim(interactions, 1.5);

    expect(onSit).toHaveBeenCalledTimes(1);
    expect(interactions.activeSeatId).toBe('seat_wc_main');
    expect(lidMain.open).toBe(true);
    expect(Math.abs(lidMain.pivots[0].group.rotation.x - lidMain.pivots[0].openAngle)).toBeLessThan(0.02);

    interactions.clearSeat();
    expect(interactions.activeSeatId).toBeNull();
    unit.builder.dispose();
  });

  it('Tier 3: cycles ceiling fan speed, toggles AC airflow louvers, and isolates unique lamp & TV materials', () => {
    const unit = buildBTOUnit(MOCK_TEXTURES, {
      ...createInitialState(),
      wallHeightMode: 'full',
      showFans: true,
      interiorLights: true,
    });
    const { interactions } = unit;

    // Ceiling Fan Speed Cycle: Gentle (1) -> Medium (2) -> Turbo (3) -> Off (0)
    const fan = interactions.get('fan_living');
    const startAngle = fan.rotor.rotation.y;
    const r1 = interactions.trigger('fan_living');
    expect(r1.speedName).toBe('Medium');
    stepSim(interactions, 0.8);
    expect(fan.rotor.rotation.y).toBeGreaterThan(startAngle + 1.0);
    expect(interactions.trigger('fan_living').speedName).toBe('Turbo');
    expect(interactions.trigger('fan_living').speedName).toBe('Off');

    // Aircon FCU toggles louver & cool-airflow ribbons
    const ac = interactions.get('ac_living');
    expect(ac.airflowGroup.visible).toBe(false);
    interactions.trigger('ac_living');
    stepSim(interactions, 1.0);
    expect(ac.airflowGroup.visible).toBe(true);
    expect(Math.abs(ac.louverPivot.rotation.x - ac.louverOpen)).toBeLessThan(0.05);

    // Individual Bedside Lamp isolation: turning OFF Master Left Lamp MUST NOT turn off Master Right Lamp!
    const lampL = interactions.get('lamp_master_l');
    const lampR = interactions.get('lamp_master_r');
    expect(lampL.on).toBe(true);
    expect(lampR.on).toBe(true);
    interactions.trigger('lamp_master_l');
    expect(lampL.targets[0].material.emissiveIntensity).toBe(0);
    expect(lampR.targets[0].material.emissiveIntensity).toBeGreaterThan(1.0);

    // Living OLED TV toggles ambient screen glow independently
    const tv = interactions.get('tv_living');
    expect(tv.on).toBe(false);
    interactions.trigger('tv_living');
    expect(tv.on).toBe(true);
    expect(tv.targets[0].material.emissiveIntensity).toBeGreaterThan(0.5);

    unit.builder.dispose();
  });

  it('Tier 3: launches Robo-Vac test run cleanly inside unit bounds across all 3 Brew Bar dock placements and docks back home', () => {
    for (const brewMode of ['drybar', 'peninsula', 'living_niche']) {
      const unit = buildBTOUnit(MOCK_TEXTURES, {
        ...createInitialState(),
        wallHeightMode: 'full',
        brewMode,
      });
      const { interactions } = unit;
      const vac = interactions.get('robovac_main');
      expect(vac).not.toBeNull();

      const startX = vac.puckGroup.position.x;
      const startZ = vac.puckGroup.position.z;

      interactions.trigger('robovac_main');
      expect(vac.active).toBe(true);

      // Step along its cruise and ensure it moves significantly while staying inside interior bounds
      stepSim(interactions, 3.0, 0.05);
      const midDist = Math.hypot(vac.puckGroup.position.x - startX, vac.puckGroup.position.z - startZ);
      expect(midDist).toBeGreaterThan(0.8);
      expect(isInsideUnitInterior(lx(vac.puckGroup.position.x), lz(vac.puckGroup.position.z), 0.12)).toBe(true);

      // Complete full loop back to dock
      stepSim(interactions, 35.0, 0.05);
      expect(vac.active).toBe(false);
      expect(Math.hypot(vac.puckGroup.position.x - startX, vac.puckGroup.position.z - startZ)).toBeLessThan(0.05);

      unit.builder.dispose();
    }
  });
});
