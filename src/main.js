import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import './style.css';
import {
  gx, gz, lx, lz,
  createInitialState, PRESETS, PALETTES, CAM_PRESETS, WALK_SPOTS,
} from './scene/constants.js';
import { buildTextureLibrary } from './textures.js';
import { buildBTOUnit } from './scene/buildUnit.js';
import { calculateBudget } from './scene/budget.js';
import { isWalkablePoint } from './scene/walkability.js';

// =========================================================================
// RAIL GREEN · 4-ROOM HDB BTO — INTERACTIVE THREE.JS (WEBGL2) STUDIO
// Orbit + First-Person Walk + Seated Sightlines + Tier 1–3 Interactions
// =========================================================================

const canvas = document.getElementById('glcanvas');
const viewportWrap = document.getElementById('viewport-wrap');
const labelsLayer = document.getElementById('labels-layer');
const compassSvg = document.getElementById('compass-svg');
const walkHud = document.getElementById('walk-hud');
const seatHud = document.getElementById('seat-hud');
const seatPill = document.getElementById('seat-pill');
const tooltipEl = document.getElementById('interact-tooltip');
const toastEl = document.getElementById('action-toast');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
} catch {
  document.getElementById('webgl-fallback').classList.remove('hidden');
  throw new Error('WebGL unavailable');
}

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xebe6de);

// PMREM HDRI Room Environment for genuine PBR reflections
const pmrem = new THREE.PMREMGenerator(renderer);
const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
scene.environment = envRT.texture;
scene.environmentIntensity = 0.62;
pmrem.dispose();

const camera = new THREE.PerspectiveCamera(42, 1, 0.10, 120);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 1.4;
controls.maxDistance = 26;
controls.maxPolarAngle = Math.PI * 0.495;
controls.target.set(0.1, 0.35, 0.2);

// --- LIGHTING RIG ---
const hemiLight = new THREE.HemisphereLight(0xf3f7ff, 0x8d7e6b, 0.65);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff3de, 2.15);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 2.0;
sunLight.shadow.camera.far = 38.0;
const d = 10.5;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.025;
scene.add(sunLight);

const interiorLights = [
  { pos: [gx(3.76), 1.98, gz(7.95)], dist: 7.5 },
  { pos: [gx(6.85), 2.25, gz(11.05)], dist: 8.5 },
  { pos: [gx(7.25), 2.10, gz(7.75)], dist: 6.5 },
  { pos: [gx(7.25), 2.10, gz(4.78)], dist: 6.5 },
  { pos: [gx(7.15), 2.10, gz(1.50)], dist: 7.2 },
].map(({ pos, dist }) => {
  const pt = new THREE.PointLight(0xffe0ad, 1.4, dist, 1.5);
  pt.position.set(pos[0], pos[1], pos[2]);
  scene.add(pt);
  return pt;
});

// Walk Mode floor teleport destination marker
const ringGeo = new THREE.RingGeometry(0.14, 0.21, 28);
ringGeo.rotateX(-Math.PI / 2);
const ringMat = new THREE.MeshBasicMaterial({ color: 0x2f6b56, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
const teleportRing = new THREE.Mesh(ringGeo, ringMat);
teleportRing.visible = false;
scene.add(teleportRing);

// --- STATE ---
const state = createInitialState();
const textures = buildTextureLibrary(renderer);
let unitData = null;
let labelEls = [];
let activeCamName = 'dollhouse';
let camTween = null;
let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2400);
}

function resolveCamPreset(name) {
  if (name === 'brew') {
    if (state.brewMode === 'living_niche') return CAM_PRESETS.brew_liv;
    if (state.brewMode === 'peninsula') return CAM_PRESETS.brew_pen;
  }
  return CAM_PRESETS[name];
}

function sphericalToPos(p) {
  return new THREE.Vector3(
    p.tx + p.dist * Math.cos(p.pitch) * Math.sin(p.yaw),
    p.ty + p.dist * Math.sin(p.pitch),
    p.tz + p.dist * Math.cos(p.pitch) * Math.cos(p.yaw),
  );
}

function setOrbitPreset(name, instant = false) {
  const p = resolveCamPreset(name);
  if (!p) return;
  activeCamName = name;
  const targetPos = sphericalToPos(p);
  const targetLook = new THREE.Vector3(p.tx, p.ty, p.tz);
  const targetFov = p.fov ?? 42;
  if (instant) {
    camera.position.copy(targetPos);
    controls.target.copy(targetLook);
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    }
    controls.update();
    camTween = null;
  } else {
    camTween = {
      startPos: camera.position.clone(),
      endPos: targetPos,
      startLook: controls.target.clone(),
      endLook: targetLook,
      startFov: camera.fov,
      endFov: targetFov,
      t: 0,
    };
  }
  syncCamButtons();
}

