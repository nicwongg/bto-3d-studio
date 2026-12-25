import * as THREE from 'three';
import { gx, gz } from './constants.js';
import { InteractionRegistry } from './interactions.js';

// =========================================================================
// THREE.JS (WEBGL2) ARCHITECTURAL PBR STUDIO BUILDER
// Smooth Extrude bevels, Lathe profiles, Tube curves, Physical glass, UV tiling
// =========================================================================

export class StudioBuilder {
  constructor(textures, state, palette) {
    this.textures = textures;
    this.state = state;
    this.pal = palette;
    this.root = new THREE.Group();
    this.root.name = 'bto_unit_root';
    this.interactions = new InteractionRegistry();
    this.floorMeshes = [];
    this.fanRotors = [];
    this.geometries = [];
    this.materials = [];
    this.clonedTextures = [];
    this.matCache = new Map();
    this.wallSegments = [];
    // Metadata recorded during build for automated architectural & ergonomics unit tests!
    this.meta = {
      ceilingFans: [],
      ceilingLights: [],
      acUnits: [],
      doors: [],
      seats: [],
      fridgeBounds: null,
      showerScreens: [],
      toilets: [],
    };
  }

  getWallMaxH(customMax) {
    if (customMax != null) return customMax;
    const m = this.state.wallHeightMode;
    return m === 'full' ? 2.60 : m === 'low' ? 0.45 : 1.62;
  }

  _cloneScaledTex(texEntry, rx, ry) {
    if (!texEntry) return { map: null, bumpMap: null, bumpScale: 0 };
    const map = texEntry.map ? texEntry.map.clone() : null;
    if (map) {
      map.repeat.set(rx, ry);
      map.needsUpdate = true;
      this.clonedTextures.push(map);
    }
    const bumpMap = texEntry.bumpMap ? texEntry.bumpMap.clone() : null;
    if (bumpMap) {
      bumpMap.repeat.set(rx, ry);
      bumpMap.needsUpdate = true;
      this.clonedTextures.push(bumpMap);
    }
    return { map, bumpMap, bumpScale: texEntry.bumpScale || 0 };
  }

  getMaterial(opts = {}) {
    const {
      col = 0xffffff,
      tex = null,
      rough = 0.55,
      metal = 0.0,
      emis = 0.0,
      emisCol = null,
      opacity = 1.0,
      repeatX = 1,
      repeatY = 1,
      clearcoat = 0.0,
      doubleSide = false,
      envMapIntensity = 0.95,
      unique = false,
    } = opts;

    const rx = Math.round(repeatX * 20) / 20;
    const ry = Math.round(repeatY * 20) / 20;
    const key = `${col}|${tex || ''}|${rough.toFixed(2)}|${metal.toFixed(2)}|${emis.toFixed(2)}|${emisCol ?? ''}|${opacity.toFixed(2)}|${rx}|${ry}|${clearcoat}|${doubleSide ? 1 : 0}`;
    if (!unique && this.matCache.has(key)) return this.matCache.get(key);

    const texEntry = tex && this.textures[tex] ? this._cloneScaledTex(this.textures[tex], rx, ry) : null;
    const matOpts = {
      color: new THREE.Color(col),
      roughness: rough,
      metalness: metal,
      envMapIntensity,
      side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
    };

    if (texEntry?.map) matOpts.map = texEntry.map;
    if (texEntry?.bumpMap) {
      matOpts.bumpMap = texEntry.bumpMap;
      matOpts.bumpScale = texEntry.bumpScale;
    }
    if (emis > 0.01) {
      matOpts.emissive = new THREE.Color(emisCol ?? col);
      matOpts.emissiveIntensity = emis;
    }
    if (opacity < 0.99) {
      matOpts.transparent = true;
      matOpts.opacity = opacity;
      matOpts.depthWrite = false;
    }

    const mat = clearcoat > 0.01
      ? new THREE.MeshPhysicalMaterial({ ...matOpts, clearcoat, clearcoatRoughness: 0.08 })
      : new THREE.MeshStandardMaterial(matOpts);

    this.materials.push(mat);
    if (!unique) this.matCache.set(key, mat);
    return mat;
  }

  getGlassMaterial(opacity = 0.24, tint = 0xdcebf2) {
    const key = `GLASS|${opacity.toFixed(2)}|${tint}`;
    if (this.matCache.has(key)) return this.matCache.get(key);
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(tint),
      roughness: 0.05,
      metalness: 0.06,
      transparent: true,
      opacity,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 0.95,
      envMapIntensity: 1.85,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.materials.push(mat);
    this.matCache.set(key, mat);
    return mat;
  }

  addMesh(geo, mat, { castShadow = true, receiveShadow = true, parent = this.root, name = '' } = {}) {
    this.geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    if (name) mesh.name = name;
    parent.add(mesh);
    return mesh;
  }

