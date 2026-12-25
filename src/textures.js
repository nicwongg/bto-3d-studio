import * as THREE from 'three';

// =========================================================================
// PROCEDURAL 512px ARCHITECTURAL PBR TEXTURE ENGINE (Albedo + Bump + Roughness)
// =========================================================================

function makeCanvas(size = 512) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return { c, ctx: c.getContext('2d') };
}

function finalizeTex(canvas, isColor = true, maxAniso = 8) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(8, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createWoodPlanks(palette, seed, maxAniso) {
  const { c, ctx } = makeCanvas(512);
  const { c: cb, ctx: bctx } = makeCanvas(512);
  const rand = seededRand(seed);

  ctx.fillStyle = palette[0];
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  const plankW = 64;
  for (let i = 0; i < 8; i++) {
    const x0 = i * plankW;
    const base = palette[i % palette.length];
    ctx.fillStyle = base;
    ctx.fillRect(x0, 0, plankW, 512);

    // Subtle plank luminance shift
    const shade = (rand() - 0.5) * 16;
    ctx.fillStyle = shade > 0 ? `rgba(255,250,240,${shade / 255})` : `rgba(40,25,10,${-shade / 255})`;
    ctx.fillRect(x0, 0, plankW, 512);

    // Organic wood grain fibers (albedo + subtle height bump)
    for (let g = 0; g < 34; g++) {
      const gx = x0 + rand() * plankW;
      const dark = rand() > 0.45;
      ctx.strokeStyle = dark ? `rgba(55,34,16,${0.06 + rand() * 0.08})` : `rgba(255,244,225,${0.05 + rand() * 0.06})`;
      ctx.lineWidth = 0.7 + rand() * 1.4;
      bctx.strokeStyle = dark ? 'rgba(95,95,95,0.35)' : 'rgba(155,155,155,0.28)';
      bctx.lineWidth = ctx.lineWidth;

      ctx.beginPath();
      bctx.beginPath();
      ctx.moveTo(gx, 0);
      bctx.moveTo(gx, 0);
      const drift = (rand() - 0.5) * 10;
      ctx.bezierCurveTo(gx + drift, 170, gx - drift, 340, gx + (rand() - 0.5) * 4, 512);
      bctx.bezierCurveTo(gx + drift, 170, gx - drift, 340, gx + (rand() - 0.5) * 4, 512);
      ctx.stroke();
      bctx.stroke();
    }

    // Crisp plank micro-bevel seam
    ctx.fillStyle = 'rgba(42,26,12,0.26)';
    ctx.fillRect(x0, 0, 1.5, 512);
    bctx.fillStyle = '#262626';
    bctx.fillRect(x0, 0, 2, 512);

    // Staggered horizontal plank end joint
    const jy = ((i * 197 + 84) % 440) + 32;
    ctx.fillStyle = 'rgba(42,26,12,0.22)';
    ctx.fillRect(x0, jy, plankW, 1.5);
    bctx.fillStyle = '#303030';
    bctx.fillRect(x0, jy, plankW, 2);
  }

  return {
    map: finalizeTex(c, true, maxAniso),
    bumpMap: finalizeTex(cb, false, maxAniso),
    bumpScale: 0.008,
  };
}

function createFlutedOak(maxAniso) {
  const { c, ctx } = makeCanvas(512);
  const { c: cb, ctx: bctx } = makeCanvas(512);
  const slatW = 16; // 32 crisp flutes across tile

  for (let i = 0; i < 32; i++) {
    const x = i * slatW;
    // Albedo gradient per semicircular wooden flute
    const g = ctx.createLinearGradient(x, 0, x + slatW, 0);
    g.addColorStop(0.0, '#6a4b2d');
    g.addColorStop(0.14, '#c79c6b');
    g.addColorStop(0.45, '#e2bd8d');
    g.addColorStop(0.78, '#b58654');
    g.addColorStop(0.92, '#4a321c');
    g.addColorStop(1.0, '#362312');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, slatW, 512);

    // Strong semicircular height bump so directional/HDRI light dances across every flute!
    const bg = bctx.createLinearGradient(x, 0, x + slatW, 0);
    bg.addColorStop(0.0, '#101010');
    bg.addColorStop(0.18, '#b8b8b8');
    bg.addColorStop(0.50, '#ffffff');
    bg.addColorStop(0.82, '#b0b0b0');
    bg.addColorStop(1.0, '#101010');
    bctx.fillStyle = bg;
    bctx.fillRect(x, 0, slatW, 512);
  }

  // Fine vertical timber grain over slats
  const rand = seededRand(404);
  for (let i = 0; i < 160; i++) {
    const gx = rand() * 512;
    ctx.strokeStyle = 'rgba(65,42,18,0.08)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, 512);
    ctx.stroke();
  }

  return {
    map: finalizeTex(c, true, maxAniso),
    bumpMap: finalizeTex(cb, false, maxAniso),
    bumpScale: 0.028,
  };
}

