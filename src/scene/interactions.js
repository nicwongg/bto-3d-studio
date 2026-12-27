import * as THREE from 'three';
import { gx, gz } from './constants.js';

// =========================================================================
// INTERACTIVE SCENE REGISTRY (Tier 1 Doors/Fridge + Tier 2 Seats + Tier 3 Appliances)
// Pure Three.js state & animation engine — 100% testable in Vitest & Browser!
// =========================================================================

export class InteractionRegistry {
  constructor() {
    this.items = new Map();
    this.hitMeshes = [];
    this.activeSeatId = null;
  }

  register(item, hitMeshes = []) {
    this.items.set(item.id, item);
    for (const m of hitMeshes) {
      if (!m) continue;
      m.userData.interactId = item.id;
      this.hitMeshes.push(m);
    }
    return item;
  }

  // Register a group recursively as clickable hit targets for an item
  registerGroup(item, group) {
    const meshes = [];
    group.traverse((obj) => {
      if (obj.isMesh) meshes.push(obj);
    });
    return this.register(item, meshes);
  }

  get(id) {
    return this.items.get(id) || null;
  }

  getAll(type = null) {
    const arr = Array.from(this.items.values());
    return type ? arr.filter((i) => i.type === type) : arr;
  }

  getTooltip(id) {
    const item = this.items.get(id);
    if (!item) return null;
    switch (item.type) {
      case 'hinge':
      case 'slide':
        return item.open
          ? (item.openLabel || `Close ${item.label}`)
          : (item.closedLabel || `Open ${item.label}`);
      case 'seat':
        return this.activeSeatId === item.id
          ? `Seated: ${item.label} (Click Stand Up / Esc)`
          : `Sit on ${item.label}${item.note ? ` · ${item.note}` : ''}`;
      case 'fan': {
        const nextIdx = (item.speedIndex + 1) % item.speeds.length;
        return `${item.label} (${item.speedNames[item.speedIndex]}) → Click for ${item.speedNames[nextIdx]}`;
      }
      case 'ac':
        return item.open
          ? `${item.label} (Airflow ON) → Click to Turn Off`
          : `${item.label} → Click to Preview Cool Airflow`;
      case 'lamp':
      case 'tv':
        return item.on ? `Turn Off ${item.label}` : `Turn On ${item.label}`;
      case 'desk':
        return item.open
          ? `Lower ${item.label} (${item.standCm || 112} → ${item.sitCm || 74} cm)`
          : `Raise ${item.label} (${item.sitCm || 74} → ${item.standCm || 112} cm)`;
      case 'dining_toggle':
        return item.expanded
          ? (item.expandedTip || `Fold ${item.label} to Compact (4-Pax)`)
          : (item.compactTip || `Expand ${item.label} for Hosting (6–8 Pax)`);
      case 'robovac':
        return item.active && !item.returning
          ? 'Robo-Vac Cleaning → Click to Return to Dock'
          : 'Click to Start Robo-Vac Test Run';
      default:
        return item.label;
    }
  }

  // Wall-occluded raycast picker: only returns an interactive target if it is the FIRST
  // visible solid mesh along the ray (never clicks or hovers through walls, floors, or doors!).
  pickInteractive(raycaster, root) {
    if (!root) return null;
    root.updateMatrixWorld(true);
    const hits = raycaster.intersectObject(root, true);
    for (const h of hits) {
      const obj = h.object;
      if (!obj || !obj.visible || obj.userData?.ignoreRaycast) continue;
      let hidden = false;
      for (let p = obj.parent; p; p = p.parent) {
        if (p.visible === false) { hidden = true; break; }
      }
      if (hidden) continue;

      const id = obj.userData?.interactId;
      if (id && this.items.has(id)) {
        return { id, hit: h };
      }
      // First visible non-interactive solid hit (wall, floor, ceiling, closed panel, cabinet) occludes anything behind it!
      return null;
    }
    return null;
  }

  // Wall-occluded floor picker for Walk Mode click-to-glide (blocks teleporting through walls)
  pickWalkFloor(raycaster, root, floorSet) {
    if (!root || !floorSet) return null;
    root.updateMatrixWorld(true);
    const hits = raycaster.intersectObject(root, true);
    for (const h of hits) {
      const obj = h.object;
      if (!obj || !obj.visible || obj.userData?.ignoreRaycast) continue;
      let hidden = false;
      for (let p = obj.parent; p; p = p.parent) {
        if (p.visible === false) { hidden = true; break; }
      }
      if (hidden) continue;

      if (floorSet.has(obj)) return h;
      return null;
    }
    return null;
  }