  // Raw global-coord box
  rawBox(x0, y0, z0, x1, y1, z1, opts = {}) {
    const w = Math.abs(x1 - x0);
    const h = Math.abs(y1 - y0);
    const d = Math.abs(z1 - z0);
    if (w < 1e-4 || h < 1e-4 || d < 1e-4) return null;
    const geo = new THREE.BoxGeometry(w, h, d);
    const uvScale = opts.uvScale ?? 1.0;
    const mat = this.getMaterial({
      ...opts,
      repeatX: opts.fitUV ? 1 : Math.max(0.25, Math.max(w, d) * uvScale),
      repeatY: opts.fitUV ? 1 : Math.max(0.25, h * uvScale),
    });
    const mesh = this.addMesh(geo, mat, {
      castShadow: opts.castShadow ?? true,
      receiveShadow: opts.receiveShadow ?? true,
      parent: opts.parent ?? this.root,
      name: opts.name || opts.group || '',
    });
    mesh.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
    return mesh;
  }

  // Local floor-plan box (x0..x1, y0..y1, z0..z1) with optional distinct top material
  furn(x0, y0, z0, x1, y1, z1, opts = {}) {
    const w = Math.abs(x1 - x0);
    const h = Math.abs(y1 - y0);
    const d = Math.abs(z1 - z0);
    if (w < 1e-4 || h < 1e-4 || d < 1e-4) return null;

    const uvScale = opts.uvScale ?? 1.0;
    const hasCustomTop = opts.topCol !== undefined || opts.topTex !== undefined;

    if (!hasCustomTop) {
      return this.rawBox(gx(x0), y0, gz(z0), gx(x1), y1, gz(z1), opts);
    }

    const sideX = this.getMaterial({
      ...opts,
      repeatX: opts.fitUV ? 1 : Math.max(0.25, d * uvScale),
      repeatY: opts.fitUV ? 1 : Math.max(0.25, h * uvScale),
    });
    const sideZ = this.getMaterial({
      ...opts,
      repeatX: opts.fitUV ? 1 : Math.max(0.25, w * uvScale),
      repeatY: opts.fitUV ? 1 : Math.max(0.25, h * uvScale),
    });
    const topMat = this.getMaterial({
      ...opts,
      col: opts.topCol ?? opts.col ?? 0xffffff,
      tex: opts.topTex === null ? null : (opts.topTex ?? opts.tex),
      repeatX: opts.fitUV ? 1 : Math.max(0.25, w * uvScale),
      repeatY: opts.fitUV ? 1 : Math.max(0.25, d * uvScale),
    });

    const geo = new THREE.BoxGeometry(w, h, d);
    // BoxGeometry material order: +X, -X, +Y (top), -Y (bottom), +Z, -Z
    const mesh = this.addMesh(geo, [sideX, sideX, topMat, sideZ, sideZ, sideZ], {
      castShadow: opts.castShadow ?? true,
      receiveShadow: opts.receiveShadow ?? true,
      parent: opts.parent ?? this.root,
      name: opts.group || '',
    });
    mesh.position.set(gx((x0 + x1) * 0.5), (y0 + y1) * 0.5, gz((z0 + z1) * 0.5));
    return mesh;
  }