// =========================================================================
// WALK MODE + SEATED SIGHTLINE MODE (Tier 2!)
// =========================================================================
const EYE_H = 1.58;
const walk = {
  pos: new THREE.Vector3(gx(3.70), EYE_H, gz(10.15)),
  yaw: -2.18,
  pitch: -0.04,
  keys: new Set(),
  glideTarget: null,
};

const seatState = {
  active: false,
  item: null,
  wasWalking: false,
  returnWallMode: 'cut',
  savedCamPos: null,
  savedTarget: null,
  yaw: 0,
  pitch: -0.04,
  targetPos: new THREE.Vector3(),
};

function applyFirstPersonCamera(pos, yaw, pitch) {
  camera.position.copy(pos);
  const euler = new THREE.Euler(pitch, yaw, 0, 'YXZ');
  camera.quaternion.setFromEuler(euler);
}

function jumpWalkToRoom(roomName) {
  const spot = WALK_SPOTS[roomName] || WALK_SPOTS.dollhouse;
  walk.pos.set(gx(spot.lx), EYE_H, gz(spot.lz));
  walk.yaw = spot.yaw;
  walk.pitch = spot.pitch;
  walk.glideTarget = null;
  activeCamName = roomName;
  applyFirstPersonCamera(walk.pos, walk.yaw, walk.pitch);
  syncCamButtons();
}

function enterWalkMode(roomName = 'dollhouse') {
  if (seatState.active) standUp(false);
  state.walkMode = true;
  if (state.wallHeightMode !== 'full') {
    state.wallHeightMode = 'full';
    rebuildUnit();
  }
  controls.enabled = false;
  camTween = null;
  camera.fov = 60;
  camera.updateProjectionMatrix();
  viewportWrap.classList.add('is-walking');
  walkHud.classList.remove('hidden');
  jumpWalkToRoom(roomName);
  syncUI();
}

function exitWalkMode(returnPreset = 'dollhouse') {
  if (seatState.active) standUp(false);
  if (!state.walkMode) return;
  state.walkMode = false;
  walk.keys.clear();
  walk.glideTarget = null;
  teleportRing.visible = false;
  controls.enabled = true;
  camera.fov = 42;
  camera.updateProjectionMatrix();
  viewportWrap.classList.remove('is-walking');
  walkHud.classList.add('hidden');
  setOrbitPreset(returnPreset, false);
  syncUI();
}

function enterSeatMode(seatItem) {
  if (!seatState.active) {
    seatState.wasWalking = state.walkMode;
    seatState.returnWallMode = state.wallHeightMode;
    seatState.savedCamPos = camera.position.clone();
    seatState.savedTarget = controls.target.clone();
    seatState.savedFov = camera.fov;
  }
  seatState.active = true;
  seatState.item = seatItem;
  seatState.yaw = seatItem.yaw;
  seatState.pitch = seatItem.pitch ?? -0.04;
  seatState.targetPos.set(gx(seatItem.localPos[0]), seatItem.seatHeight, gz(seatItem.localPos[1]));

  // Ensure Full 2.6m interior walls & ceiling when sitting for true sightlines!
  if (state.wallHeightMode !== 'full') {
    const reopenLidId = seatItem.linkedLidId;
    state.wallHeightMode = 'full';
    rebuildUnit();
    if (reopenLidId) {
      const lid = unitData.interactions.get(reopenLidId);
      if (lid) lid.open = true;
    }
    unitData.interactions.activeSeatId = seatItem.id;
  }

  controls.enabled = false;
  camTween = null;
  walk.glideTarget = null;
  teleportRing.visible = false;
  camera.fov = 58;
  camera.updateProjectionMatrix();
  applyFirstPersonCamera(seatState.targetPos, seatState.yaw, seatState.pitch);

  walkHud.classList.add('hidden');
  seatHud.classList.remove('hidden');
  seatPill.textContent = `Seated: ${seatItem.label} · ${seatItem.seatHeight.toFixed(2)}m`;
  showToast(`Seated on ${seatItem.label}${seatItem.note ? ` — ${seatItem.note}` : ''}`);
  syncUI();
}

function standUp(restoreCamera = true) {
  if (!seatState.active) return;
  const wasWalking = seatState.wasWalking;
  const seat = seatState.item;
  seatState.active = false;
  seatState.item = null;
  if (unitData) unitData.interactions.clearSeat();
  seatHud.classList.add('hidden');

  if (!restoreCamera) return;

  if (wasWalking) {
    state.walkMode = true;
    walk.pos.set(gx(seat.localPos[0]), EYE_H, gz(seat.localPos[1]));
    walk.yaw = seatState.yaw;
    walk.pitch = -0.04;
    camera.fov = 60;
    camera.updateProjectionMatrix();
    applyFirstPersonCamera(walk.pos, walk.yaw, walk.pitch);
    walkHud.classList.remove('hidden');
  } else {
    state.walkMode = false;
    controls.enabled = true;
    const restoreFov = seatState.savedFov ?? (resolveCamPreset(activeCamName)?.fov ?? 42);
    if (seatState.savedCamPos && seatState.savedTarget) {
      camTween = {
        startPos: camera.position.clone(),
        endPos: seatState.savedCamPos.clone(),
        startLook: camera.position.clone().add(new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion)),
        endLook: seatState.savedTarget.clone(),
        startFov: camera.fov,
        endFov: restoreFov,
        t: 0,
      };
    } else {
      setOrbitPreset(activeCamName, false);
    }
  }
  showToast('Stood up');
  syncUI();
}

