import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import './style.css';
import {
  W, L, gx, gz, lx, lz,
  createInitialState, PRESETS, PALETTES, CAM_PRESETS, WALK_SPOTS,
} from './scene/constants.js';
import { buildTextureLibrary } from './textures.js';
import { buildBTOUnit } from './scene/buildUnit.js';

// =========================================================================
// RAIL GREEN · 4-ROOM HDB BTO — THREE.JS (WEBGL2) PBR & WALK STUDIO
// =========================================================================

const canvas = document.getElementById('glcanvas');
const viewportWrap = document.getElementById('viewport-wrap');
const labelsLayer = document.getElementById('labels-layer');
const compassSvg = document.getElementById('compass-svg');
const walkHud = document.getElementById('walk-hud');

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

// PMREM HDRI Room Environment for genuine PBR reflections (glass, brass, titanium, quartz, oak!)
const pmrem = new THREE.PMREMGenerator(renderer);
const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
scene.environment = envRT.texture;
scene.environmentIntensity = 0.62;
pmrem.dispose();

const camera = new THREE.PerspectiveCamera(42, 1, 0.12, 120);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 1.6;
controls.maxDistance = 26;
controls.maxPolarAngle = Math.PI * 0.495;
controls.target.set(0.1, 0.35, 0.2);

// --- LIGHTING RIG (Dynamic ENE Sun + Hemisphere Bounce + 4 Warm Interior Point Lights) ---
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
  { pos: [gx(3.76), 1.98, gz(7.95)], dist: 7.5 },  // Dining & Brew Bar
  { pos: [gx(6.85), 2.25, gz(11.05)], dist: 8.5 }, // Living Room
  { pos: [gx(7.25), 2.10, gz(7.75)], dist: 6.5 },  // WFH Study
  { pos: [gx(7.15), 2.10, gz(1.50)], dist: 7.2 },  // Main Bedroom
].map(({ pos, dist }) => {
  const pt = new THREE.PointLight(0xffe0ad, 1.4, dist, 1.5);
  pt.position.set(pos[0], pos[1], pos[2]);
  scene.add(pt);
  return pt;
});