function createVeneer(maxAniso) {
  const { c, ctx } = makeCanvas(512);
  const { c: cb, ctx: bctx } = makeCanvas(512);
  const rand = seededRand(812);
  ctx.fillStyle = '#e8d7be';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 180; i++) {
    const y = rand() * 512;
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(130,92,48,0.08)' : 'rgba(255,250,242,0.10)';
    ctx.lineWidth = 1 + rand() * 2.5;
    bctx.strokeStyle = rand() > 0.5 ? 'rgba(110,110,110,0.35)' : 'rgba(148,148,148,0.35)';
    bctx.lineWidth = ctx.lineWidth;
    ctx.beginPath();
    bctx.beginPath();
    ctx.moveTo(0, y);
    bctx.moveTo(0, y);
    const wave = (rand() - 0.5) * 14;
    ctx.bezierCurveTo(170, y + wave, 340, y - wave, 512, y);
    bctx.bezierCurveTo(170, y + wave, 340, y - wave, 512, y);
    ctx.stroke();
    bctx.stroke();
  }

  return {
    map: finalizeTex(c, true, maxAniso),
    bumpMap: finalizeTex(cb, false, maxAniso),
    bumpScale: 0.005,
  };
}

function createStone(isMarble, maxAniso) {
  const { c, ctx } = makeCanvas(512);
  const { c: cb, ctx: bctx } = makeCanvas(512);
  const rand = seededRand(isMarble ? 901 : 902);
  ctx.fillStyle = isMarble ? '#f4f2ee' : '#f7f4ee';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, 512, 512);

  // Clouded mineral depth
  for (let i = 0; i < 45; i++) {
    const x = rand() * 512, y = rand() * 512, r = 35 + rand() * 95;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, isMarble ? 'rgba(180,174,166,0.09)' : 'rgba(205,198,188,0.06)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Delicate Calacatta / quartz veining
  const veins = isMarble ? 16 : 9;
  for (let i = 0; i < veins; i++) {
    ctx.strokeStyle = isMarble ? `rgba(130,126,122,${0.12 + rand() * 0.14})` : `rgba(170,164,154,${0.08 + rand() * 0.08})`;
    ctx.lineWidth = isMarble ? 0.8 + rand() * 2.2 : 0.6 + rand() * 1.1;
    ctx.beginPath();
    let vx = rand() * 512, vy = rand() * 512;
    ctx.moveTo(vx, vy);
    for (let s = 0; s < 6; s++) {
      vx += (rand() - 0.32) * 115;
      vy += (rand() - 0.38) * 115;
      ctx.lineTo(vx, vy);
    }
    ctx.stroke();
  }

  // Subtle tile grout lines for large-format marble floor
  if (isMarble) {
    ctx.strokeStyle = 'rgba(145,140,134,0.22)';
    ctx.lineWidth = 1.5;
    bctx.strokeStyle = '#383838';
    bctx.lineWidth = 2;
    for (const p of [0, 256]) {
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
      bctx.beginPath(); bctx.moveTo(p, 0); bctx.lineTo(p, 512); bctx.stroke();
      bctx.beginPath(); bctx.moveTo(0, p); bctx.lineTo(512, p); bctx.stroke();
    }
  }

  return {
    map: finalizeTex(c, true, maxAniso),
    bumpMap: finalizeTex(cb, false, maxAniso),
    bumpScale: isMarble ? 0.006 : 0.002,
  };
}