// =========================================================================
// UNIFIED POINTER RAYCASTING (Hover Tooltip + Short-Click Trigger + Drag Look)
// =========================================================================
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const pointer = { down: false, button: 0, startX: 0, startY: 0, lastX: 0, lastY: 0, moved: false };

function raycastInteract(clientX, clientY) {
  if (!unitData) return null;
  const rect = canvas.getBoundingClientRect();
  ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  return unitData.interactions.pickInteractive(raycaster, unitData.root);
}

function triggerInteractive(id) {
  if (!unitData) return null;
  const res = unitData.interactions.trigger(id, {
    onSit: enterSeatMode,
    onToggleDining: (expanded) => {
      state.diningExpanded = expanded;
      state.isBare = false;
      rebuildUnit();
      syncUI();
    },
  });
  if (!res) return null;
  const { action, item } = res;
  if (action === 'opened') showToast(`Opened ${item.label}`);
  else if (action === 'closed') showToast(`Closed ${item.label}`);
  else if (action === 'desk_up') showToast(`Raised ${item.label} → ${item.standCm || 112} cm (Stand)`);
  else if (action === 'desk_down') showToast(`Lowered ${item.label} → ${item.sitCm || 74} cm (Sit)`);
  else if (action === 'dining_expanded') {
    const d = unitData?.meta?.dining;
    showToast(`Expanded ${d?.label || item.label} (${d?.lengthM?.toFixed(2) || '1.76'}m · ${d?.seatsCount || 6}-Pax)`);
  } else if (action === 'dining_compact') {
    const d = unitData?.meta?.dining;
    showToast(`Folded ${d?.label || item.label} to Compact (${d?.lengthM?.toFixed(2) || '1.24'}m · ${d?.seatsCount || 4}-Pax)`);
  }
  else if (action === 'fan_speed') showToast(`${item.label} → ${res.speedName}`);
  else if (action === 'ac_on') showToast(`${item.label} Airflow ON`);
  else if (action === 'ac_off') showToast(`${item.label} Airflow OFF`);
  else if (action === 'lit') showToast(`${item.label} ON`);
  else if (action === 'off') showToast(`${item.label} OFF`);
  else if (action === 'cleaning') showToast('Robo-Vac started Living & Dining test run');
  else if (action === 'returning') showToast('Robo-Vac returning to dock');
  syncUI();
  return res;
}

canvas.addEventListener('pointerdown', (e) => {
  pointer.down = true;
  pointer.button = e.button;
  pointer.startX = e.clientX;
  pointer.startY = e.clientY;
  pointer.lastX = e.clientX;
  pointer.lastY = e.clientY;
  pointer.moved = false;
  if (!state.walkMode && !seatState.active) camTween = null;
  if (state.walkMode || seatState.active) canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  const rect = canvas.getBoundingClientRect();
  if (pointer.down) {
    const totalDrift = Math.hypot(e.clientX - pointer.startX, e.clientY - pointer.startY);
    if (totalDrift > 4) pointer.moved = true;
    const dx = e.clientX - pointer.lastX;
    const dy = e.clientY - pointer.lastY;
    pointer.lastX = e.clientX;
    pointer.lastY = e.clientY;

    if (seatState.active) {
      seatState.yaw -= dx * 0.0045;
      seatState.pitch = Math.max(-0.85, Math.min(0.85, seatState.pitch - dy * 0.0040));
      applyFirstPersonCamera(seatState.targetPos, seatState.yaw, seatState.pitch);
    } else if (state.walkMode) {
      walk.yaw -= dx * 0.0045;
      walk.pitch = Math.max(-0.95, Math.min(0.95, walk.pitch - dy * 0.0040));
      applyFirstPersonCamera(walk.pos, walk.yaw, walk.pitch);
    }
    tooltipEl.classList.add('hidden');
    return;
  }

  // Hover inspection (wall-occluded in Orbit, Walk, AND Seated Mode!)
  const hit = raycastInteract(e.clientX, e.clientY);
  if (hit) {
    const tip = unitData.interactions.getTooltip(hit.id);
    tooltipEl.textContent = tip;
    tooltipEl.classList.remove('hidden');
    const localX = Math.min(rect.width - 220, Math.max(8, e.clientX - rect.left));
    const localY = Math.max(42, e.clientY - rect.top);
    tooltipEl.style.left = `${localX}px`;
    tooltipEl.style.top = `${localY}px`;
    viewportWrap.classList.add('is-hovering');
    teleportRing.visible = false;
  } else {
    tooltipEl.classList.add('hidden');
    viewportWrap.classList.remove('is-hovering');
    if (state.walkMode && !seatState.active && unitData) {
      ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const flHit = unitData.interactions.pickWalkFloor(raycaster, unitData.root, unitData.floorSet);
      if (flHit && isWalkablePoint(lx(flHit.point.x), lz(flHit.point.z))) {
        teleportRing.position.set(flHit.point.x, 0.025, flHit.point.z);
        teleportRing.visible = true;
      } else {
        teleportRing.visible = false;
      }
    }
  }
});

