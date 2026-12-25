import * as THREE from 'three';

export interface ProceduralTextureSet {
  limestone: THREE.CanvasTexture;
  limestoneBump: THREE.CanvasTexture;
  timber: THREE.CanvasTexture;
  timberBump: THREE.CanvasTexture;
  plazaStone: THREE.CanvasTexture;
  plazaStoneBump: THREE.CanvasTexture;
  slateRoof: THREE.CanvasTexture;
  slateRoofBump: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  waterRipple: THREE.CanvasTexture;
  waterRippleBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function configureTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  anisotropy: number,
  isLinearData = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isLinearData ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function makeLimestoneCanvases(): { albedo: HTMLCanvasElement; bump: HTMLCanvasElement } {
  const albedo = document.createElement('canvas');
  albedo.width = 256;
  albedo.height = 256;
  const ctx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = 256;
  bump.height = 256;
  const bctx = bump.getContext('2d')!;

  // Mortar base
  ctx.fillStyle = '#bfb7a8';
  ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#282828';
  bctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const rowH = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 32;
    for (let c = -1; c < 5; c++) {
      const x = c * 64 + offset;
      const y = r * rowH;
      const shade = 218 + ((r * 13 + c * 29) % 18) - 9;
      ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 12})`;
      ctx.fillRect(x + 2, y + 2, 60, rowH - 3);

      // Subtle sunlit top bevel & shaded lower edge
      ctx.fillStyle = 'rgba(255,252,244,0.22)';
      ctx.fillRect(x + 2, y + 2, 60, 2);
      ctx.fillStyle = 'rgba(85,78,66,0.16)';
      ctx.fillRect(x + 2, y + rowH - 3, 60, 2);

      // Raised ashlar block on bump map
      const bShade = 195 + ((r * 19 + c * 11) % 30);
      bctx.fillStyle = `rgb(${bShade},${bShade},${bShade})`;
      bctx.fillRect(x + 3, y + 3, 58, rowH - 5);
    }
  }
  // Fine mineral grain speckles
  for (let i = 0; i < 520; i++) {
    const px = (i * 73) % 256;
    const py = (i * 139) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(110,104,92,0.14)' : 'rgba(255,252,245,0.2)';
    ctx.fillRect(px, py, 2, 2);
    bctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.14)';
    bctx.fillRect(px, py, 2, 2);
  }
  return { albedo, bump };
}

function makeTimberCanvases(): { albedo: HTMLCanvasElement; bump: HTMLCanvasElement } {
  const albedo = document.createElement('canvas');
  albedo.width = 256;
  albedo.height = 256;
  const ctx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = 256;
  bump.height = 256;
  const bctx = bump.getContext('2d')!;

  ctx.fillStyle = '#7e5233';
  ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#303030';
  bctx.fillRect(0, 0, 256, 256);

  const planks = 6;
  const plankH = 256 / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * plankH;
    const tone = i % 2 === 0 ? '#966642' : '#855736';
    ctx.fillStyle = tone;
    ctx.fillRect(0, y + 1.5, 256, plankH - 3);

    bctx.fillStyle = '#c8c8c8';
    bctx.fillRect(0, y + 2, 256, plankH - 4);

    // Organic wood grain streaks
    ctx.strokeStyle = 'rgba(54, 30, 14, 0.24)';
    ctx.lineWidth = 1.4;
    bctx.strokeStyle = 'rgba(70, 70, 70, 0.35)';
    bctx.lineWidth = 1.4;
    for (let g = 0; g < 7; g++) {
      const gy = y + 4 + g * 5.2;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(85, gy - 2.5, 170, gy + 2.5, 256, gy);
      ctx.stroke();

      bctx.beginPath();
      bctx.moveTo(0, gy);
      bctx.bezierCurveTo(85, gy - 2.5, 170, gy + 2.5, 256, gy);
      bctx.stroke();
    }

    // Subtle plank bevel highlight & groove
    ctx.fillStyle = 'rgba(255, 224, 186, 0.14)';
    ctx.fillRect(0, y + 2, 256, 1.5);
    ctx.fillStyle = 'rgba(38, 20, 10, 0.42)';
    ctx.fillRect(0, y, 256, 2);
  }
  return { albedo, bump };
}

function makePlazaStoneCanvases(): { albedo: HTMLCanvasElement; bump: HTMLCanvasElement } {
  const albedo = document.createElement('canvas');
  albedo.width = 256;
  albedo.height = 256;
  const ctx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = 256;
  bump.height = 256;
  const bctx = bump.getContext('2d')!;

  ctx.fillStyle = '#aba69a';
  ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#242424';
  bctx.fillRect(0, 0, 256, 256);

  const tile = 32;
  for (let y = 0; y < 256; y += tile) {
    for (let x = 0; x < 256; x += tile) {
      const v = 205 + (((x * 7 + y * 11) >> 4) % 16) - 8;
      ctx.fillStyle = `rgb(${v}, ${v - 2}, ${v - 7})`;
      ctx.fillRect(x + 1.5, y + 1.5, tile - 3, tile - 3);

      // Subtle corner bevel sheen
      ctx.fillStyle = 'rgba(255,252,245,0.18)';
      ctx.fillRect(x + 1.5, y + 1.5, tile - 3, 1.5);

      const bv = 190 + (((x * 13 + y * 5) >> 4) % 30);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
    }
  }
  return { albedo, bump };
}

function makeSlateRoofCanvases(): { albedo: HTMLCanvasElement; bump: HTMLCanvasElement } {
  const albedo = document.createElement('canvas');
  albedo.width = 256;
  albedo.height = 256;
  const ctx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = 256;
  bump.height = 256;
  const bctx = bump.getContext('2d')!;

  ctx.fillStyle = '#2c3842';
  ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#1e1e1e';
  bctx.fillRect(0, 0, 256, 256);

  for (let r = 0; r < 10; r++) {
    const y = r * 25.6;
    const offset = (r % 2) * 16;
    for (let c = -1; c < 9; c++) {
      const x = c * 32 + offset;
      const shade = 58 + ((r * 17 + c * 11) % 16);
      ctx.fillStyle = `rgb(${shade}, ${shade + 10}, ${shade + 21})`;
      ctx.fillRect(x + 1, y + 1, 30, 23);

      // Slate overlap shadow lip
      ctx.fillStyle = 'rgba(18,26,34,0.34)';
      ctx.fillRect(x + 1, y + 21.5, 30, 2.5);

      // Shingle ramp gradient on bump map
      const grad = bctx.createLinearGradient(0, y + 1, 0, y + 24);
      grad.addColorStop(0, '#808080');
      grad.addColorStop(1, '#e6e6e6');
      bctx.fillStyle = grad;
      bctx.fillRect(x + 1.5, y + 1.5, 29, 22);
    }
  }
  return { albedo, bump };
}

function makeGrassCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#538a4b';
  ctx.fillRect(0, 0, 256, 256);

  // Soft meadow patches
  for (let i = 0; i < 420; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    const w = 8 + (i % 12);
    const h = 6 + (i % 9);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(116, 174, 90, 0.24)' : 'rgba(50, 98, 48, 0.22)';
    ctx.fillRect(x, y, w, h);
  }
  // Crisp grass blade flecks for richer close-range ground texture
  for (let i = 0; i < 520; i++) {
    const x = (i * 89 + 17) % 256;
    const y = (i * 131 + 31) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(142, 194, 108, 0.26)' : 'rgba(42, 82, 42, 0.22)';
    ctx.fillRect(x, y, 2, 5);
  }
  return canvas;
}

function makeWaterRippleCanvases(): { albedo: HTMLCanvasElement; bump: HTMLCanvasElement } {
  const albedo = document.createElement('canvas');
  albedo.width = 256;
  albedo.height = 256;
  const ctx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = 256;
  bump.height = 256;
  const bctx = bump.getContext('2d')!;

  // Rich Cantabrian emerald-teal base
  ctx.fillStyle = '#2c93a8';
  ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#7c7c7c';
  bctx.fillRect(0, 0, 256, 256);

  // Seamless periodic flowing wave bands & sunlit foam ribbons
  for (let i = 0; i < 28; i++) {
    const y = (i / 28) * 256;
    const amp = 6 + (i % 4) * 3;
    const phase = i * 0.7;

    ctx.strokeStyle = i % 3 === 0 ? 'rgba(190, 245, 255, 0.24)' : 'rgba(20, 92, 114, 0.22)';
    ctx.lineWidth = i % 3 === 0 ? 2.2 : 4.2;
    ctx.beginPath();
    for (let x = 0; x <= 256; x += 16) {
      const waveY = (y + Math.sin((x / 256) * Math.PI * 4 + phase) * amp + 256) % 256;
      if (x === 0) ctx.moveTo(x, waveY);
      else ctx.lineTo(x, waveY);
    }
    ctx.stroke();

    bctx.strokeStyle = i % 2 === 0 ? 'rgba(235, 235, 235, 0.42)' : 'rgba(40, 40, 40, 0.36)';
    bctx.lineWidth = 5;
    bctx.beginPath();
    for (let x = 0; x <= 256; x += 16) {
      const waveY = (y + Math.sin((x / 256) * Math.PI * 4 + phase) * amp + 256) % 256;
      if (x === 0) bctx.moveTo(x, waveY);
      else bctx.lineTo(x, waveY);
    }
    bctx.stroke();
  }

  // Soft caustic shimmer highlights (wrapped seamlessly)
  for (let i = 0; i < 42; i++) {
    const cx = (i * 61) % 256;
    const cy = (i * 107) % 256;
    const rx = 10 + (i % 12);
    const ry = 4 + (i % 5);
    ctx.fillStyle = 'rgba(220, 250, 255, 0.16)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = 'rgba(245, 245, 245, 0.25)';
    bctx.beginPath();
    bctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    bctx.fill();
  }

  return { albedo, bump };
}

function makeContactShadowCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(12, 20, 24, 0.54)');
  grad.addColorStop(0.55, 'rgba(12, 20, 24, 0.24)');
  grad.addColorStop(1, 'rgba(12, 20, 24, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return canvas;
}

export function createProceduralTextureSet(maxAnisotropy = 4): ProceduralTextureSet {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));

  const limestonePair = makeLimestoneCanvases();
  const limestone = configureTexture(limestonePair.albedo, 3, 2, aniso, false);
  const limestoneBump = configureTexture(limestonePair.bump, 3, 2, aniso, true);

  const timberPair = makeTimberCanvases();
  const timber = configureTexture(timberPair.albedo, 2, 2, aniso, false);
  const timberBump = configureTexture(timberPair.bump, 2, 2, aniso, true);

  const plazaPair = makePlazaStoneCanvases();
  const plazaStone = configureTexture(plazaPair.albedo, 6, 6, aniso, false);
  const plazaStoneBump = configureTexture(plazaPair.bump, 6, 6, aniso, true);

  const slatePair = makeSlateRoofCanvases();
  const slateRoof = configureTexture(slatePair.albedo, 4, 3, aniso, false);
  const slateRoofBump = configureTexture(slatePair.bump, 4, 3, aniso, true);

  const grass = configureTexture(makeGrassCanvas(), 24, 24, aniso, false);

  const waterPair = makeWaterRippleCanvases();
  const waterRipple = configureTexture(waterPair.albedo, 1, 1, aniso, false);
  const waterRippleBump = configureTexture(waterPair.bump, 1, 1, aniso, true);

  const contactShadow = new THREE.CanvasTexture(makeContactShadowCanvas());
  contactShadow.colorSpace = THREE.SRGBColorSpace;
  contactShadow.needsUpdate = true;

  return {
    limestone,
    limestoneBump,
    timber,
    timberBump,
    plazaStone,
    plazaStoneBump,
    slateRoof,
    slateRoofBump,
    grass,
    waterRipple,
    waterRippleBump,
    contactShadow,
    dispose: () => {
      limestone.dispose();
      limestoneBump.dispose();
      timber.dispose();
      timberBump.dispose();
      plazaStone.dispose();
      plazaStoneBump.dispose();
      slateRoof.dispose();
      slateRoofBump.dispose();
      grass.dispose();
      waterRipple.dispose();
      waterRippleBump.dispose();
      contactShadow.dispose();
    },
  };
}

/**
 * Generates a sharp architectural sign texture (e.g., academy fascia signs or plaques)
 * with SRGBColorSpace and anisotropy so typography stays crisp at grazing angles.
 */
export function createSignTexture(
  title: string,
  subtitle: string,
  accentHex: string,
  anisotropy = 4
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  // Painted board: large dark letters on cream stay readable from the far end of a trail
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 1024, 320);
  ctx.fillStyle = '#fff6de';
  ctx.beginPath();
  ctx.roundRect(22, 22, 980, 276, 34);
  ctx.fill();

  ctx.fillStyle = '#143047';
  ctx.font = '700 132px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 512, subtitle ? 132 : 164, 930);

  if (subtitle) {
    ctx.fillStyle = '#4a6172';
    ctx.font = '800 54px Nunito, sans-serif';
    ctx.fillText(subtitle, 512, 238, 930);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}
