import { W, L } from './constants.js';

// =========================================================================
// INTERIOR FOOTPRINT & WALKABILITY VALIDATION (Shared by Walk Mode & Tests)
// =========================================================================

export function isInsideUnitInterior(localX, localZ, margin = 0.22) {
  if (localX < margin || localX > W - margin || localZ < margin || localZ > L - margin) return false;
  // Exterior NW void outside Main Bath / AC ledge
  if (localX < 4.50 && localZ < 1.96) return false;
  // Exterior AC Ledge & exterior laundry bay North of Service Yard parapet
  if (localX < 2.52 && localZ < 5.06) return false;
  // Exterior common corridor West of Foyer
  if (localX < 1.60 && localZ > 9.48) return false;
  // Bomb Shelter solid RC interior (1.575..4.375, 11.15..12.90)
  if (localX > 1.50 && localX < 4.44 && localZ > 11.08) return false;
  return true;
}

export function isWalkablePoint(localX, localZ) {
  return isInsideUnitInterior(localX, localZ, 0.26);
}