canvas.addEventListener('pointerup', (e) => {
  const isShortClick = pointer.down && !pointer.moved && pointer.button === 0;
  pointer.down = false;
  if (!isShortClick) return;

  // 1. Check wall-occluded interactive object click first (doors, desks, fridge, seats, robo-vac, fans, AC, lamps, TV!)
  const hit = raycastInteract(e.clientX, e.clientY);
  if (hit) {
    triggerInteractive(hit.id);
    return;
  }

  // 2. Otherwise in Walk Mode (standing), glide smoothly to clicked visible floor location
  if (state.walkMode && !seatState.active && unitData) {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const flHit = unitData.interactions.pickWalkFloor(raycaster, unitData.root, unitData.floorSet);
    if (flHit) {
      const pt = flHit.point;
      if (isWalkablePoint(lx(pt.x), lz(pt.z))) {
        walk.glideTarget = new THREE.Vector3(pt.x, EYE_H, pt.z);
      }
    }
  }
});

canvas.addEventListener('pointerleave', () => {
  tooltipEl.classList.add('hidden');
  viewportWrap.classList.remove('is-hovering');
});

window.addEventListener('keydown', (e) => {
  if (seatState.active && (e.key === 'Escape' || e.key === ' ')) {
    e.preventDefault();
    standUp(true);
    return;
  }
  if (!state.walkMode) return;
  if (e.key === 'Escape') { exitWalkMode('dollhouse'); return; }
  const k = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) {
    walk.keys.add(k);
    walk.glideTarget = null;
  }
});

window.addEventListener('keyup', (e) => {
  walk.keys.delete(e.key.toLowerCase());
});

// Touch / Mouse D-Pad Buttons for Walk Mode
document.querySelectorAll('.pad-btn').forEach((btn) => {
  const dir = btn.dataset.move;
  const mapKey = { fwd: 'w', back: 's', left: 'a', right: 'd' }[dir];
  const down = (e) => { e.preventDefault(); walk.keys.add(mapKey); walk.glideTarget = null; };
  const up = () => walk.keys.delete(mapKey);
  btn.addEventListener('pointerdown', down);
  btn.addEventListener('pointerup', up);
  btn.addEventListener('pointerleave', up);
  btn.addEventListener('pointercancel', up);
});

// =========================================================================
// REBUILD SCENE & BUDGET
// =========================================================================
function rebuildUnit() {
  if (unitData) {
    scene.remove(unitData.root);
    unitData.builder.dispose();
  }
  unitData = buildBTOUnit(textures, state);
  unitData.floorSet = new Set(unitData.floorMeshes);
  scene.add(unitData.root);

  labelsLayer.innerHTML = '';
  labelEls = unitData.roomLabels.map((item) => {
    const el = document.createElement('div');
    el.className = 'room-label';
    el.style.display = state.showLabels ? '' : 'none';
    el.innerHTML = `<strong>${item.text}</strong><span>${item.sub}</span>`;
    labelsLayer.appendChild(el);
    return { el, ...item };
  });

  updateBudgetUI();
}

function updateBudgetUI() {
  const b = calculateBudget(state);
  document.getElementById('budget-total').textContent = b.totalText;
  document.getElementById('budget-breakdown').innerHTML = b.items.map((x) =>
    `<div class="budget-row"><span>${x.label}</span><span class="mono">${x.max === 0 ? '$0' : `$${x.min.toFixed(1)}k–$${x.max.toFixed(1)}k`}</span></div>`,
  ).join('');
}

// =========================================================================
// SUN / MOOD ENVIRONMENT & RENDER LOOP
// =========================================================================
const sunReadout = document.getElementById('sun-readout');