  // Smoothly rounded & beveled extruded box (for sculpted sofas, oval tables, cushions, countertops, AC units!)
  pillBox(x0, y0, z0, x1, y1, z1, opts = {}) {
    const w = Math.abs(x1 - x0);
    const h = Math.abs(y1 - y0);
    const d = Math.abs(z1 - z0);
    if (w < 1e-4 || h < 1e-4 || d < 1e-4) return null;

    const r = Math.min(opts.r ?? 0.05, w * 0.46, d * 0.46);
    const bev = Math.min(opts.bevTop ?? 0.012, h * 0.32, r * 0.65);
    const hw = w * 0.5 - bev;
    const hd = d * 0.5 - bev;
    const rr = Math.max(0.002, Math.min(r - bev * 0.5, hw * 0.95, hd * 0.95));

    const shape = new THREE.Shape();
    shape.moveTo(-hw + rr, -hd);
    shape.lineTo(hw - rr, -hd);
    shape.quadraticCurveTo(hw, -hd, hw, -hd + rr);
    shape.lineTo(hw, hd - rr);
    shape.quadraticCurveTo(hw, hd, hw - rr, hd);
    shape.lineTo(-hw + rr, hd);
    shape.quadraticCurveTo(-hw, hd, -hw, hd - rr);
    shape.lineTo(-hw, -hd + rr);
    shape.quadraticCurveTo(-hw, -hd, -hw + rr, -hd);

    const extrudeDepth = Math.max(0.002, h - bev * 2);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: extrudeDepth,
      bevelEnabled: bev > 0.001,
      bevelThickness: bev,
      bevelSize: bev,
      bevelSegments: 3,
      curveSegments: 10,
    });
    // Rotate so extrusion lies vertically along +Y, centered cleanly
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, bev, 0);

    // Normalize UVs cleanly to world-meter scale
    const uv = geo.attributes.uv;
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const uvScale = opts.uvScale ?? 0.85;
    for (let i = 0; i < pos.count; i++) {
      const ny = Math.abs(norm.getY(i));
      const nx = Math.abs(norm.getX(i));
      if (ny > 0.55) {
        uv.setXY(i, (pos.getX(i) + w * 0.5) * uvScale, (pos.getZ(i) + d * 0.5) * uvScale);
      } else if (nx > 0.55) {
        uv.setXY(i, (pos.getZ(i) + d * 0.5) * uvScale, pos.getY(i) * uvScale);
      } else {
        uv.setXY(i, (pos.getX(i) + w * 0.5) * uvScale, pos.getY(i) * uvScale);
      }
    }
    uv.needsUpdate = true;

    const mat = this.getMaterial({
      ...opts,
      repeatX: 1,
      repeatY: 1,
    });
    const mesh = this.addMesh(geo, mat, {
      castShadow: opts.castShadow ?? true,
      receiveShadow: opts.receiveShadow ?? true,
      parent: opts.parent ?? this.root,
      name: opts.group || '',
    });
    mesh.position.set(gx((x0 + x1) * 0.5), y0, gz((z0 + z1) * 0.5));
    return mesh;
  }

  cylinder(lcx, y0, lcz, y1, rBot, rTop = rBot, segs = 18, opts = {}) {
    const h = Math.abs(y1 - y0);
    if (h < 1e-4) return null;
    const geo = new THREE.CylinderGeometry(rTop, rBot, h, segs);
    const mat = this.getMaterial(opts);
    const mesh = this.addMesh(geo, mat, {
      castShadow: opts.castShadow ?? true,
      receiveShadow: opts.receiveShadow ?? true,
      parent: opts.parent ?? this.root,
    });
    mesh.position.set(gx(lcx), (y0 + y1) * 0.5, gz(lcz));
    return mesh;
  }

  sphere(lcx, y, lcz, rx, ry = rx, rz = rx, opts = {}) {
    const geo = new THREE.SphereGeometry(1, opts.segs ?? 16, opts.segs ?? 12);
    geo.scale(rx, ry, rz);
    const mat = this.getMaterial(opts);
    const mesh = this.addMesh(geo, mat, {
      castShadow: opts.castShadow ?? true,
      receiveShadow: opts.receiveShadow ?? true,
      parent: opts.parent ?? this.root,
    });
    mesh.position.set(gx(lcx), y, gz(lcz));
    return mesh;
  }

  lathe(lcx, lcz, profile, segs = 22, opts = {}) {
    const pts = profile.map(([r, y]) => new THREE.Vector2(Math.max(0.001, r), y));
    const geo = new THREE.LatheGeometry(pts, segs);
    const mat = this.getMaterial({ ...opts, doubleSide: true });
    const mesh = this.addMesh(geo, mat, {
      castShadow: opts.castShadow ?? true,
      receiveShadow: opts.receiveShadow ?? true,
      parent: opts.parent ?? this.root,
    });
    mesh.position.set(gx(lcx), 0, gz(lcz));
    return mesh;
  }

  tube(localPoints, radius = 0.014, segs = 24, radialSegs = 10, opts = {}) {
    const pts = localPoints.map(([x, y, z]) => new THREE.Vector3(gx(x), y, gz(z)));
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, segs, radius, radialSegs, false);
    const mat = this.getMaterial(opts);
    return this.addMesh(geo, mat, {
      castShadow: opts.castShadow ?? true,
      receiveShadow: opts.receiveShadow ?? true,
      parent: opts.parent ?? this.root,
    });
  }

  // Disc facing +Z / -Z (e.g., bathroom mirror on North/South wall)
  discZ(lcx, y, lcz, r, face = 'N', opts = {}) {
    const geo = new THREE.CircleGeometry(r, 28);
    if (face === 'N') geo.rotateY(Math.PI);
    const mat = this.getMaterial({ ...opts, doubleSide: true });
    const mesh = this.addMesh(geo, mat, { castShadow: false, receiveShadow: false, parent: opts.parent ?? this.root });
    mesh.position.set(gx(lcx), y, gz(lcz));
    return mesh;
  }

  // Disc facing +X / -X (e.g., mirror on West wall, outdoor AC fan grille)
  discX(lcx, y, lcz, r, face = 'E', opts = {}) {
    const geo = new THREE.CircleGeometry(r, 28);
    geo.rotateY(face === 'E' ? Math.PI / 2 : -Math.PI / 2);
    const mat = this.getMaterial({ ...opts, doubleSide: true });
    const mesh = this.addMesh(geo, mat, { castShadow: false, receiveShadow: false, parent: opts.parent ?? this.root });
    mesh.position.set(gx(lcx), y, gz(lcz));
    return mesh;
  }

  // Soft floor ambient occlusion grounding pad under furniture
  contactAO(x0, z0, x1, z1, pad = 0.12) {
    const w = Math.abs(x1 - x0) + pad * 2;
    const d = Math.abs(z1 - z0) + pad * 2;
    const geo = new THREE.PlaneGeometry(w, d);
    geo.rotateX(-Math.PI / 2);
    const mat = this.getMaterial({ col: 0x1a1510, rough: 1.0, opacity: 0.11, envMapIntensity: 0 });
    const mesh = this.addMesh(geo, mat, { castShadow: false, receiveShadow: false });
    mesh.position.set(gx((x0 + x1) * 0.5), 0.004, gz((z0 + z1) * 0.5));
    mesh.userData.ignoreRaycast = true;
    return mesh;
  }

  // Floor slab (also registered for Walk Mode click-to-teleport raycasting!)
  floor(x0, z0, x1, z1, opts = {}) {
    const w = Math.abs(x1 - x0);
    const d = Math.abs(z1 - z0);
    const y = opts.y ?? 0;
    const th = opts.th ?? 0.08;
    const uvScale = opts.uvScale ?? 0.45;
    const geo = new THREE.BoxGeometry(w, th, d);
    const mat = this.getMaterial({
      col: opts.col ?? 0xffffff,
      tex: opts.tex ?? 'wood_honey',
      rough: opts.rough ?? 0.46,
      metal: opts.metal ?? 0.0,
      repeatX: Math.max(0.5, w * uvScale),
      repeatY: Math.max(0.5, d * uvScale),
    });
    const mesh = this.addMesh(geo, mat, { castShadow: false, receiveShadow: true, name: 'floor' });
    mesh.position.set(gx((x0 + x1) * 0.5), y - th * 0.5, gz((z0 + z1) * 0.5));
    if (opts.walkable !== false) this.floorMeshes.push(mesh);
    return mesh;
  }

  // Architectural wall with mitered extension, structural highlight, and cutaway capping
  wall(x0, z0, x1, z1, opts = {}) {
    const maxH = this.getWallMaxH(opts.maxH);
    const y0 = opts.y0 ?? 0;
    const y1 = Math.min(opts.y1 ?? 2.60, maxH);
    if (y1 <= y0 + 0.004) return null;

    const thick = opts.thick ?? (opts.structural ? 0.16 : 0.11);
    const ext = opts.extend ?? thick * 0.5;
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    if (len < 1e-4) return null;

    const isHoriz = Math.abs(dx) >= Math.abs(dz);
    const wx0 = isHoriz ? Math.min(x0, x1) - ext : x0 - thick * 0.5;
    const wx1 = isHoriz ? Math.max(x0, x1) + ext : x0 + thick * 0.5;
    const wz0 = isHoriz ? z0 - thick * 0.5 : Math.min(z0, z1) - ext;
    const wz1 = isHoriz ? z0 + thick * 0.5 : Math.max(z0, z1) + ext;

    const highlight = Boolean(opts.structural && this.state.showStructural);
    const wallCol = highlight ? 0xc94238 : (opts.col ?? this.pal.wall);
    const topCol = highlight ? 0x992e27 : (this.state.wallHeightMode === 'full' ? this.pal.wall : this.pal.wallTrim);

    if (y0 < 1.2 && y1 > 0.8) {
      this.wallSegments.push({ x0: wx0, z0: wz0, x1: wx1, z1: wz1 });
    }

    return this.furn(wx0, y0, wz0, wx1, y1, wz1, {
      col: wallCol,
      topCol,
      tex: highlight ? null : 'plaster',
      topTex: null,
      rough: 0.86,
      uvScale: 0.5,
      group: opts.structural ? 'structural_walls' : 'partition_walls',
    });
  }

  // Tall low-parapet HDB Window Wall with physically reflective glass & slim mullions
  windowWall(x0, z0, x1, z1, sillH, headH, frameCol, panes = 3) {
    const maxH = this.getWallMaxH();
    if (sillH > 0.02) {
      this.wall(x0, z0, x1, z1, { structural: true, y0: 0, y1: sillH, thick: 0.16 });
    }
    if (maxH > headH) {
      this.wall(x0, z0, x1, z1, { structural: true, y0: headH, y1: 2.60, thick: 0.16 });
    }

    const wy0 = Math.min(sillH, maxH);
    const wy1 = Math.min(headH, maxH);
    if (wy1 <= wy0 + 0.04) return;

    const dx = x1 - x0;
    const dz = z1 - z0;
    const isHoriz = Math.abs(dx) >= Math.abs(dz);
    const frameOpts = { col: frameCol ?? 0x26272a, rough: 0.34, metal: 0.65 };

    // Perimeter window casing
    const ft = 0.042;
    const fd = 0.068;
    if (isHoriz) {
      const lx0 = Math.min(x0, x1), lx1 = Math.max(x0, x1);
      this.furn(lx0, wy0, z0 - fd / 2, lx1, wy0 + ft, z0 + fd / 2, frameOpts);
      if (wy1 >= headH - 0.02) this.furn(lx0, wy1 - ft, z0 - fd / 2, lx1, wy1, z0 + fd / 2, frameOpts);
      for (let i = 0; i <= panes; i++) {
        const mx = lx0 + (lx1 - lx0) * (i / panes);
        this.furn(mx - ft * 0.45, wy0, z0 - fd / 2, mx + ft * 0.45, wy1, z0 + fd / 2, frameOpts);
      }
      // Transom bar for tall windows
      if (wy1 > 1.72) this.furn(lx0, 1.70, z0 - fd * 0.35, lx1, 1.735, z0 + fd * 0.35, frameOpts);
      // Reflective glass sheet
      const geo = new THREE.PlaneGeometry(lx1 - lx0 - 0.04, wy1 - wy0 - 0.04);
      const mesh = this.addMesh(geo, this.getGlassMaterial(0.22, 0xd8ebf5), { castShadow: false, receiveShadow: false });
      mesh.position.set(gx((lx0 + lx1) * 0.5), (wy0 + wy1) * 0.5, gz(z0));
    } else {
      const lz0 = Math.min(z0, z1), lz1 = Math.max(z0, z1);
      this.furn(x0 - fd / 2, wy0, lz0, x0 + fd / 2, wy0 + ft, lz1, frameOpts);
      if (wy1 >= headH - 0.02) this.furn(x0 - fd / 2, wy1 - ft, lz0, x0 + fd / 2, wy1, lz1, frameOpts);
      for (let i = 0; i <= panes; i++) {
        const mz = lz0 + (lz1 - lz0) * (i / panes);
        this.furn(x0 - fd / 2, wy0, mz - ft * 0.45, x0 + fd / 2, wy1, mz + ft * 0.45, frameOpts);
      }
      if (wy1 > 1.72) this.furn(x0 - fd * 0.35, 1.70, lz0, x0 + fd * 0.35, 1.735, lz1, frameOpts);
      const geo = new THREE.PlaneGeometry(lz1 - lz0 - 0.04, wy1 - wy0 - 0.04);
      geo.rotateY(Math.PI / 2);
      const mesh = this.addMesh(geo, this.getGlassMaterial(0.22, 0xd8ebf5), { castShadow: false, receiveShadow: false });
      mesh.position.set(gx(x0), (wy0 + wy1) * 0.5, gz((lz0 + lz1) * 0.5));
    }
    this.wallSegments.push({ x0: Math.min(x0, x1) - 0.08, z0: Math.min(z0, z1) - 0.08, x1: Math.max(x0, x1) + 0.08, z1: Math.max(z0, z1) + 0.08 });
  }

  // Architectural framed glass partition (Shower screens, Service Yard sliding door, Glass Enclosed kitchen)
  glassWall(x0, z0, x1, z1, y0, y1, frameCol, panels = 1) {
    const maxH = this.getWallMaxH();
    const gy0 = Math.min(y0, maxH);
    const gy1 = Math.min(y1, maxH);
    if (gy1 <= gy0 + 0.04) return;

    const isHoriz = Math.abs(x1 - x0) >= Math.abs(z1 - z0);
    const frameOpts = { col: frameCol ?? 0x222326, rough: 0.32, metal: 0.70 };
    const ft = 0.028;

    if (isHoriz) {
      const lx0 = Math.min(x0, x1), lx1 = Math.max(x0, x1);
      this.furn(lx0, gy0, z0 - ft * 0.6, lx1, gy0 + ft, z0 + ft * 0.6, frameOpts);
      this.furn(lx0, gy1 - ft, z0 - ft * 0.6, lx1, gy1, z0 + ft * 0.6, frameOpts);
      for (let i = 0; i <= panels; i++) {
        const mx = lx0 + (lx1 - lx0) * (i / panels);
        this.furn(mx - ft * 0.45, gy0, z0 - ft * 0.6, mx + ft * 0.45, gy1, z0 + ft * 0.6, frameOpts);
      }
      const geo = new THREE.PlaneGeometry(lx1 - lx0 - 0.02, gy1 - gy0 - 0.02);
      const mesh = this.addMesh(geo, this.getGlassMaterial(0.18, 0xe4f0f4), { castShadow: false, receiveShadow: false });
      mesh.position.set(gx((lx0 + lx1) * 0.5), (gy0 + gy1) * 0.5, gz(z0));
    } else {
      const lz0 = Math.min(z0, z1), lz1 = Math.max(z0, z1);
      this.furn(x0 - ft * 0.6, gy0, lz0, x0 + ft * 0.6, gy0 + ft, lz1, frameOpts);
      this.furn(x0 - ft * 0.6, gy1 - ft, lz0, x0 + ft * 0.6, gy1, lz1, frameOpts);
      for (let i = 0; i <= panels; i++) {
        const mz = lz0 + (lz1 - lz0) * (i / panels);
        this.furn(x0 - ft * 0.6, gy0, mz - ft * 0.45, x0 + ft * 0.6, gy1, mz + ft * 0.45, frameOpts);
      }
      const geo = new THREE.PlaneGeometry(lz1 - lz0 - 0.02, gy1 - gy0 - 0.02);
      geo.rotateY(Math.PI / 2);
      const mesh = this.addMesh(geo, this.getGlassMaterial(0.18, 0xe4f0f4), { castShadow: false, receiveShadow: false });
      mesh.position.set(gx(x0), (gy0 + gy1) * 0.5, gz((lz0 + lz1) * 0.5));
    }
  }

  // Interactive Hinged Door Leaf (rotates smoothly around real jamb pivot!)
  hingedDoor({
    id,
    label,
    hingeX,
    hingeZ,
    freeX,
    freeZ,
    h,
    col,
    tex = 'veneer',
    thick = 0.048,
    openAngle = -1.45,
    initiallyOpen = false,
    handleCol = 0x202124,
    isGlass = false,
    frameCol = 0x222326,
    isDoorGroup = true,
  }) {
    const maxH = this.getWallMaxH();
    const dh = Math.min(h, maxH);
    if (dh < 0.05) return null;

    const dx = freeX - hingeX;
    const dz = freeZ - hingeZ;
    const isHoriz = Math.abs(dx) >= Math.abs(dz);
    const span = Math.hypot(dx, dz);

    const pivot = new THREE.Group();
    pivot.position.set(gx(hingeX), 0, gz(hingeZ));
    if (initiallyOpen) pivot.rotation.y = openAngle;
    this.root.add(pivot);

    const hitMeshes = [];
    if (isGlass) {
      const ft = 0.030;
      const frameMat = this.getMaterial({ col: frameCol, rough: 0.32, metal: 0.70 });
      const w = isHoriz ? span : ft;
      const d = isHoriz ? ft : span;
      const cx = dx * 0.5;
      const cz = dz * 0.5;
      // Top, bottom, hinge-side, free-side aluminum rails
      const addPart = (bw, bh, bd, px, py, pz, mat) => {
        const g = new THREE.BoxGeometry(bw, bh, bd);
        const m = this.addMesh(g, mat, { parent: pivot, castShadow: !isGlass, receiveShadow: false });
        m.position.set(px, py, pz);
        hitMeshes.push(m);
        return m;
      };
      addPart(w, ft, d, cx, ft * 0.5, cz, frameMat);
      addPart(w, ft, d, cx, dh - ft * 0.5, cz, frameMat);
      addPart(ft, dh, ft, isHoriz ? Math.sign(dx) * ft * 0.5 : 0, dh * 0.5, isHoriz ? 0 : Math.sign(dz) * ft * 0.5, frameMat);
      addPart(ft, dh, ft, isHoriz ? dx - Math.sign(dx) * ft * 0.5 : 0, dh * 0.5, isHoriz ? 0 : dz - Math.sign(dz) * ft * 0.5, frameMat);
      const glassGeo = new THREE.BoxGeometry(isHoriz ? Math.max(0.02, span - ft * 2) : 0.010, Math.max(0.02, dh - ft * 2), isHoriz ? 0.010 : Math.max(0.02, span - ft * 2));
      const glassMesh = this.addMesh(glassGeo, this.getGlassMaterial(0.22, 0xe2f0f5), { parent: pivot, castShadow: false, receiveShadow: false });
      glassMesh.position.set(cx, dh * 0.5, cz);
      hitMeshes.push(glassMesh);
    } else {
      const w = isHoriz ? span : thick;
      const d = isHoriz ? thick : span;
      const leafGeo = new THREE.BoxGeometry(w, dh - 0.005, d);
      const leafMat = this.getMaterial({ col, tex, rough: 0.46, repeatX: Math.max(0.5, span * 0.9), repeatY: Math.max(0.5, dh * 0.9) });
      const leaf = this.addMesh(leafGeo, leafMat, { parent: pivot, name: 'doors' });
      leaf.position.set(dx * 0.5, (dh + 0.005) * 0.5, dz * 0.5);
      hitMeshes.push(leaf);

      if (dh > 1.0) {
        const handleMat = this.getMaterial({ col: handleCol, rough: 0.24, metal: 0.88 });
        const hw = isHoriz ? 0.10 : 0.105;
        const hd = isHoriz ? 0.105 : 0.10;
        const hGeo = new THREE.BoxGeometry(hw, 0.026, hd);
        const hMesh = this.addMesh(hGeo, handleMat, { parent: pivot, castShadow: false });
        const frac = Math.max(0.12, (span - 0.11) / span);
        hMesh.position.set(dx * frac, 0.99, dz * frac);
        hitMeshes.push(hMesh);
      }
    }

    const item = this.interactions.register({
      id,
      type: 'hinge',
      label,
      axis: 'y',
      pivots: [{ group: pivot, closedAngle: 0, openAngle }],
      open: Boolean(initiallyOpen),
      progress: initiallyOpen ? 1 : 0,
      isDoorGroup,
    }, hitMeshes);

    this.meta.doors.push({ id, label, hingeX, hingeZ, freeX, freeZ, span, openAngle });
    return item;
  }

  // Authentic Singapore HDB 2-Leaf Bi-Fold Bathroom Door (folds cleanly inward only half-width!)
  bifoldDoor({
    id,
    label,
    hingeX,
    hingeZ,
    freeZ,
    h,
    frameCol = 0x2a2c30,
    panelCol = 0xe8e4dc,
    handleCol = 0xc7a258,
    foldInwardWest = true,
    isDoorGroup = true,
  }) {
    const maxH = this.getWallMaxH();
    const dh = Math.min(h, maxH);
    if (dh < 0.05) return null;

    const dz = freeZ - hingeZ;
    const span = Math.abs(dz);
    const halfSpan = span * 0.5;
    const dirZ = Math.sign(dz) || -1;
    const thick = 0.032;
    const ft = 0.028;

    // Slim top aluminum glide track across doorway (leaves hang cleanly underneath!)
    const hasTrack = dh >= h - 0.05;
    if (hasTrack) {
      this.furn(hingeX - 0.026, dh - 0.024, Math.min(hingeZ, freeZ), hingeX + 0.026, dh + 0.008, Math.max(hingeZ, freeZ), {
        col: frameCol, rough: 0.34, metal: 0.68, castShadow: false,
      });
    }
    const leafH = hasTrack ? Math.max(0.05, dh - 0.028) : dh;

    const frameMat = this.getMaterial({ col: frameCol, rough: 0.32, metal: 0.68 });
    const panelMat = this.getMaterial({ col: panelCol, tex: 'fluted', rough: 0.52, repeatX: 0.6, repeatY: 1.4 });
    const handleMat = this.getMaterial({ col: handleCol, rough: 0.24, metal: 0.88 });
    const hitMeshes = [];

    const buildHalfLeaf = (parent, withHandle) => {
      const leafSpan = Math.max(0.05, halfSpan - 0.004);
      const cz = dirZ * (leafSpan * 0.5);
      const panel = this.addMesh(new THREE.BoxGeometry(thick * 0.55, Math.max(0.04, leafH - ft * 2), Math.max(0.04, leafSpan - ft * 2)), panelMat, { parent, name: 'doors' });
      panel.position.set(0, leafH * 0.5, cz);
      const topBar = this.addMesh(new THREE.BoxGeometry(thick, ft, leafSpan), frameMat, { parent, castShadow: false });
      topBar.position.set(0, leafH - ft * 0.5, cz);
      const botBar = this.addMesh(new THREE.BoxGeometry(thick, ft, leafSpan), frameMat, { parent, castShadow: false });
      botBar.position.set(0, ft * 0.5, cz);
      const stile1 = this.addMesh(new THREE.BoxGeometry(thick, leafH, ft), frameMat, { parent, castShadow: false });
      stile1.position.set(0, leafH * 0.5, dirZ * (ft * 0.5));
      const stile2 = this.addMesh(new THREE.BoxGeometry(thick, leafH, ft), frameMat, { parent, castShadow: false });
      stile2.position.set(0, leafH * 0.5, dirZ * (leafSpan - ft * 0.5));
      hitMeshes.push(panel, topBar, botBar, stile1, stile2);

      if (withHandle && leafH > 1.0) {
        const hBar = this.addMesh(new THREE.BoxGeometry(0.072, 0.14, 0.018), handleMat, { parent, castShadow: false });
        hBar.position.set(0, 1.00, dirZ * (leafSpan - 0.065));
        hitMeshes.push(hBar);
      }
    };

    // Outer hinged leaf pivoting at jamb (hingeX, hingeZ)
    const pivot1 = new THREE.Group();
    pivot1.position.set(gx(hingeX), 0, gz(hingeZ));
    this.root.add(pivot1);
    buildHalfLeaf(pivot1, false);

    // Inner folding leaf hinged to center seam of outer leaf (rotates -2x so tip glides straight along track!)
    const pivot2 = new THREE.Group();
    pivot2.position.set(0, 0, dirZ * halfSpan);
    pivot1.add(pivot2);
    buildHalfLeaf(pivot2, true);

    // Verify fold direction: for dirZ = -1 (leaf extends -Z), +Y rotation moves -Z tip toward -X (West inside bathroom!)
    const open1 = (dirZ < 0 ? 1 : -1) * (foldInwardWest ? 1.42 : -1.42);
    const open2 = -2 * open1;

    const item = this.interactions.register({
      id,
      type: 'hinge',
      label,
      axis: 'y',
      pivots: [
        { group: pivot1, closedAngle: 0, openAngle: open1 },
        { group: pivot2, closedAngle: 0, openAngle: open2 },
      ],
      open: false,
      progress: 0,
      isDoorGroup,
    }, hitMeshes);

    this.meta.doors.push({ id, label, hingeX, hingeZ, freeX: hingeX, freeZ, span, openAngle: open1, isBifold: true });
    return item;
  }

  // Interactive Sliding Glass Partition Panel (e.g., Glass Enclosed Kitchen Door)
  slidingGlassDoor({ id, label, x, z0, z1, y0 = 0, y1 = 2.60, slideDeltaZ = -0.92, frameCol = 0x222326 }) {
    const maxH = this.getWallMaxH();
    const gy0 = Math.min(y0, maxH);
    const gy1 = Math.min(y1, maxH);
    if (gy1 <= gy0 + 0.05) return null;

    const span = Math.abs(z1 - z0);
    const gh = gy1 - gy0;
    const ft = 0.032;
    const group = new THREE.Group();
    const closedPos = new THREE.Vector3(gx(x + 0.024), gy0, gz((z0 + z1) * 0.5));
    const openPos = new THREE.Vector3(gx(x + 0.024), gy0, gz((z0 + z1) * 0.5 + slideDeltaZ));
    group.position.copy(closedPos);
    this.root.add(group);

    const frameMat = this.getMaterial({ col: frameCol, rough: 0.32, metal: 0.72 });
    const hitMeshes = [];
    const addBar = (bw, bh, bd, py, pz) => {
      const g = new THREE.BoxGeometry(bw, bh, bd);
      const m = this.addMesh(g, frameMat, { parent: group, castShadow: false });
      m.position.set(0, py, pz);
      hitMeshes.push(m);
    };
    addBar(ft, ft, span, ft * 0.5, 0);
    addBar(ft, ft, span, gh - ft * 0.5, 0);
    addBar(ft, gh, ft, gh * 0.5, -span * 0.5 + ft * 0.5);
    addBar(ft, gh, ft, gh * 0.5, span * 0.5 - ft * 0.5);
    // Vertical slim pull handle on South edge of sliding door
    if (gh > 1.0) {
      addBar(0.055, 0.34, 0.024, 1.04, span * 0.5 - 0.08);
    }
    const glassGeo = new THREE.BoxGeometry(0.010, Math.max(0.02, gh - ft * 2), Math.max(0.02, span - ft * 2));
    const glassMesh = this.addMesh(glassGeo, this.getGlassMaterial(0.20, 0xe4f0f5), { parent: group, castShadow: false, receiveShadow: false });
    glassMesh.position.set(0, gh * 0.5, 0);
    hitMeshes.push(glassMesh);

    const item = this.interactions.register({
      id,
      type: 'slide',
      label,
      group,
      closedPos,
      openPos,
      open: false,
      progress: 0,
      isDoorGroup: true,
    }, hitMeshes);

    this.meta.doors.push({ id, label, hingeX: x, hingeZ: z0, freeX: x, freeZ: z1, span, slideDeltaZ });
    return item;
  }

  // Register a clickable seat/recline zone (Sofa, Chairs, Beds, Toilet Bowls, Benches)
  registerSeat({ id, label, note = '', localPos, seatHeight = 1.10, yaw = 0, pitch = -0.04, linkedLidId = null }, hitMeshes = []) {
    const item = this.interactions.register({
      id,
      type: 'seat',
      label,
      note,
      localPos,
      seatHeight,
      yaw,
      pitch,
      linkedLidId,
    }, hitMeshes);
    this.meta.seats.push({ id, label, localPos, seatHeight, yaw, pitch, linkedLidId });
    return item;
  }

  // Legacy static door helper (kept for backwards compatibility)
  door(x0, z0, x1, z1, h, col, handleAtEnd = true) {
    const maxH = this.getWallMaxH();
    const dh = Math.min(h, maxH);
    if (dh < 0.05) return;
    const isHoriz = Math.abs(x1 - x0) >= Math.abs(z1 - z0);
    const th = 0.048;

    if (isHoriz) {
      const lx0 = Math.min(x0, x1), lx1 = Math.max(x0, x1);
      this.furn(lx0, 0.005, z0 - th / 2, lx1, dh, z0 + th / 2, { col, tex: 'veneer', rough: 0.46, uvScale: 0.9, group: 'doors' });
      if (dh > 1.0) {
        const hx = handleAtEnd ? lx1 - 0.11 : lx0 + 0.11;
        this.furn(hx - 0.05, 0.98, z0 - 0.052, hx + 0.05, 1.005, z0 + 0.052, { col: 0x202124, rough: 0.28, metal: 0.82 });
      }
    } else {
      const lz0 = Math.min(z0, z1), lz1 = Math.max(z0, z1);
      this.furn(x0 - th / 2, 0.005, lz0, x0 + th / 2, dh, lz1, { col, tex: 'veneer', rough: 0.46, uvScale: 0.9, group: 'doors' });
      if (dh > 1.0) {
        const hz = handleAtEnd ? lz1 - 0.11 : lz0 + 0.11;
        this.furn(x0 - 0.052, 0.98, hz - 0.05, x0 + 0.052, 1.005, hz + 0.05, { col: 0x202124, rough: 0.28, metal: 0.82 });
      }
    }
  }

  // Carpentry cabinet with recessed shadow plinth + rounded quartz/oak countertop
  cabinet(x0, z0, x1, z1, h = 0.86, opts = {}) {
    const plinthH = 0.085;
    const topTh = 0.036;
    const inset = 0.028;
    const lx0 = Math.min(x0, x1), lx1 = Math.max(x0, x1);
    const lz0 = Math.min(z0, z1), lz1 = Math.max(z0, z1);

    this.furn(lx0 + inset, 0, lz0 + inset, lx1 - inset, plinthH, lz1 - inset, { col: 0x22201e, rough: 0.78, group: 'carpentry' });
    this.furn(lx0, plinthH, lz0, lx1, h - topTh, lz1, {
      col: opts.col ?? this.pal.cabinet,
      tex: opts.tex ?? 'cab_doors',
      rough: opts.rough ?? 0.48,
      uvScale: opts.uvScale ?? 1.2,
      group: 'carpentry',
    });
    this.pillBox(lx0 - 0.006, h - topTh, lz0 - 0.006, lx1 + 0.006, h, lz1 + 0.006, {
      col: opts.topCol ?? this.pal.counter,
      tex: opts.topTex ?? 'quartz',
      r: 0.018,
      bevTop: 0.006,
      rough: 0.14,
      clearcoat: 0.35,
      group: 'carpentry',
    });
    this.contactAO(lx0, lz0, lx1, lz1, 0.09);
  }

  dispose() {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    for (const t of this.clonedTextures) t.dispose();
    this.geometries = [];
    this.materials = [];
    this.clonedTextures = [];
    this.matCache.clear();
  }
}