function createTerrazzoOrTile(kind, maxAniso) {
  const { c, ctx } = makeCanvas(512);
  const { c: cb, ctx: bctx } = makeCanvas(512);
  const rand = seededRand(kind === 'terrazzo' ? 303 : 309);
  ctx.fillStyle = kind === 'terrazzo' ? '#e7e2d9' : '#e6e3dd';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, 512, 512);

  if (kind === 'terrazzo') {
    const chips = ['#c88e6b', '#879885', '#9e978e', '#d6c6b0', '#5e5a54', '#d9b578'];
    for (let i = 0; i < 420; i++) {
      const cx = rand() * 512, cy = rand() * 512;
      const rx = 2 + rand() * 6, ry = 1.5 + rand() * 5;
      ctx.fillStyle = chips[Math.floor(rand() * chips.length)];
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rand() * Math.PI);
      ctx.beginPath();
      ctx.moveTo(-rx, -ry * 0.5);
      ctx.lineTo(rx * 0.7, -ry);
      ctx.lineTo(rx, ry * 0.6);
      ctx.lineTo(-rx * 0.4, ry);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else {
    for (let i = 0; i < 2500; i++) {
      const v = 220 + Math.floor(rand() * 20);
      ctx.fillStyle = `rgba(${v},${v - 2},${v - 6},0.22)`;
      ctx.fillRect(rand() * 512, rand() * 512, 2.5, 2.5);
    }
  }

  // Clean 600×600 BTO porcelain tile grout grid
  ctx.strokeStyle = 'rgba(130,124,116,0.34)';
  ctx.lineWidth = 2;
  bctx.strokeStyle = '#282828';
  bctx.lineWidth = 3;
  for (const p of [0, 256]) {
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
    bctx.beginPath(); bctx.moveTo(p, 0); bctx.lineTo(p, 512); bctx.stroke();
    bctx.beginPath(); bctx.moveTo(0, p); bctx.lineTo(512, p); bctx.stroke();
  }

  return {
    map: finalizeTex(c, true, maxAniso),
    bumpMap: finalizeTex(cb, false, maxAniso),
    bumpScale: 0.008,
  };
}