function updateSunEnvironment() {
  const v = state.sunVal;
  const night = Math.max(0, Math.min(1, (v - 76) / 18));
  const dayT = Math.min(1, v / 76);
  const angle = dayT * Math.PI;

  const sx = Math.cos(angle) * 14.0;
  const sy = Math.max(5.5, Math.sin(angle) * 16.0 + 4.0);
  const sz = -4.5 * Math.cos(angle) + 2.2;
  sunLight.position.set(sx, sy, sz);

  const warmth = Math.abs(dayT - 0.5) * 2.0;
  sunLight.color.setRGB(1.0, 0.95 - warmth * 0.12, 0.88 - warmth * 0.24);
  sunLight.intensity = 2.15 * (1 - night * 0.92);
  sunLight.castShadow = Boolean(state.showShadows && night < 0.92);

  hemiLight.intensity = 0.68 * (1 - night * 0.72) + 0.16 * night;
  scene.environmentIntensity = 0.64 * (1 - night * 0.68) + 0.18 * night;

  const isDark = document.documentElement.classList.contains('dark');
  const dayBg = isDark ? new THREE.Color(0x161920) : new THREE.Color(0xebe6de);
  const nightBg = new THREE.Color(0x0d1017);
  const bgCol = dayBg.clone().lerp(nightBg, night * 0.88);
  scene.background = bgCol;

  const groundMesh = unitData?.root?.getObjectByName('studio_ground');
  if (groundMesh && groundMesh.material) {
    groundMesh.material.color.copy(bgCol).multiplyScalar(isDark ? 1.05 : 0.99);
  }

  const ptStrength = state.interiorLights ? (0.55 + night * 2.2) : 0.0;
  for (const pt of interiorLights) pt.intensity = ptStrength;

  const totalMins = Math.round(450 + (v / 100) * 870);
  const hh = Math.floor(totalMins / 60);
  const mm = totalMins % 60;
  const h12 = ((hh + 11) % 12) + 1;
  const ampm = hh >= 12 ? 'PM' : 'AM';
  const desc = v < 28 ? 'Golden Morning Sun (ENE)' : v < 60 ? 'Crisp Midday Light' : v < 80 ? 'Warm Afternoon (W)' : 'Cozy Evening LEDs';
  sunReadout.textContent = `${desc} · ${h12}:${mm < 10 ? '0' : ''}${mm} ${ampm}`;
}

function resize() {
  const rect = viewportWrap.getBoundingClientRect();
  const w = Math.max(1, Math.floor(rect.width));
  const h = Math.max(1, Math.floor(rect.height));
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
window.addEventListener('resize', resize);

const clock = new THREE.Clock();
const tmpProj = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());

  // 1. Advance all interactive hinges, sliding doors, fans, AC louvers/airflow & autonomous Robo-Vac!
  if (unitData) {
    unitData.interactions.update(dt, state.showFans && state.spinFans && state.wallHeightMode === 'full');
  }

  // 2. Camera updates (Seated vs Walk vs Smooth Orbit)
  if (seatState.active) {
    camera.position.lerp(seatState.targetPos, Math.min(1, dt * 10));
    const euler = new THREE.Euler(seatState.pitch, seatState.yaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler);
    compassSvg.style.transform = `rotate(${(seatState.yaw * 180 / Math.PI).toFixed(1)}deg)`;
  } else if (state.walkMode) {
    const speed = (walk.keys.has('shift') ? 3.2 : 1.95) * dt;
    const fwd = new THREE.Vector3(-Math.sin(walk.yaw), 0, -Math.cos(walk.yaw));
    const right = new THREE.Vector3(Math.cos(walk.yaw), 0, -Math.sin(walk.yaw));
    const delta = new THREE.Vector3();

    if (walk.keys.has('w') || walk.keys.has('arrowup')) delta.add(fwd);
    if (walk.keys.has('s') || walk.keys.has('arrowdown')) delta.sub(fwd);
    if (walk.keys.has('d') || walk.keys.has('arrowright')) delta.add(right);
    if (walk.keys.has('a') || walk.keys.has('arrowleft')) delta.sub(right);

    if (delta.lengthSq() > 0) {
      delta.normalize().multiplyScalar(speed);
      const nx = walk.pos.x + delta.x;
      const nz = walk.pos.z + delta.z;
      if (isWalkablePoint(lx(nx), lz(walk.pos.z))) walk.pos.x = nx;
      if (isWalkablePoint(lx(walk.pos.x), lz(nz))) walk.pos.z = nz;
      applyFirstPersonCamera(walk.pos, walk.yaw, walk.pitch);
    } else if (walk.glideTarget) {
      const dist = walk.pos.distanceTo(walk.glideTarget);
      if (dist < 0.04) {
        walk.pos.copy(walk.glideTarget);
        walk.glideTarget = null;
      } else {
        walk.pos.lerp(walk.glideTarget, Math.min(1, dt * 7.5));
      }
      applyFirstPersonCamera(walk.pos, walk.yaw, walk.pitch);
    }
    compassSvg.style.transform = `rotate(${(walk.yaw * 180 / Math.PI).toFixed(1)}deg)`;
  } else {
    if (camTween) {
      camTween.t = Math.min(1, camTween.t + dt * 2.8);
      const ease = 1 - Math.pow(1 - camTween.t, 3);
      camera.position.lerpVectors(camTween.startPos, camTween.endPos, ease);
      controls.target.lerpVectors(camTween.startLook, camTween.endLook, ease);
      if (camTween.endFov !== undefined) {
        const nextFov = camTween.startFov + (camTween.endFov - camTween.startFov) * ease;
        if (Math.abs(camera.fov - nextFov) > 0.02) {
          camera.fov = nextFov;
          camera.updateProjectionMatrix();
        }
      }
      if (camTween.t >= 1) camTween = null;
    }
    controls.update();
    const az = controls.getAzimuthalAngle();
    compassSvg.style.transform = `rotate(${(az * 180 / Math.PI).toFixed(1)}deg)`;
  }

  updateSunEnvironment();
  renderer.render(scene, camera);

  // 3. Project Room Labels
  if (state.showLabels && !state.walkMode && !seatState.active) {
    const rect = viewportWrap.getBoundingClientRect();
    for (const item of labelEls) {
      item.el.style.display = '';
      tmpProj.copy(item.pos).project(camera);
      if (tmpProj.z > 1) { item.el.style.opacity = '0'; continue; }
      const sx = (tmpProj.x * 0.5 + 0.5) * rect.width;
      const sy = (-tmpProj.y * 0.5 + 0.5) * rect.height;
      item.el.style.left = `${sx}px`;
      item.el.style.top = `${sy}px`;
      item.el.style.opacity = (sx > 24 && sx < rect.width - 24 && sy > 58 && sy < rect.height - 58) ? '0.94' : '0';
    }
  } else {
    for (const item of labelEls) item.el.style.display = 'none';
  }
}

