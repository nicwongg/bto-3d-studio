import { describe, it, expect, vi } from 'vitest';
import { createInitialState, lx, lz } from '../src/scene/constants.js';
import { buildBTOUnit } from '../src/scene/buildUnit.js';
import { isInsideUnitInterior } from '../src/scene/walkability.js';

const MOCK_TEXTURES = {};

function stepSim(interactions, seconds = 1.5, dt = 0.05) {
  const steps = Math.ceil(seconds / dt);
  for (let i = 0; i < steps; i++) interactions.update(dt, true);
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

    // "Open All Doors" opens room doors + fridge without opening toilet lids
    interactions.setAllDoorsOpen(true);
    expect(interactions.areAnyDoorsOpen()).toBe(true);
    expect(interactions.get('door_study').open).toBe(true);
    expect(interactions.get('lid_wc_main').open).toBe(false);

    interactions.setAllDoorsOpen(false);
    expect(interactions.areAnyDoorsOpen()).toBe(false);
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
