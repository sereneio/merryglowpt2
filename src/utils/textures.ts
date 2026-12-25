import * as THREE from 'three';

export interface MaterialTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
}

export interface ChristmasTextures {
  stone: MaterialTextureSet;
  interiorStone: MaterialTextureSet;
  snow: MaterialTextureSet;
  darkOak: MaterialTextureSet;
  marbleFloor: MaterialTextureSet;
  carpet: THREE.CanvasTexture;
  stainedGlassLancet: THREE.CanvasTexture;
  roseWindow: THREE.CanvasTexture;
  pineBranch: THREE.CanvasTexture;
  pineBark: MaterialTextureSet;
  snowSprite: THREE.CanvasTexture;
  glowSprite: THREE.CanvasTexture;
  giftGold: THREE.CanvasTexture;
  giftRed: THREE.CanvasTexture;
  giftGreen: THREE.CanvasTexture;
  giftBlue: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createAshlarStone(
  warmTint: boolean,
  maxAniso: number,
  seed: number,
): MaterialTextureSet {
  const size = 512;
  const [cColor, ctxC] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);
  const [cRough, ctxR] = makeCanvas(size, size);
  const rand = seededRandom(seed);

  // Mortar base
  ctxC.fillStyle = warmTint ? '#383029' : '#2f333a';
  ctxC.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#242424';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#e5e5e5';
  ctxR.fillRect(0, 0, size, size);

  const rows = 8;
  const rowH = size / rows;
  const mortar = 3;

  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const offset = r % 2 === 0 ? 0 : size / (cols * 2);
    const colW = size / cols;
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset + mortar * 0.5;
      const y = r * rowH + mortar * 0.5;
      const w = colW - mortar;
      const h = rowH - mortar;

      const v = (rand() - 0.5) * 26;
      const baseR = (warmTint ? 128 : 108) + v;
      const baseG = (warmTint ? 116 : 110) + v * 0.92;
      const baseB = (warmTint ? 102 : 116) + v * 0.85;

      ctxC.fillStyle = `rgb(${Math.round(baseR)},${Math.round(baseG)},${Math.round(baseB)})`;
      ctxC.fillRect(x, y, w, h);

      // Subtle bevel edge highlight
      ctxC.strokeStyle = `rgba(255,248,232,${0.08 + rand() * 0.06})`;
      ctxC.lineWidth = 1.5;
      ctxC.strokeRect(x + 1, y + 1, w - 2, h - 2);

      // Weathering speckles
      for (let i = 0; i < 65; i++) {
        const sx = x + rand() * w;
        const sy = y + rand() * h;
        const sr = 1 + rand() * 3.5;
        const dark = rand() > 0.45;
        ctxC.fillStyle = dark
          ? `rgba(28,24,22,${0.06 + rand() * 0.14})`
          : `rgba(218,212,200,${0.05 + rand() * 0.1})`;
        ctxC.beginPath();
        ctxC.arc(sx, sy, sr, 0, Math.PI * 2);
        ctxC.fill();
      }

      // Bump block
      const bv = Math.round(145 + (rand() - 0.5) * 45);
      ctxB.fillStyle = `rgb(${bv},${bv},${bv})`;
      ctxB.fillRect(x, y, w, h);
      for (let i = 0; i < 40; i++) {
        const sx = x + rand() * w;
        const sy = y + rand() * h;
        const gray = Math.round(95 + rand() * 120);
        ctxB.fillStyle = `rgba(${gray},${gray},${gray},0.28)`;
        ctxB.fillRect(sx, sy, 2 + rand() * 5, 2 + rand() * 4);
      }

      // Roughness block
      const rv = Math.round(190 + (rand() - 0.5) * 45);
      ctxR.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctxR.fillRect(x, y, w, h);
    }
  }

  return {
    map: configureTexture(cColor, true, 2, 2, maxAniso),
    bumpMap: configureTexture(cBump, false, 2, 2, maxAniso),
    roughnessMap: configureTexture(cRough, false, 2, 2, maxAniso),
  };
}