function createPlasterOrMineral(baseHex, speckleAlpha, seed, maxAniso, grout = false) {
  const { c, ctx } = makeCanvas(512);
  const { c: cb, ctx: bctx } = makeCanvas(512);
  const rand = seededRand(seed);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 65; i++) {
    const x = rand() * 512, y = rand() * 512, r = 28 + rand() * 75;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rand() > 0.5 ? `rgba(255,252,246,${speckleAlpha})` : `rgba(85,78,68,${speckleAlpha})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 3200; i++) {
    const x = rand() * 512, y = rand() * 512;
    const dark = rand() > 0.5;
    ctx.fillStyle = dark ? `rgba(60,55,48,${speckleAlpha * 0.85})` : `rgba(255,255,255,${speckleAlpha * 0.7})`;
    ctx.fillRect(x, y, 2, 2);
    bctx.fillStyle = dark ? 'rgba(92,92,92,0.45)' : 'rgba(164,164,164,0.45)';
    bctx.fillRect(x, y, 2, 2);
  }

  if (grout) {
    ctx.strokeStyle = 'rgba(90,88,85,0.24)';
    ctx.lineWidth = 1.5;
    bctx.strokeStyle = '#323232';
    bctx.lineWidth = 2.5;
    for (const p of [0, 256]) {
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
      bctx.beginPath(); bctx.moveTo(p, 0); bctx.lineTo(p, 512); bctx.stroke();
      bctx.beginPath(); bctx.moveTo(0, p); bctx.lineTo(512, p); bctx.stroke();
    }
  }

  return {
    map: finalizeTex(c, true, maxAniso),
    bumpMap: finalizeTex(cb, false, maxAniso),
    bumpScale: grout ? 0.008 : 0.004,
  };
}

function createFabric(kind, maxAniso) {
  const { c, ctx } = makeCanvas(512);
  const { c: cb, ctx: bctx } = makeCanvas(512);
  const rand = seededRand(kind === 'boucle' ? 501 : kind === 'rug' ? 502 : 503);
  ctx.fillStyle = '#f2eee6';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  if (kind === 'boucle') {
    for (let i = 0; i < 6500; i++) {
      const x = rand() * 512, y = rand() * 512, r = 1.2 + rand() * 2.2;
      const shade = rand() > 0.45;
      ctx.fillStyle = shade ? 'rgba(255,253,248,0.55)' : 'rgba(175,164,148,0.22)';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      bctx.fillStyle = shade ? 'rgba(210,210,210,0.6)' : 'rgba(70,70,70,0.45)';
      bctx.beginPath(); bctx.arc(x, y, r, 0, Math.PI * 2); bctx.fill();
    }
  } else {
    const step = kind === 'rug' ? 6 : 4;
    for (let y = 0; y < 512; y += step) {
      ctx.fillStyle = (y / step) % 2 === 0 ? 'rgba(135,124,108,0.11)' : 'rgba(255,255,255,0.12)';
      ctx.fillRect(0, y, 512, step * 0.55);
      bctx.fillStyle = (y / step) % 2 === 0 ? '#686868' : '#a4a4a4';
      bctx.fillRect(0, y, 512, step * 0.55);
    }
    for (let x = 0; x < 512; x += step) {
      ctx.fillStyle = (x / step) % 2 === 0 ? 'rgba(135,124,108,0.09)' : 'rgba(255,255,255,0.08)';
      ctx.fillRect(x, 0, step * 0.5, 512);
    }
  }

  return {
    map: finalizeTex(c, true, maxAniso),
    bumpMap: finalizeTex(cb, false, maxAniso),
    bumpScale: kind === 'boucle' ? 0.015 : 0.009,
  };
}

function createCabinetDoors(maxAniso) {
  const { c, ctx } = makeCanvas(512);
  const { c: cb, ctx: bctx } = makeCanvas(512);
  ctx.fillStyle = '#f3f1ec';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#909090';
  bctx.fillRect(0, 0, 512, 512);

  // Subtle matte laminate panel reveal seams
  ctx.strokeStyle = 'rgba(70,62,52,0.22)';
  ctx.lineWidth = 2.5;
  bctx.strokeStyle = '#202020';
  bctx.lineWidth = 3.5;
  for (const x of [0, 171, 341]) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
    bctx.beginPath(); bctx.moveTo(x, 0); bctx.lineTo(x, 512); bctx.stroke();
  }
  ctx.strokeStyle = 'rgba(70,62,52,0.14)';
  ctx.beginPath(); ctx.moveTo(0, 256); ctx.lineTo(512, 256); ctx.stroke();

  return {
    map: finalizeTex(c, true, maxAniso),
    bumpMap: finalizeTex(cb, false, maxAniso),
    bumpScale: 0.01,
  };
}

function createJapandiArtwork(maxAniso) {
  const { c, ctx } = makeCanvas(512);
  ctx.fillStyle = '#f5efe4';
  ctx.fillRect(0, 0, 512, 512);

  // Soft linen canvas grain
  const rand = seededRand(777);
  for (let i = 0; i < 2000; i++) {
    ctx.fillStyle = 'rgba(135,120,100,0.06)';
    ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }

  // Minimalist Japandi Bauhaus-inspired organic arches & sun
  ctx.fillStyle = '#d36b47'; // Terracotta arch
  ctx.beginPath();
  ctx.arc(215, 365, 138, Math.PI, 0);
  ctx.lineTo(353, 445);
  ctx.lineTo(77, 445);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#739b80'; // Matcha sage organic hill
  ctx.beginPath();
  ctx.arc(338, 395, 118, Math.PI, 0);
  ctx.lineTo(456, 445);
  ctx.lineTo(220, 445);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#dba943'; // Warm ochre sun
  ctx.beginPath();
  ctx.arc(345, 165, 58, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#3c362f'; // Ink horizon accent
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(64, 445);
  ctx.lineTo(448, 445);
  ctx.stroke();

  const tex = finalizeTex(c, true, maxAniso);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return { map: tex, bumpMap: null, bumpScale: 0 };
}

export function buildTextureLibrary(renderer) {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  return {
    wood_honey: createWoodPlanks(['#cfa374', '#c59666', '#d6ae81', '#be8e5d'], 101, maxAniso),
    wood_birch: createWoodPlanks(['#e2cca7', '#dac199', '#e8d4b2', '#d4b88e'], 102, maxAniso),
    wood_teak: createWoodPlanks(['#a8683a', '#995b30', '#b37243', '#8c5028'], 103, maxAniso),
    fluted: createFlutedOak(maxAniso),
    veneer: createVeneer(maxAniso),
    marble: createStone(true, maxAniso),
    quartz: createStone(false, maxAniso),
    terrazzo: createTerrazzoOrTile('terrazzo', maxAniso),
    tile: createTerrazzoOrTile('tile', maxAniso),
    microcement: createPlasterOrMineral('#dad2c5', 0.08, 601, maxAniso, false),
    concrete: createPlasterOrMineral('#c8c6c2', 0.10, 602, maxAniso, true),
    screed: createPlasterOrMineral('#bcbab4', 0.14, 603, maxAniso, false),
    plaster: createPlasterOrMineral('#f4f1ea', 0.04, 604, maxAniso, false),
    boucle: createFabric('boucle', maxAniso),
    linen: createFabric('linen', maxAniso),
    rug: createFabric('rug', maxAniso),
    cab_doors: createCabinetDoors(maxAniso),
    artwork: createJapandiArtwork(maxAniso),
  };
}