  trigger(id, callbacks = {}) {
    const item = this.items.get(id);
    if (!item) return null;

    if (item.type === 'hinge' || item.type === 'slide') {
      item.open = !item.open;
      if (item.lightMesh) item.lightMesh.visible = item.open;
      return { action: item.open ? 'opened' : 'closed', item };
    }

    if (item.type === 'desk') {
      item.open = !item.open;
      return { action: item.open ? 'desk_up' : 'desk_down', item };
    }

    if (item.type === 'dining_toggle') {
      item.expanded = !item.expanded;
      if (callbacks.onToggleDining) callbacks.onToggleDining(item.expanded, item);
      return { action: item.expanded ? 'dining_expanded' : 'dining_compact', item };
    }

    if (item.type === 'seat') {
      if (item.linkedLidId) {
        const lid = this.items.get(item.linkedLidId);
        if (lid && !lid.open) lid.open = true;
      }
      this.activeSeatId = item.id;
      if (callbacks.onSit) callbacks.onSit(item);
      return { action: 'seated', item };
    }

    if (item.type === 'fan') {
      item.speedIndex = (item.speedIndex + 1) % item.speeds.length;
      return { action: 'fan_speed', speedName: item.speedNames[item.speedIndex], item };
    }

    if (item.type === 'ac') {
      item.open = !item.open;
      if (item.airflowGroup) item.airflowGroup.visible = item.open;
      return { action: item.open ? 'ac_on' : 'ac_off', item };
    }

    if (item.type === 'lamp' || item.type === 'tv') {
      item.on = !item.on;
      for (const m of item.targets || []) {
        if (!m.material) continue;
        if (item.on) {
          if (item.onColor != null) m.material.color.setHex(item.onColor);
          if (item.onEmissive != null) m.material.emissive.setHex(item.onEmissive);
          m.material.emissiveIntensity = item.onIntensity ?? 1.4;
        } else {
          if (item.offColor != null) m.material.color.setHex(item.offColor);
          m.material.emissiveIntensity = 0.0;
        }
      }
      return { action: item.on ? 'lit' : 'off', item };
    }

    if (item.type === 'robovac') {
      if (!item.active) {
        item.active = true;
        item.returning = false;
        item.pathIdx = 0;
      } else if (!item.returning) {
        item.returning = true;
      } else {
        item.returning = false;
      }
      return { action: item.returning ? 'returning' : 'cleaning', item };
    }

    return { action: 'none', item };
  }

  setAllDoorsOpen(open) {
    let changed = 0;
    for (const item of this.items.values()) {
      if ((item.type === 'hinge' || item.type === 'slide') && item.isDoorGroup !== false) {
        item.open = Boolean(open);
        if (item.lightMesh) item.lightMesh.visible = item.open;
        changed++;
      }
    }
    return changed;
  }

  areAnyDoorsOpen() {
    let total = 0;
    let openCount = 0;
    for (const item of this.items.values()) {
      if ((item.type === 'hinge' || item.type === 'slide') && item.isDoorGroup !== false) {
        total++;
        if (item.open) openCount++;
      }
    }
    return total > 0 && openCount >= Math.ceil(total / 2);
  }

  clearSeat() {
    this.activeSeatId = null;
  }

  // Advance all smooth hinges, sliders, standing desks, spinning fans, AC airflow ribbons & Robo-Vac
  update(dt, globalFansSpin = true) {
    const k = Math.min(1, dt * 7.5);
    const deskK = Math.min(1, dt * 5.2);
    for (const item of this.items.values()) {
      if (item.type === 'hinge') {
        const target = item.open ? 1 : 0;
        item.progress += (target - item.progress) * k;
        if (Math.abs(target - item.progress) < 0.001) item.progress = target;
        const axis = item.axis || 'y';
        for (const pv of item.pivots) {
          const angle = pv.closedAngle + (pv.openAngle - pv.closedAngle) * item.progress;
          pv.group.rotation[axis] = angle;
        }
      } else if (item.type === 'slide') {
        const target = item.open ? 1 : 0;
        item.progress += (target - item.progress) * k;
        if (Math.abs(target - item.progress) < 0.001) item.progress = target;
        item.group.position.lerpVectors(item.closedPos, item.openPos, item.progress);
      } else if (item.type === 'desk') {
        const target = item.open ? 1 : 0;
        item.progress += (target - item.progress) * deskK;
        if (Math.abs(target - item.progress) < 0.001) item.progress = target;
        if (item.topGroup) {
          item.topGroup.position.y = (item.liftHeight ?? 0.38) * item.progress;
        }
      } else if (item.type === 'fan') {
        const targetSpeed = globalFansSpin ? item.speeds[item.speedIndex] : 0;
        item.currentSpeed += (targetSpeed - item.currentSpeed) * Math.min(1, dt * 4.0);
        if (item.rotor) item.rotor.rotation.y += dt * item.currentSpeed;
      } else if (item.type === 'ac') {
        const target = item.open ? 1 : 0;
        item.progress += (target - item.progress) * k;
        if (item.louverPivot) {
          item.louverPivot.rotation.x = item.louverClosed + (item.louverOpen - item.louverClosed) * item.progress;
        }
        if (item.airflowGroup && item.open) {
          item.flowPhase = (item.flowPhase + dt * 2.2) % (Math.PI * 2);
          item.airflowGroup.children.forEach((ribbon, idx) => {
            if (ribbon.material) {
              ribbon.material.opacity = 0.38 + 0.16 * Math.sin(item.flowPhase - idx * 0.9);
            }
          });
        }
      } else if (item.type === 'robovac' && item.active && item.puckGroup) {
        const targetLocal = item.returning ? item.dockPos : item.waypoints[item.pathIdx];
        const tx = gx(targetLocal[0]);
        const tz = gz(targetLocal[1]);
        const cur = item.puckGroup.position;
        const dx = tx - cur.x;
        const dz = tz - cur.z;
        const dist = Math.hypot(dx, dz);
        const speed = 0.95; // Realistic smooth ~1 m/s test cruise!
        if (dist < 0.04) {
          cur.x = tx;
          cur.z = tz;
          if (item.returning) {
            item.active = false;
            item.returning = false;
            item.pathIdx = 0;
          } else {
            item.pathIdx++;
            if (item.pathIdx >= item.waypoints.length) {
              item.returning = true;
            }
          }
        } else {
          const step = Math.min(dist, speed * dt);
          cur.x += (dx / dist) * step;
          cur.z += (dz / dist) * step;
          item.puckGroup.rotation.y = Math.atan2(dx, dz);
        }
      }
    }
  }
}