function createSnowTextures(maxAniso: number): MaterialTextureSet {
  const size = 512;
  const [cColor, ctxC] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);
  const rand = seededRandom(2026);

  ctxC.fillStyle = '#dde7f2';
  ctxC.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);

  // Soft snowdrift undulations
  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 22 + rand() * 68;
    const g = ctxC.createRadialGradient(x, y, 2, x, y, rad);
    const bright = rand() > 0.45;
    g.addColorStop(0, bright ? 'rgba(248,251,255,0.22)' : 'rgba(176,196,220,0.18)');
    g.addColorStop(1, 'rgba(220,232,245,0)');
    ctxC.fillStyle = g;
    ctxC.beginPath();
    ctxC.arc(x, y, rad, 0, Math.PI * 2);
    ctxC.fill();

    const gb = ctxB.createRadialGradient(x, y, 2, x, y, rad);
    gb.addColorStop(0, bright ? 'rgba(220,220,220,0.24)' : 'rgba(55,55,55,0.2)');
    gb.addColorStop(1, 'rgba(128,128,128,0)');
    ctxB.fillStyle = gb;
    ctxB.beginPath();
    ctxB.arc(x, y, rad, 0, Math.PI * 2);
    ctxB.fill();
  }

  // Subtle crystalline frost sparkles
  for (let i = 0; i < 900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctxC.fillStyle = `rgba(255,255,255,${0.35 + rand() * 0.6})`;
    ctxC.fillRect(x, y, 1.4, 1.4);
  }

  return {
    map: configureTexture(cColor, true, 12, 12, maxAniso),
    bumpMap: configureTexture(cBump, false, 12, 12, maxAniso),
  };
}

function createDarkOakTextures(maxAniso: number): MaterialTextureSet {
  const size = 512;
  const [cColor, ctxC] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);
  const rand = seededRandom(777);

  ctxC.fillStyle = '#3b2416';
  ctxC.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);

  // Vertical wood grain fibers
  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const w = 1 + rand() * 4;
    const tone = rand();
    ctxC.fillStyle =
      tone > 0.5
        ? `rgba(88,54,32,${0.15 + rand() * 0.25})`
        : `rgba(28,15,9,${0.18 + rand() * 0.28})`;
    ctxC.fillRect(x, 0, w, size);

    const bv = Math.round(90 + tone * 90);
    ctxB.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
    ctxB.fillRect(x, 0, w, size);
  }

  // Plank seams
  const planks = 6;
  for (let p = 0; p < planks; p++) {
    const px = (p * size) / planks;
    ctxC.fillStyle = 'rgba(12,6,3,0.75)';
    ctxC.fillRect(px, 0, 3, size);
    ctxB.fillStyle = '#181818';
    ctxB.fillRect(px, 0, 4, size);
  }

  return {
    map: configureTexture(cColor, true, 1, 1, maxAniso),
    bumpMap: configureTexture(cBump, false, 1, 1, maxAniso),
  };
}

function createMarbleFloor(maxAniso: number): MaterialTextureSet {
  const size = 512;
  const [cColor, ctxC] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);
  const rand = seededRandom(909);

  const tiles = 4;
  const ts = size / tiles;

  ctxC.fillStyle = '#1c1816';
  ctxC.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#404040';
  ctxB.fillRect(0, 0, size, size);

  for (let r = 0; r < tiles; r++) {
    for (let c = 0; c < tiles; c++) {
      const dark = (r + c) % 2 === 0;
      const x = c * ts + 2;
      const y = r * ts + 2;
      const w = ts - 4;
      const h = ts - 4;

      ctxC.fillStyle = dark ? '#2a2625' : '#8b7d6b';
      ctxC.fillRect(x, y, w, h);

      ctxB.fillStyle = '#dcdcdc';
      ctxB.fillRect(x, y, w, h);

      // Subtle marble veins
      ctxC.save();
      ctxC.beginPath();
      ctxC.rect(x, y, w, h);
      ctxC.clip();
      for (let v = 0; v < 5; v++) {
        ctxC.strokeStyle = dark
          ? `rgba(175,152,120,${0.12 + rand() * 0.14})`
          : `rgba(60,48,38,${0.12 + rand() * 0.16})`;
        ctxC.lineWidth = 0.8 + rand() * 2.2;
        ctxC.beginPath();
        let vx = x + rand() * w;
        let vy = y;
        ctxC.moveTo(vx, vy);
        for (let step = 0; step < 6; step++) {
          vx += (rand() - 0.5) * 42;
          vy += h / 5;
          ctxC.lineTo(vx, vy);
        }
        ctxC.stroke();
      }
      ctxC.restore();
    }
  }

  return {
    map: configureTexture(cColor, true, 5, 10, maxAniso),
    bumpMap: configureTexture(cBump, false, 5, 10, maxAniso),
  };
}