// =========================================================================
// EXPORT & UI SYNC
// =========================================================================
function exportOBJ() {
  if (!unitData) return;
  const exporter = new OBJExporter();
  const objText = `# Rail Green @ CCK — 4-Room HDB BTO (95 sqm · 12.90m x 8.95m)\n` + exporter.parse(unitData.root);
  const blob = new Blob([objText], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `rail_green_4rm_bto_${state.preset}.obj`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function syncCamButtons() {
  document.querySelectorAll('.cam-btn[data-cam]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.cam === activeCamName && !seatState.active);
  });
  const walkBtn = document.getElementById('walk-toggle-btn');
  walkBtn.classList.toggle('active', state.walkMode && !seatState.active);
  document.getElementById('walk-btn-label').textContent = state.walkMode ? 'Exit Walk' : 'Walk';
}

function syncUI() {
  document.getElementById('preset-badge').textContent = PRESETS[state.preset]?.name || 'Custom';
  document.getElementById('preset-note').textContent = PRESETS[state.preset]?.note || 'Custom configuration — mix and match walls, kitchen layout, Coffee/Matcha bar, lighting, and Singapore interior themes freely.';
  const themeLabel = state.isBare ? 'Bare BTO Handover' : (PALETTES[state.style]?.name || 'Japandi Color Pop');
  document.getElementById('theme-subtitle').textContent = `${themeLabel} · No OCS · 12.90m × 8.95m`;

  document.querySelectorAll('.preset-btn').forEach((btn) => btn.classList.toggle('active', btn.dataset.preset === state.preset));
  document.querySelectorAll('.seg-btn').forEach((btn) => btn.classList.toggle('active', String(state[btn.dataset.opt]) === btn.dataset.val));
  document.querySelectorAll('.style-btn').forEach((btn) => btn.classList.toggle('active', btn.dataset.style === state.style));
  document.querySelectorAll('.wallh-btn').forEach((btn) => btn.classList.toggle('active', btn.dataset.wallh === state.wallHeightMode));

  document.getElementById('chk-conceal-hs').checked = state.concealHS;
  document.getElementById('chk-fans').checked = state.showFans;
  document.getElementById('chk-lights').checked = state.interiorLights;
  document.getElementById('chk-ac2').checked = state.dualLivingAC;
  document.getElementById('chk-structural').checked = state.showStructural;

  const anyDoorsOpen = unitData ? unitData.interactions.areAnyDoorsOpen() : false;
  document.getElementById('doors-toggle').classList.toggle('active', anyDoorsOpen);
  document.getElementById('fans-toggle').classList.toggle('active', state.showFans && state.wallHeightMode === 'full');
  document.getElementById('lights-toggle').classList.toggle('active', state.interiorLights);
  document.getElementById('shadows-toggle').classList.toggle('active', state.showShadows);
  document.getElementById('labels-toggle').classList.toggle('active', state.showLabels);
  syncCamButtons();
}

// =========================================================================
// UI LISTENERS
// =========================================================================
document.querySelectorAll('.preset-btn').forEach((btn) => btn.addEventListener('click', () => {
  if (seatState.active) standUp(false);
  const p = PRESETS[btn.dataset.preset];
  state.preset = btn.dataset.preset;
  state.bed2Wall = p.bed2Wall;
  state.kitchenMode = p.kitchenMode;
  state.brewMode = p.brewMode || 'drybar';
  state.concealHS = p.concealHS;
  state.showStructural = p.showStructural;
  state.isBare = p.isBare;
  syncUI();
  rebuildUnit();
}));

document.querySelectorAll('.seg-btn').forEach((btn) => btn.addEventListener('click', () => {
  const opt = btn.dataset.opt;
  const rawVal = btn.dataset.val;
  state[opt] = rawVal === 'true' ? true : (rawVal === 'false' ? false : rawVal);
  state.isBare = false;
  if (opt === 'lightStyle') {
    state.interiorLights = true;
    if (state.wallHeightMode !== 'full') state.wallHeightMode = 'full';
  } else if (opt !== 'diningStyle' && opt !== 'diningOrient' && opt !== 'diningPlace' && opt !== 'diningExpanded') {
    state.preset = 'custom';
  }
  syncUI();
  rebuildUnit();
  if (opt === 'brewMode' && activeCamName === 'brew' && !state.walkMode && !seatState.active) setOrbitPreset('brew');
}));

document.querySelectorAll('.style-btn').forEach((btn) => btn.addEventListener('click', () => {
  state.style = btn.dataset.style;
  if (state.isBare) { state.isBare = false; state.preset = 'flex_3br'; }
  syncUI();
  rebuildUnit();
}));

document.querySelectorAll('.wallh-btn').forEach((btn) => btn.addEventListener('click', () => {
  state.wallHeightMode = btn.dataset.wallh;
  if (seatState.active && state.wallHeightMode !== 'full') standUp(true);
  if (state.walkMode && state.wallHeightMode !== 'full') exitWalkMode(activeCamName);
  syncUI();
  rebuildUnit();
}));

document.querySelectorAll('.cam-btn[data-cam]').forEach((btn) => btn.addEventListener('click', () => {
  const camName = btn.dataset.cam;
  if (seatState.active) standUp(false);
  if (state.walkMode) {
    if (camName === 'dollhouse' || camName === 'top') exitWalkMode(camName);
    else jumpWalkToRoom(camName);
  } else {
    setOrbitPreset(camName);
  }
}));

document.getElementById('walk-toggle-btn').addEventListener('click', () => {
  if (state.walkMode) exitWalkMode('dollhouse');
  else enterWalkMode(activeCamName === 'top' ? 'dollhouse' : activeCamName);
});

document.getElementById('exit-walk-btn').addEventListener('click', () => exitWalkMode('dollhouse'));
document.getElementById('stand-up-btn').addEventListener('click', () => standUp(true));

document.getElementById('doors-toggle').addEventListener('click', () => {
  if (!unitData) return;
  const openNext = !unitData.interactions.areAnyDoorsOpen();
  unitData.interactions.setAllDoorsOpen(openNext);
  showToast(openNext ? 'Opened all doors & fridge (check swing clearances)' : 'Closed all doors & fridge');
  syncUI();
});

document.getElementById('chk-conceal-hs').addEventListener('change', (e) => {
  state.concealHS = e.target.checked;
  if (state.isBare) state.isBare = false;
  syncUI();
  rebuildUnit();
});

document.getElementById('chk-fans').addEventListener('change', (e) => {
  state.showFans = e.target.checked;
  if (state.showFans) {
    if (state.isBare) state.isBare = false;
    if (state.wallHeightMode !== 'full') state.wallHeightMode = 'full';
  }
  syncUI();
  rebuildUnit();
});

document.getElementById('chk-lights').addEventListener('change', (e) => {
  state.interiorLights = e.target.checked;
  syncUI();
  rebuildUnit();
});

document.getElementById('chk-ac2').addEventListener('change', (e) => {
  state.dualLivingAC = e.target.checked;
  if (state.dualLivingAC) {
    if (state.isBare) state.isBare = false;
    if (state.wallHeightMode !== 'full' && state.brewMode === 'drybar') state.wallHeightMode = 'full';
  }
  syncUI();
  rebuildUnit();
});

document.getElementById('chk-structural').addEventListener('change', (e) => {
  state.showStructural = e.target.checked;
  syncUI();
  rebuildUnit();
});

document.getElementById('sun-slider').addEventListener('input', (e) => {
  state.sunVal = Number(e.target.value);
});

document.getElementById('fans-toggle').addEventListener('click', () => {
  if (state.wallHeightMode !== 'full') {
    state.showFans = true;
    if (state.isBare) state.isBare = false;
    state.wallHeightMode = 'full';
  } else {
    state.showFans = !state.showFans;
  }
  syncUI();
  rebuildUnit();
});

document.getElementById('lights-toggle').addEventListener('click', () => {
  state.interiorLights = !state.interiorLights;
  syncUI();
  rebuildUnit();
});

document.getElementById('shadows-toggle').addEventListener('click', () => {
  state.showShadows = !state.showShadows;
  syncUI();
});

document.getElementById('labels-toggle').addEventListener('click', () => {
  state.showLabels = !state.showLabels;
  syncUI();
});

document.getElementById('export-obj-btn').addEventListener('click', exportOBJ);

document.getElementById('theme-mode-btn').addEventListener('click', () => {
  document.documentElement.classList.toggle('dark');
});

const panel = document.getElementById('controls-panel');
document.getElementById('toggle-drawer-btn').addEventListener('click', () => panel.classList.toggle('open'));
document.getElementById('close-drawer-btn').addEventListener('click', () => panel.classList.remove('open'));

// Automated inspection & Playwright E2E test API
window.__setView = (preset, wallMode, style, kitchenMode, brewMode, opts = {}) => {
  if (seatState.active) standUp(false);
  let dirty = false;
  if (wallMode && state.wallHeightMode !== wallMode) { state.wallHeightMode = wallMode; dirty = true; }
  if (style && PALETTES[style] && state.style !== style) { state.style = style; state.isBare = false; dirty = true; }
  if (kitchenMode && state.kitchenMode !== kitchenMode) { state.kitchenMode = kitchenMode; state.isBare = false; dirty = true; }
  if (brewMode && state.brewMode !== brewMode) { state.brewMode = brewMode; state.isBare = false; dirty = true; }
  if (opts && typeof opts === 'object') {
    if (typeof opts.showFans === 'boolean' && state.showFans !== opts.showFans) { state.showFans = opts.showFans; dirty = true; }
    if (typeof opts.interiorLights === 'boolean' && state.interiorLights !== opts.interiorLights) { state.interiorLights = opts.interiorLights; dirty = true; }
    if (typeof opts.lightStyle === 'string' && state.lightStyle !== opts.lightStyle) { state.lightStyle = opts.lightStyle; dirty = true; }
    if (typeof opts.dualLivingAC === 'boolean' && state.dualLivingAC !== opts.dualLivingAC) { state.dualLivingAC = opts.dualLivingAC; state.isBare = false; dirty = true; }
    if (typeof opts.diningStyle === 'string' && state.diningStyle !== opts.diningStyle) { state.diningStyle = opts.diningStyle; state.isBare = false; dirty = true; }
    if (typeof opts.diningOrient === 'string' && state.diningOrient !== opts.diningOrient) { state.diningOrient = opts.diningOrient; state.isBare = false; dirty = true; }
    if (typeof opts.diningPlace === 'string' && state.diningPlace !== opts.diningPlace) { state.diningPlace = opts.diningPlace; state.isBare = false; dirty = true; }
    if (typeof opts.diningExpanded === 'boolean' && state.diningExpanded !== opts.diningExpanded) { state.diningExpanded = opts.diningExpanded; state.isBare = false; dirty = true; }
    if (typeof opts.sunVal === 'number') {
      state.sunVal = opts.sunVal;
      document.getElementById('sun-slider').value = String(opts.sunVal);
    }
    if (typeof opts.dark === 'boolean') document.documentElement.classList.toggle('dark', opts.dark);
  }
  if (dirty) { syncUI(); rebuildUnit(); }
  if (opts && opts.walk) {
    enterWalkMode(preset || 'dollhouse');
  } else {
    if (state.walkMode) exitWalkMode(preset || 'dollhouse');
    setOrbitPreset(preset || 'dollhouse', true);
  }
};

window.__studio = {
  getState: () => ({ ...state, seated: seatState.active, activeSeatId: seatState.item?.id || null }),
  getCameraPos: () => ({ x: camera.position.x, y: camera.position.y, z: camera.position.z }),
  getInteractiveIds: () => (unitData ? Array.from(unitData.interactions.items.keys()) : []),
  trigger: (id) => triggerInteractive(id),
  setAllDoorsOpen: (open) => {
    if (!unitData) return 0;
    const n = unitData.interactions.setAllDoorsOpen(open);
    syncUI();
    return n;
  },
  getItemState: (id) => {
    const it = unitData?.interactions.get(id);
    if (!it) return null;
    return {
      id: it.id,
      type: it.type,
      open: it.open ?? null,
      progress: it.progress ?? null,
      on: it.on ?? null,
      active: it.active ?? null,
      speedName: it.speedNames ? it.speedNames[it.speedIndex] : null,
      deskLiftY: it.topGroup ? it.topGroup.position.y : null,
      puckPos: it.puckGroup ? { x: it.puckGroup.position.x, z: it.puckGroup.position.z } : null,
    };
  },
  pickLocalRay: (fromLocal, toLocal) => {
    if (!unitData) return null;
    const orig = new THREE.Vector3(gx(fromLocal[0]), fromLocal[1], gz(fromLocal[2]));
    const dest = new THREE.Vector3(gx(toLocal[0]), toLocal[1], gz(toLocal[2]));
    const dir = dest.sub(orig).normalize();
    const rc = new THREE.Raycaster(orig, dir);
    const res = unitData.interactions.pickInteractive(rc, unitData.root);
    return res ? res.id : null;
  },
  standUp: () => standUp(true),
};

// Boot
resize();
rebuildUnit();
setOrbitPreset('dollhouse', true);
syncUI();
animate();
