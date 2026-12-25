// =========================================================================
// SINGAPORE 4-ROOM HDB BTO (NO OCS) RENOVATION BUDGET ESTIMATOR
// Pure module shared by the UI and automated Vitest unit tests
// =========================================================================

export function calculateBudget(state) {
  if (state.isBare) {
    return {
      totalText: '$0 (Handover)',
      minTotal: 0,
      maxTotal: 0,
      items: [{ label: 'No-OCS Bare Handover', min: 0, max: 0 }],
    };
  }

  const raw = [];
  const floorMap = {
    japandi:    ['No-OCS Honey-Oak Vinyl + Screed', 5.5, 7.2],
    muji:       ['No-OCS Pale Birch Vinyl + Screed', 5.2, 6.8],
    luxury:     ['No-OCS Large-Format Marble Tiles + Screed', 10.5, 14.0],
    wabisabi:   ['No-OCS Seamless Microcement + Screed', 11.0, 15.0],
    mcm:        ['No-OCS Teak Engineered Timber + Screed', 7.8, 10.5],
    industrial: ['No-OCS Matte Concrete Tiles + Screed', 8.8, 11.8],
  };
  raw.push(floorMap[state.style] || floorMap.japandi);
  raw.push(['No-OCS Full-Height Bed Doors (3) + Bath & Sanitary', 5.0, 6.8]);
  raw.push(state.dualLivingAC
    ? ['System-5 Dual-Living Aircon (5 FCUs + Piping)', 6.0, 7.8]
    : ['System-4 Inverter Aircon (4 FCUs + Trunking)', 4.2, 5.4]);
  if (state.showFans) raw.push(['DC Timber Ceiling Fans w/ LED (4×)', 1.4, 2.2]);

  const lightBudget = {
    fan_minimal: ['Electrical, Plumbing & Flush LEDs (No False Ceil)', 6.6, 8.8],
    track:       ['Electrical, Plumbing & Surface Track (No False Ceil)', 7.2, 9.6],
    cove:        ['Electrical, Plumbing & Indirect Wall Cove Pelmets', 8.6, 11.4],
    recessed:    ['Electrical, Plumbing, False Ceiling & Recessed LEDs', 9.2, 12.2],
  }[state.lightStyle] || ['Electrical, Plumbing & Flush LEDs (No False Ceil)', 6.6, 8.8];
  raw.push(state.style === 'wabisabi'
    ? ['Electrical, Plumbing & Limewash Plaster', lightBudget[1] + 0.8, lightBudget[2] + 1.2]
    : lightBudget);

  let hackMin = 0;
  let hackMax = 0;
  if (state.bed3Wall !== 'solid') { hackMin += 1.5; hackMax += 2.3; }
  if (state.bed2Wall === 'walkin') { hackMin += 1.4; hackMax += 2.2; }
  if (hackMin > 0) raw.push(['HDB Permit, Hacking & Make-Good', hackMin, hackMax]);
  if (state.bed3Wall === 'half') raw.push(['Half-Wall Plastering & Timber Ledge Cap', 0.9, 1.5]);
  if (state.kitchenMode === 'glass') raw.push(['Kitchen Glass Sliding Door', 2.4, 3.4]);

  const kitBudget = {
    island: ['Kitchen L-Shape + Peninsula + Dish Rack', 8.6, 11.4],
    galley: ['Parallel Galley Kitchen + Spine + Dish Rack', 8.2, 10.8],
    open:   ['Open L-Shape Kitchen + Dish Rack', 6.4, 8.6],
    glass:  ['Wet L-Shape Kitchen + Dish Rack', 6.4, 8.6],
  }[state.kitchenMode] || ['Kitchen Cabinets & Quartz Countertop', 6.8, 9.0];
  raw.push(kitBudget);

  const brewBudget = {
    drybar:       ['Coffee/Matcha Dry Bar + Bath-2 Tap + Vac Bay', 2.4, 3.4],
    peninsula:    ['Foyer Shoe Bench Robo-Vac Bay + Sink Filter Tap', 0.8, 1.3],
    living_niche: ['Living Sideboard Brew Nook + Floating Bean Ledges', 1.9, 2.8],
  }[state.brewMode];
  if (brewBudget) raw.push(brewBudget);

  raw.push([
    state.bed2Wall === 'walkin' ? 'Walk-In Wardrobe + His Study Credenza' : 'Master & Bed 2 Wardrobes + His & Hers Study Credenzas',
    state.bed2Wall === 'walkin' ? 8.5 : 5.6,
    state.bed2Wall === 'walkin' ? 11.4 : 7.4,
  ]);
  if (state.concealHS) raw.push(['Bomb Shelter Fluted Wrap + Shoe Bench', 3.2, 4.5]);
  raw.push(['TV Console, Yard Window & Stacked W/D Tray', 2.6, 3.8]);

  const items = raw.map(([label, min, max]) => ({ label, min, max }));
  const minTotal = Math.round(items.reduce((s, x) => s + x.min, 0));
  const maxTotal = Math.round(items.reduce((s, x) => s + x.max, 0));

  return {
    totalText: `$${minTotal}k – $${maxTotal}k`,
    minTotal,
    maxTotal,
    items,
  };
}