function createRoyalCarpet(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = seededRandom(313);

  ctx.fillStyle = '#6c1018';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven fabric noise
  for (let i = 0; i < 4500; i++) {
    ctx.fillStyle =
      rand() > 0.5 ? 'rgba(130,24,32,0.22)' : 'rgba(56,6,12,0.22)';
    ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }

  // Ornate gold side borders
  ctx.fillStyle = '#c89b44';
  ctx.fillRect(18, 0, 12, 512);
  ctx.fillRect(482, 0, 12, 512);
  ctx.fillStyle = '#e5c16d';
  ctx.fillRect(38, 0, 5, 512);
  ctx.fillRect(469, 0, 5, 512);
  ctx.fillStyle = '#40060a';
  ctx.fillRect(50, 0, 4, 512);
  ctx.fillRect(458, 0, 4, 512);

  // Subtle golden damask diamonds along border
  ctx.strokeStyle = 'rgba(220,180,94,0.45)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(256, y + 8);
    ctx.lineTo(286, y + 32);
    ctx.lineTo(256, y + 56);
    ctx.lineTo(226, y + 32);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(256, y + 32, 6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(220,180,94,0.3)';
    ctx.fill();
  }

  return configureTexture(canvas, true, 1, 8, maxAniso);
}

function createStainedGlassLancet(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 1024);

  ctx.fillStyle = '#0e1730';
  ctx.fillRect(0, 0, 512, 1024);

  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, '#ffd478');
  grad.addColorStop(0.28, '#e39134');
  grad.addColorStop(0.55, '#2b4fa8');
  grad.addColorStop(0.82, '#8b1f2f');
  grad.addColorStop(1, '#1d376c');
  ctx.fillStyle = grad;
  ctx.fillRect(24, 24, 464, 976);

  // Illuminated diamond leaded quarries
  const size = 64;
  for (let y = 0; y < 1024; y += size) {
    for (let x = 0; x < 512; x += size) {
      const palette = ['#f4c65c', '#df7d2e', '#2d63c4', '#a82236', '#21755d', '#ffe29c'];
      const pick = palette[(Math.floor(x / size) * 7 + Math.floor(y / size) * 3) % palette.length];
      ctx.fillStyle = pick;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(x + size / 2, y);
      ctx.lineTo(x + size, y + size / 2);
      ctx.lineTo(x + size / 2, y + size);
      ctx.lineTo(x, y + size / 2);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // Radiant golden Bethlehem star medallion near top
  const cx = 256;
  const cy = 240;
  const starGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 165);
  starGlow.addColorStop(0, '#fff7dc');
  starGlow.addColorStop(0.35, '#ffcb62');
  starGlow.addColorStop(0.7, 'rgba(218,120,38,0.45)');
  starGlow.addColorStop(1, 'rgba(30,50,120,0)');
  ctx.fillStyle = starGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, 165, 0, Math.PI * 2);
  ctx.fill();

  // Central medallions
  const medallionYs = [240, 520, 790];
  medallionYs.forEach((my, idx) => {
    ctx.strokeStyle = '#121216';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, my, 96, 0, Math.PI * 2);
    ctx.fillStyle = idx === 0 ? '#ffe59c' : idx === 1 ? '#d88c34' : '#a82a38';
    ctx.fill();
    ctx.stroke();

    // Inner cross / star tracery
    ctx.fillStyle = idx === 0 ? '#fff6db' : '#f5d27a';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r = i % 2 === 0 ? 74 : 28;
      const px = cx + Math.cos(a) * r;
      const py = my + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#121216';
    ctx.lineWidth = 5;
    ctx.stroke();
  });

  // Lead cames frame & vertical mullions
  ctx.strokeStyle = '#111218';
  ctx.lineWidth = 16;
  ctx.strokeRect(10, 10, 492, 1004);
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 1024);
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 1024);
  ctx.moveTo(384, 0);
  ctx.lineTo(384, 1024);
  ctx.stroke();

  const tex = configureTexture(canvas, true, 1, 1, maxAniso);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createRoseWindow(maxAniso: number): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  const bg = ctx.createRadialGradient(cx, cy, 12, cx, cy, 248);
  bg.addColorStop(0, '#fff7dc');
  bg.addColorStop(0.25, '#ffd168');
  bg.addColorStop(0.55, '#d96e2c');
  bg.addColorStop(0.8, '#284998');
  bg.addColorStop(1, '#121d38');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, 248, 0, Math.PI * 2);
  ctx.fill();

  const petals = 12;
  const colors = ['#f5c55a', '#c82b3a', '#2e60bd', '#e58830', '#2b8064', '#ffdf88'];
  for (let i = 0; i < petals; i++) {
    const a0 = (i * Math.PI * 2) / petals;
    const a1 = ((i + 1) * Math.PI * 2) / petals;
    const amid = (a0 + a1) / 2;

    ctx.fillStyle = colors[i % colors.length];
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 224, a0 + 0.04, a1 - 0.04);
    ctx.closePath();
    ctx.fill();

    // Trefoil roundel in each petal
    ctx.globalAlpha = 1;
    ctx.fillStyle = i % 2 === 0 ? '#ffe59c' : '#ffba52';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(amid) * 165, cy + Math.sin(amid) * 165, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#18181f';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Stone spoke
    ctx.strokeStyle = '#18161a';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a0) * 246, cy + Math.sin(a0) * 246);
    ctx.stroke();
  }

  // Concentric stone rings
  [244, 198, 128, 56].forEach((r, idx) => {
    ctx.strokeStyle = '#19171b';
    ctx.lineWidth = idx === 0 ? 18 : 10;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Glowing center star
  ctx.fillStyle = '#fff9e6';
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const r = i % 2 === 0 ? 48 : 20;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  const tex = configureTexture(canvas, true, 1, 1, maxAniso);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Generates an alpha-cutout feathery pine/spruce bough frond texture
 * so the Christmas tree reads as organic, lush needles instead of solid cones.
 */
function createPineBranchTexture(maxAniso: number): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const [canvas, ctx] = makeCanvas(w, h);
  const rand = seededRandom(1225);

  ctx.clearRect(0, 0, w, h);

  // Central woody stem running from bottom-center (128, 250) to top-center (128, 12)
  ctx.strokeStyle = '#4a321e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(128, 252);
  ctx.lineTo(128, 16);
  ctx.stroke();

  // Secondary twiglets + dense radiating spruce needles
  const subBranches = 9;
  for (let b = 0; b < subBranches; b++) {
    const t = b / (subBranches - 1); // 0 bottom -> 1 tip
    const by = 236 - t * 195;
    const span = (1 - t * 0.72) * 108;

    for (const side of [-1, 1]) {
      const tipX = 128 + side * (span * (0.85 + rand() * 0.2));
      const tipY = by - (22 + rand() * 24) * (1 - t * 0.35);

      ctx.strokeStyle = '#3d2817';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(128, by);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      // Needles sprouting along twiglet
      const needleCount = 26;
      for (let n = 0; n < needleCount; n++) {
        const nt = n / (needleCount - 1);
        const nx = THREE.MathUtils.lerp(128, tipX, nt);
        const ny = THREE.MathUtils.lerp(by, tipY, nt);
        const baseAngle = Math.atan2(tipY - by, tipX - 128);
        for (const ns of [-1, 1]) {
          const ang = baseAngle + ns * (0.45 + rand() * 0.55);
          const len = (11 + rand() * 14) * (1 - nt * 0.25);
          const shade = rand();
          const r = Math.round(14 + shade * 24);
          const g = Math.round(52 + shade * 58);
          const bl = Math.round(24 + shade * 24);
          ctx.strokeStyle = `rgb(${r},${g},${bl})`;
          ctx.lineWidth = 2.1 + rand() * 0.8;
          ctx.beginPath();
          ctx.moveTo(nx, ny);
          ctx.lineTo(nx + Math.cos(ang) * len, ny + Math.sin(ang) * len);
          ctx.stroke();
        }
      }
    }
  }

  // Center crown needles along main stem
  for (let i = 0; i < 42; i++) {
    const t = i / 41;
    const ny = 240 - t * 218;
    for (const ns of [-1, 1]) {
      const ang = -Math.PI / 2 + ns * (0.35 + rand() * 0.65);
      const len = (15 + rand() * 14) * (1 - t * 0.35);
      const shade = rand();
      ctx.strokeStyle = `rgb(${Math.round(18 + shade * 28)},${Math.round(64 + shade * 62)},${Math.round(28 + shade * 24)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(128, ny);
      ctx.lineTo(128 + Math.cos(ang) * len, ny + Math.sin(ang) * len);
      ctx.stroke();
    }
  }

  const tex = configureTexture(canvas, true, 1, 1, maxAniso);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createPineBark(maxAniso: number): MaterialTextureSet {
  const [cColor, ctxC] = makeCanvas(256, 256);
  const [cBump, ctxB] = makeCanvas(256, 256);
  const rand = seededRandom(555);

  ctxC.fillStyle = '#3b281c';
  ctxC.fillRect(0, 0, 256, 256);
  ctxB.fillStyle = '#606060';
  ctxB.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 180; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const w = 3 + rand() * 9;
    const h = 24 + rand() * 58;
    const dark = rand() > 0.45;
    ctxC.fillStyle = dark ? 'rgba(26,16,10,0.65)' : 'rgba(84,58,40,0.45)';
    ctxC.fillRect(x, y, w, h);
    ctxB.fillStyle = dark ? 'rgba(30,30,30,0.6)' : 'rgba(180,180,180,0.5)';
    ctxB.fillRect(x, y, w, h);
  }

  return {
    map: configureTexture(cColor, true, 2, 4, maxAniso),
    bumpMap: configureTexture(cBump, false, 2, 4, maxAniso),
  };
}

function createSoftRadialSprite(
  innerColor: string,
  midColor: string,
  size = 128,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(size, size);
  const c = size / 2;
  const g = ctx.createRadialGradient(c, c, 0, c, c, c);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.32, midColor);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createGiftPaper(
  base: string,
  stripe: string,
  pattern: 'stripes' | 'dots' | 'diamond',
  maxAniso: number,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = stripe;
  ctx.strokeStyle = stripe;
  if (pattern === 'stripes') {
    for (let x = -256; x < 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 256, 256);
      ctx.lineWidth = 5;
      ctx.stroke();
    }
  } else if (pattern === 'dots') {
    for (let y = 16; y < 256; y += 32) {
      for (let x = 16; x < 256; x += 32) {
        ctx.beginPath();
        ctx.arc(x + ((y / 32) % 2) * 16, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    ctx.lineWidth = 2.5;
    for (let y = 0; y < 256; y += 32) {
      for (let x = 0; x < 256; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x + 16, y + 4);
        ctx.lineTo(x + 28, y + 16);
        ctx.lineTo(x + 16, y + 28);
        ctx.lineTo(x + 4, y + 16);
        ctx.closePath();
        ctx.stroke();
      }
    }
  }

  return configureTexture(canvas, true, 1, 1, maxAniso);
}

export function createChristmasTextures(maxAnisotropy = 4): ChristmasTextures {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));

  const stone = createAshlarStone(false, aniso, 101);
  const interiorStone = createAshlarStone(true, aniso, 202);
  const snow = createSnowTextures(aniso);
  const darkOak = createDarkOakTextures(aniso);
  const marbleFloor = createMarbleFloor(aniso);
  const carpet = createRoyalCarpet(aniso);
  const stainedGlassLancet = createStainedGlassLancet(aniso);
  const roseWindow = createRoseWindow(aniso);
  const pineBranch = createPineBranchTexture(aniso);
  const pineBark = createPineBark(aniso);
  const snowSprite = createSoftRadialSprite('rgba(255,255,255,1)', 'rgba(220,235,255,0.65)', 64);
  const glowSprite = createSoftRadialSprite('rgba(255,244,205,1)', 'rgba(255,194,88,0.42)', 128);
  const contactShadow = createSoftRadialSprite('rgba(0,0,0,0.6)', 'rgba(0,0,0,0.22)', 128);
  const giftGold = createGiftPaper('#c69a3c', '#f5dca0', 'diamond', aniso);
  const giftRed = createGiftPaper('#8e1b24', '#e3b85e', 'stripes', aniso);
  const giftGreen = createGiftPaper('#19462f', '#d9b468', 'dots', aniso);
  const giftBlue = createGiftPaper('#162c54', '#e8d094', 'diamond', aniso);

  const all: THREE.Texture[] = [
    stone.map,
    stone.bumpMap,
    ...(stone.roughnessMap ? [stone.roughnessMap] : []),
    interiorStone.map,
    interiorStone.bumpMap,
    ...(interiorStone.roughnessMap ? [interiorStone.roughnessMap] : []),
    snow.map,
    snow.bumpMap,
    darkOak.map,
    darkOak.bumpMap,
    marbleFloor.map,
    marbleFloor.bumpMap,
    carpet,
    stainedGlassLancet,
    roseWindow,
    pineBranch,
    pineBark.map,
    pineBark.bumpMap,
    snowSprite,
    glowSprite,
    contactShadow,
    giftGold,
    giftRed,
    giftGreen,
    giftBlue,
  ];

  return {
    stone,
    interiorStone,
    snow,
    darkOak,
    marbleFloor,
    carpet,
    stainedGlassLancet,
    roseWindow,
    pineBranch,
    pineBark,
    snowSprite,
    glowSprite,
    giftGold,
    giftRed,
    giftGreen,
    giftBlue,
    contactShadow,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