// Subtle floor teleport ring marker for Walk Mode
const ringGeo = new THREE.RingGeometry(0.14, 0.21, 28);
ringGeo.rotateX(-Math.PI / 2);
const ringMat = new THREE.MeshBasicMaterial({ color: 0x2f6b56, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
const teleportRing = new THREE.Mesh(ringGeo, ringMat);
teleportRing.visible = false;
scene.add(teleportRing);

// --- STATE & SCENE BUILD ---
const state = createInitialState();
const textures = buildTextureLibrary(renderer);
let unitData = null;
let labelEls = [];
let activeCamName = 'dollhouse';

// Smooth camera tween target for Orbit presets
let camTween = null;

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
  if (instant) {
    camera.position.copy(targetPos);
    controls.target.copy(targetLook);
    controls.update();
    camTween = null;
  } else {
    camTween = {
      startPos: camera.position.clone(),
      endPos: targetPos,
      startLook: controls.target.clone(),
      endLook: targetLook,
      t: 0,
    };
  }
  syncCamButtons();
}

// =========================================================================
// FIRST-PERSON EYE-LEVEL WALK MODE (WASD, Drag-to-Look, Click Floor to Move)
// =========================================================================
const EYE_H = 1.58;
const walk = {
  pos: new THREE.Vector3(gx(3.70), EYE_H, gz(10.15)),
  yaw: -2.18,
  pitch: -0.04,
  keys: new Set(),
  dragging: false,
  dragMoved: false,
  lastX: 0,
  lastY: 0,
  glideTarget: null,
};

const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();

function isWalkablePoint(localX, localZ) {
  if (localX < 0.26 || localX > W - 0.26 || localZ < 0.26 || localZ > L - 0.26) return false;
  // Exclude exterior void zones (NW outside Master Bath/AC ledge, SW outside Kitchen/Foyer, inside Bomb Shelter)
  if (localX < 4.48 && localZ < 1.98) return false;
  if (localX < 2.50 && localZ < 5.05) return false;
  if (localX < 1.62 && localZ > 9.48) return false;
  if (localX > 1.50 && localX < 4.45 && localZ > 11.08) return false; // Bomb Shelter interior
  return true;
}

function applyWalkCamera() {
  camera.position.copy(walk.pos);
  const euler = new THREE.Euler(walk.pitch, walk.yaw, 0, 'YXZ');
  camera.quaternion.setFromEuler(euler);
}

function jumpWalkToRoom(roomName) {
  const spot = WALK_SPOTS[roomName] || WALK_SPOTS.dollhouse;
  walk.pos.set(gx(spot.lx), EYE_H, gz(spot.lz));
  walk.yaw = spot.yaw;
  walk.pitch = spot.pitch;
  walk.glideTarget = null;
  activeCamName = roomName;
  applyWalkCamera();
  syncCamButtons();
}

function enterWalkMode(roomName = 'dollhouse') {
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

canvas.addEventListener('pointerdown', (e) => {
  if (!state.walkMode) {
    camTween = null; // User took manual orbit control
    return;
  }
  walk.dragging = true;
  walk.dragMoved = false;
  walk.lastX = e.clientX;
  walk.lastY = e.clientY;
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (!state.walkMode) return;
  if (walk.dragging) {
    const dx = e.clientX - walk.lastX;
    const dy = e.clientY - walk.lastY;
    if (Math.hypot(dx, dy) > 3) walk.dragMoved = true;
    walk.lastX = e.clientX;
    walk.lastY = e.clientY;
    walk.yaw -= dx * 0.0045;
    walk.pitch = Math.max(-0.95, Math.min(0.95, walk.pitch - dy * 0.0040));
    applyWalkCamera();
  } else if (unitData) {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(unitData.floorMeshes, false);
    if (hits.length > 0 && isWalkablePoint(lx(hits[0].point.x), lz(hits[0].point.z))) {
      teleportRing.position.set(hits[0].point.x, 0.025, hits[0].point.z);
      teleportRing.visible = true;
    } else {
      teleportRing.visible = false;
    }
  }
});

canvas.addEventListener('pointerup', (e) => {
  if (!state.walkMode) return;
  const wasClick = walk.dragging && !walk.dragMoved;
  walk.dragging = false;
  if (wasClick && unitData) {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(unitData.floorMeshes, false);
    if (hits.length > 0) {
      const pt = hits[0].point;
      if (isWalkablePoint(lx(pt.x), lz(pt.z))) {
        walk.glideTarget = new THREE.Vector3(pt.x, EYE_H, pt.z);
      }
    }
  }
});

window.addEventListener('keydown', (e) => {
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
// REBUILD SCENE & PROJECTED ROOM LABELS
// =========================================================================
function rebuildUnit() {
  if (unitData) {
    scene.remove(unitData.root);
    unitData.builder.dispose();
  }
  unitData = buildBTOUnit(textures, state);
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

  updateBudgetEstimator();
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

  // Keep studio ground backdrop seamlessly harmonized with theme & evening mood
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

  // 1. Gently spin DC solid-oak ceiling fans in real time!
  if (unitData && state.showFans && state.spinFans && state.wallHeightMode === 'full') {
    for (const rotor of unitData.fanRotors) {
      rotor.rotation.y += dt * 1.35;
    }
  }

  // 2. Camera updates (Walk Mode vs Smooth Orbit)
  if (state.walkMode) {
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
      applyWalkCamera();
    } else if (walk.glideTarget) {
      const dist = walk.pos.distanceTo(walk.glideTarget);
      if (dist < 0.04) {
        walk.pos.copy(walk.glideTarget);
        walk.glideTarget = null;
      } else {
        walk.pos.lerp(walk.glideTarget, Math.min(1, dt * 7.5));
      }
      applyWalkCamera();
    }
    compassSvg.style.transform = `rotate(${(walk.yaw * 180 / Math.PI).toFixed(1)}deg)`;
  } else {
    if (camTween) {
      camTween.t = Math.min(1, camTween.t + dt * 2.8);
      const ease = 1 - Math.pow(1 - camTween.t, 3);
      camera.position.lerpVectors(camTween.startPos, camTween.endPos, ease);
      controls.target.lerpVectors(camTween.startLook, camTween.endLook, ease);
      if (camTween.t >= 1) camTween = null;
    }
    controls.update();
    const az = controls.getAzimuthalAngle();
    compassSvg.style.transform = `rotate(${(az * 180 / Math.PI).toFixed(1)}deg)`;
  }

  updateSunEnvironment();
  renderer.render(scene, camera);

  // 3. Project Room Labels cleanly
  if (state.showLabels && !state.walkMode) {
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
// BUDGET ESTIMATOR, .OBJ EXPORTER & UI SYNC
// =========================================================================
function updateBudgetEstimator() {
  const elTotal = document.getElementById('budget-total');
  const elList = document.getElementById('budget-breakdown');
  if (state.isBare) {
    elTotal.textContent = '$0 (Handover)';
    elList.innerHTML = '<div class="budget-row"><span>No-OCS Bare Handover</span><span class="mono">$0</span></div>';
    return;
  }
  const items = [];
  const floorMap = {
    japandi:    ['No-OCS Honey-Oak Vinyl + Screed', 5.5, 7.2],
    muji:       ['No-OCS Pale Birch Vinyl + Screed', 5.2, 6.8],
    luxury:     ['No-OCS Large-Format Marble Tiles + Screed', 10.5, 14.0],
    wabisabi:   ['No-OCS Seamless Microcement + Screed', 11.0, 15.0],
    mcm:        ['No-OCS Teak Engineered Timber + Screed', 7.8, 10.5],
    industrial: ['No-OCS Matte Concrete Tiles + Screed', 8.8, 11.8],
  };
  items.push(floorMap[state.style] || floorMap.japandi);
  items.push(['No-OCS Full-Height Bed Doors (3) + Bath & Sanitary', 5.0, 6.8]);
  items.push(state.dualLivingAC
    ? ['System-5 Dual-Living Aircon (5 FCUs + Piping)', 6.0, 7.8]
    : ['System-4 Inverter Aircon (4 FCUs + Trunking)', 4.2, 5.4]);
  if (state.showFans) items.push(['DC Timber Ceiling Fans w/ LED (4×)', 1.4, 2.2]);

  const lightBudget = {
    fan_minimal: ['Electrical, Plumbing & Flush LEDs (No False Ceil)', 6.6, 8.8],
    track:       ['Electrical, Plumbing & Surface Track (No False Ceil)', 7.2, 9.6],
    cove:        ['Electrical, Plumbing & Indirect Wall Cove Pelmets', 8.6, 11.4],
    recessed:    ['Electrical, Plumbing, False Ceiling & Recessed LEDs', 9.2, 12.2],
  }[state.lightStyle] || ['Electrical, Plumbing & Flush LEDs (No False Ceil)', 6.6, 8.8];
  items.push(state.style === 'wabisabi' ? ['Electrical, Plumbing & Limewash Plaster', lightBudget[1] + 0.8, lightBudget[2] + 1.2] : lightBudget);

  let hackMin = 0, hackMax = 0;
  if (state.bed3Wall !== 'solid') { hackMin += 1.5; hackMax += 2.3; }
  if (state.bed2Wall === 'walkin') { hackMin += 1.4; hackMax += 2.2; }
  if (hackMin > 0) items.push(['HDB Permit, Hacking & Make-Good', hackMin, hackMax]);
  if (state.bed3Wall === 'half') items.push(['Half-Wall Plastering & Timber Ledge Cap', 0.9, 1.5]);
  if (state.kitchenMode === 'glass') items.push(['Kitchen Glass Sliding Door', 2.4, 3.4]);

  const kitBudget = {
    island: ['Kitchen L-Shape + Peninsula + Dish Rack', 8.6, 11.4],
    galley: ['Parallel Galley Kitchen + Spine + Dish Rack', 8.2, 10.8],
    open:   ['Open L-Shape Kitchen + Dish Rack', 6.4, 8.6],
    glass:  ['Wet L-Shape Kitchen + Dish Rack', 6.4, 8.6],
  }[state.kitchenMode] || ['Kitchen Cabinets & Quartz Countertop', 6.8, 9.0];
  items.push(kitBudget);

  const brewBudget = {
    drybar:       ['Coffee/Matcha Dry Bar + Bath-2 Tap + Vac Bay', 2.4, 3.4],
    peninsula:    ['Foyer Shoe Bench Robo-Vac Bay + Sink Filter Tap', 0.8, 1.3],
    living_niche: ['Living Sideboard Brew Nook + Floating Bean Ledges', 1.9, 2.8],
  }[state.brewMode];
  if (brewBudget) items.push(brewBudget);

  items.push([
    state.bed2Wall === 'walkin' ? 'Walk-In Wardrobe + Dual WFH Desk' : 'Master Wardrobe + Dual WFH Study Desk',
    state.bed2Wall === 'walkin' ? 8.5 : 5.6,
    state.bed2Wall === 'walkin' ? 11.4 : 7.4,
  ]);
  if (state.concealHS) items.push(['Bomb Shelter Fluted Wrap + Shoe Bench', 3.2, 4.5]);
  items.push(['TV Console, Yard Window & Stacked W/D Tray', 2.6, 3.8]);

  const minSum = Math.round(items.reduce((s, x) => s + x[1], 0));
  const maxSum = Math.round(items.reduce((s, x) => s + x[2], 0));
  elTotal.textContent = `$${minSum}k – $${maxSum}k`;
  elList.innerHTML = items.map(([label, a, b]) =>
    `<div class="budget-row"><span>${label}</span><span class="mono">$${a.toFixed(1)}k–$${b.toFixed(1)}k</span></div>`,
  ).join('');
}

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
    btn.classList.toggle('active', btn.dataset.cam === activeCamName);
  });
  const walkBtn = document.getElementById('walk-toggle-btn');
  walkBtn.classList.toggle('active', state.walkMode);
  document.getElementById('walk-btn-label').textContent = state.walkMode ? 'Exit Walk' : 'Walk';
}

function syncUI() {
  document.getElementById('preset-badge').textContent = PRESETS[state.preset]?.name || 'Custom';
  document.getElementById('preset-note').textContent = PRESETS[state.preset]?.note || 'Custom configuration — mix and match walls, kitchen layout, Coffee/Matcha bar, lighting, and Singapore interior themes freely.';
  const themeLabel = state.isBare ? 'Bare BTO Handover' : (PALETTES[state.style]?.name || 'Japandi Color Pop');
  document.getElementById('theme-subtitle').textContent = `${themeLabel} · No OCS · 12.90m × 8.95m`;

  document.querySelectorAll('.preset-btn').forEach((btn) => btn.classList.toggle('active', btn.dataset.preset === state.preset));
  document.querySelectorAll('.seg-btn').forEach((btn) => btn.classList.toggle('active', state[btn.dataset.opt] === btn.dataset.val));
  document.querySelectorAll('.style-btn').forEach((btn) => btn.classList.toggle('active', btn.dataset.style === state.style));
  document.querySelectorAll('.wallh-btn').forEach((btn) => btn.classList.toggle('active', btn.dataset.wallh === state.wallHeightMode));

  document.getElementById('chk-conceal-hs').checked = state.concealHS;
  document.getElementById('chk-fans').checked = state.showFans;
  document.getElementById('chk-lights').checked = state.interiorLights;
  document.getElementById('chk-ac2').checked = state.dualLivingAC;
  document.getElementById('chk-structural').checked = state.showStructural;

  document.getElementById('fans-toggle').classList.toggle('active', state.showFans && state.wallHeightMode === 'full');
  document.getElementById('lights-toggle').classList.toggle('active', state.interiorLights);
  document.getElementById('shadows-toggle').classList.toggle('active', state.showShadows);
  document.getElementById('labels-toggle').classList.toggle('active', state.showLabels);
  syncCamButtons();
}

// =========================================================================
// EVENT LISTENERS
// =========================================================================
document.querySelectorAll('.preset-btn').forEach((btn) => btn.addEventListener('click', () => {
  const p = PRESETS[btn.dataset.preset];
  state.preset = btn.dataset.preset;
  state.bed3Wall = p.bed3Wall;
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
  state[btn.dataset.opt] = btn.dataset.val;
  state.isBare = false;
  if (btn.dataset.opt === 'lightStyle') {
    state.interiorLights = true;
    if (state.wallHeightMode !== 'full') state.wallHeightMode = 'full';
  } else {
    state.preset = 'custom';
  }
  syncUI();
  rebuildUnit();
  if (btn.dataset.opt === 'brewMode' && activeCamName === 'brew' && !state.walkMode) setOrbitPreset('brew');
}));

document.querySelectorAll('.style-btn').forEach((btn) => btn.addEventListener('click', () => {
  state.style = btn.dataset.style;
  if (state.isBare) { state.isBare = false; state.preset = 'flex_3br'; }
  syncUI();
  rebuildUnit();
}));

document.querySelectorAll('.wallh-btn').forEach((btn) => btn.addEventListener('click', () => {
  state.wallHeightMode = btn.dataset.wallh;
  if (state.walkMode && state.wallHeightMode !== 'full') exitWalkMode(activeCamName);
  syncUI();
  rebuildUnit();
}));

document.querySelectorAll('.cam-btn[data-cam]').forEach((btn) => btn.addEventListener('click', () => {
  const camName = btn.dataset.cam;
  if (state.walkMode) {
    if (camName === 'dollhouse' || camName === 'top') {
      exitWalkMode(camName);
    } else {
      jumpWalkToRoom(camName);
    }
  } else {
    setOrbitPreset(camName);
  }
}));

document.getElementById('walk-toggle-btn').addEventListener('click', () => {
  if (state.walkMode) exitWalkMode('dollhouse');
  else enterWalkMode(activeCamName === 'top' ? 'dollhouse' : activeCamName);
});

document.getElementById('exit-walk-btn').addEventListener('click', () => exitWalkMode('dollhouse'));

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

// Automated inspection hook for visual verification
window.__setView = (preset, wallMode, style, kitchenMode, brewMode, opts = {}) => {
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

// Boot
resize();
rebuildUnit();
setOrbitPreset('dollhouse', true);
syncUI();
animate();
