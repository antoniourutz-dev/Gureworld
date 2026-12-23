import { fitTextLines } from './layout';
import type {
  DocumentBackground,
  DrawStrokeItem,
  EnvironmentEffects,
  MagicStrokeItem,
  PhotoItem,
  ShapeItem,
  SnowglobeConfig,
  SurpriseGiftConfig,
  TextItem,
} from '../types/document';
import { mulberry32, samplePolylineAtIntervals } from './animationEngine';

// ==================================================
// BACKGROUND & PAPER / CRAFT TEXTURES
// ==================================================

export function drawBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bg: DocumentBackground,
  transparent = false
) {
  if (transparent) {
    ctx.clearRect(0, 0, width, height);
    return;
  }

  ctx.save();
  if (bg.kind === 'solid') {
    ctx.fillStyle = bg.color;
    ctx.fillRect(0, 0, width, height);
  } else if (bg.kind === 'radial') {
    const grad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      width * 0.06,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.72
    );
    grad.addColorStop(0, bg.color);
    grad.addColorStop(1, bg.color2 || bg.color);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else {
    const rad = ((bg.angle || 145) * Math.PI) / 180;
    const cx = width / 2;
    const cy = height / 2;
    const len = Math.hypot(width, height) / 2;
    const grad = ctx.createLinearGradient(
      cx - Math.cos(rad) * len,
      cy - Math.sin(rad) * len,
      cx + Math.cos(rad) * len,
      cy + Math.sin(rad) * len
    );
    grad.addColorStop(0, bg.color);
    grad.addColorStop(1, bg.color2 || bg.color);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // Procedural subtle textures (CORS-free, deterministic)
  if (bg.texture !== 'none' && bg.textureOpacity > 0) {
    ctx.globalAlpha = bg.textureOpacity;
    const rng = mulberry32(1337);
    if (bg.texture === 'paper' || bg.texture === 'felt') {
      const count = bg.texture === 'felt' ? 900 : 450;
      for (let i = 0; i < count; i++) {
        const x = rng() * width;
        const y = rng() * height;
        const r = 0.6 + rng() * (bg.texture === 'felt' ? 2.2 : 1.4);
        ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.14)';
        ctx.fillRect(x, y, r, r * (bg.texture === 'felt' ? 3.5 : 1));
      }
    } else if (bg.texture === 'linen') {
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 14) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 14) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    } else if (bg.texture === 'wood') {
      ctx.strokeStyle = 'rgba(80,45,15,0.22)';
      ctx.lineWidth = 2;
      for (let y = 0; y < height; y += 18) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= width; x += 60) {
          ctx.lineTo(x, y + Math.sin(x * 0.01 + y * 0.05) * 4);
        }
        ctx.stroke();
      }
    } else if (bg.texture === 'stars') {
      for (let i = 0; i < 160; i++) {
        const x = rng() * width;
        const y = rng() * height * 0.78;
        const r = 0.7 + rng() * 2.1;
        ctx.fillStyle = i % 5 === 0 ? '#F7E3A3' : '#FFFFFF';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (bg.texture === 'nordic') {
      ctx.strokeStyle = 'rgba(185,28,46,0.18)';
      ctx.lineWidth = 2;
      for (let x = 30; x < width; x += 80) {
        for (const y of [32, height - 32]) {
          ctx.beginPath();
          ctx.moveTo(x, y - 10);
          ctx.lineTo(x + 10, y);
          ctx.lineTo(x, y + 10);
          ctx.lineTo(x - 10, y);
          ctx.closePath();
          ctx.stroke();
        }
      }
    }
  }
  ctx.restore();
}

// ==================================================
// DRAWING ENGINE (8 REAL TEXTURED TOOLS + SYMMETRY)
// ==================================================

export function drawStrokePrimitive(
  ctx: CanvasRenderingContext2D,
  item: DrawStrokeItem,
  canvasWidth: number
) {
  if (!item.points || item.points.length < 2) return;

  const renderSinglePath = (pts: number[]) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const baseSize = Math.max(1, item.size);
    const rng = mulberry32(Math.abs(Math.floor(pts[0] * 10 + pts[1] * 7)) + 19);

    if (item.tool === 'eraser') {
      ctx.strokeStyle = '#FAF7F0';
      ctx.lineWidth = baseSize * 1.4;
      traceSmoothPath(ctx, pts, item.smoothing);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (item.tool === 'watercolor') {
      // Soft layered wet edges
      for (let layer = 0; layer < 3; layer++) {
        ctx.strokeStyle = item.color;
        ctx.globalAlpha = (item.opacity ?? 1) * (0.18 - layer * 0.04);
        ctx.lineWidth = baseSize * (1.5 + layer * 0.45);
        ctx.shadowColor = item.color;
        ctx.shadowBlur = baseSize * 0.6;
        traceSmoothPath(ctx, pts, Math.max(0.6, item.smoothing));
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (item.tool === 'airbrush') {
      const samples = samplePolylineAtIntervals(pts, Math.max(3, baseSize * 0.25));
      ctx.fillStyle = item.color;
      for (const s of samples) {
        const dots = Math.max(8, Math.round(baseSize * 1.2));
        for (let k = 0; k < dots; k++) {
          const ang = rng() * Math.PI * 2;
          const dist = Math.sqrt(rng()) * baseSize * 1.1;
          ctx.globalAlpha = (item.opacity ?? 1) * (0.28 * (1 - dist / (baseSize * 1.2)));
          ctx.fillRect(s.x + Math.cos(ang) * dist, s.y + Math.sin(ang) * dist, 1.8, 1.8);
        }
      }
      ctx.restore();
      return;
    }

    if (item.tool === 'crayon' || item.tool === 'chalk') {
      const samples = samplePolylineAtIntervals(pts, Math.max(2, baseSize * 0.2));
      ctx.fillStyle = item.color;
      const grain = item.tool === 'chalk' ? 0.55 : 0.78;
      for (const s of samples) {
        const specks = Math.max(6, Math.round(baseSize * (1 + item.texture)));
        for (let k = 0; k < specks; k++) {
          const ox = (rng() - 0.5) * baseSize * 1.1;
          const oy = (rng() - 0.5) * baseSize * 1.1;
          ctx.globalAlpha = (item.opacity ?? 1) * grain * (0.4 + rng() * 0.6);
          ctx.fillRect(s.x + ox, s.y + oy, 2.2, 2.2);
        }
      }
      ctx.restore();
      return;
    }

    if (item.tool === 'calligraphy') {
      const samples = samplePolylineAtIntervals(pts, 2.5);
      ctx.fillStyle = item.color;
      const nibAngle = -Math.PI / 4;
      for (const s of samples) {
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(nibAngle);
        ctx.fillRect(-baseSize * 0.65, -baseSize * 0.18, baseSize * 1.3, baseSize * 0.36);
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    // Pencil & Marker (supports pressure variation if recorded)
    ctx.strokeStyle = item.color;
    if (item.tool === 'marker') {
      ctx.globalAlpha = (item.opacity ?? 1) * 0.75;
      ctx.lineWidth = baseSize * 1.35;
      traceSmoothPath(ctx, pts, item.smoothing);
      ctx.stroke();
    } else {
      // Pencil with subtle graphite texture
      ctx.lineWidth = Math.max(1, baseSize * 0.65);
      traceSmoothPath(ctx, pts, item.smoothing);
      ctx.stroke();
      if (item.texture > 0.2) {
        ctx.globalAlpha = (item.opacity ?? 1) * 0.35;
        ctx.setLineDash([2, 3]);
        ctx.lineWidth = Math.max(1, baseSize * 0.85);
        traceSmoothPath(ctx, pts, item.smoothing);
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  renderSinglePath(item.points);

  if (item.symmetric) {
    const mirrored: number[] = [];
    for (let i = 0; i < item.points.length; i += 2) {
      mirrored.push(canvasWidth - item.points[i], item.points[i + 1]);
    }
    renderSinglePath(mirrored);
  }
}

function traceSmoothPath(ctx: CanvasRenderingContext2D, pts: number[], smoothing: number) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  if (pts.length === 2) {
    ctx.lineTo(pts[0] + 0.5, pts[1] + 0.5);
    return;
  }
  if (smoothing <= 0.1 || pts.length < 6) {
    for (let i = 2; i < pts.length; i += 2) {
      ctx.lineTo(pts[i], pts[i + 1]);
    }
    return;
  }
  for (let i = 2; i < pts.length - 2; i += 2) {
    const xc = (pts[i] + pts[i + 2]) / 2;
    const yc = (pts[i + 1] + pts[i + 3]) / 2;
    ctx.quadraticCurveTo(pts[i], pts[i + 1], xc, yc);
  }
  ctx.lineTo(pts[pts.length - 2], pts[pts.length - 1]);
}

// ==================================================
// MAGIC BRUSHES (ALL 15 PROCEDURAL PATH BRUSHES)
// ==================================================

export function drawMagicStrokePrimitive(
  ctx: CanvasRenderingContext2D,
  item: MagicStrokeItem,
  timeSec: number,
  globalLightsOn = true
) {
  const pts = item.points;
  if (!pts || pts.length < 4) return;
  const rng = mulberry32(item.seed || 42);
  const sz = Math.max(6, item.size || 16);
  const density = Math.max(0.3, item.density || 1);
  const lightsLit = item.lightsOn && globalLightsOn;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (item.brush) {
    case 'garland': {
      // Curved dark green wire cable
      ctx.strokeStyle = '#18382B';
      ctx.lineWidth = Math.max(2.5, sz * 0.22);
      traceSmoothPath(ctx, pts, 0.8);
      ctx.stroke();

      // Evenly spaced bulbs along the curved cable that twinkle & glow!
      const spacing = Math.max(24, (sz * 2.8) / density);
      const samples = samplePolylineAtIntervals(pts, spacing);
      const bulbPalette = [item.color || '#F7D070', item.secondaryColor || '#E04850', '#6EE7B7', '#93C5FD'];

      samples.forEach((s, idx) => {
        const bulbColor = bulbPalette[idx % bulbPalette.length];
        const blinkPhase = timeSec * (item.blinkSpeed || 1.4) * Math.PI * 2 + idx * 1.1;
        const glowAmt = lightsLit ? 0.55 + 0.45 * Math.sin(blinkPhase) : 0.12;
        const hangAngle = s.angle + Math.PI / 2;
        const bx = s.x + Math.cos(hangAngle) * (sz * 0.55);
        const by = s.y + Math.sin(hangAngle) * (sz * 0.55);

        // Socket
        ctx.fillStyle = '#2B3A33';
        ctx.beginPath();
        ctx.arc(s.x + Math.cos(hangAngle) * (sz * 0.2), s.y + Math.sin(hangAngle) * (sz * 0.2), sz * 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Radial warm glow when lit
        if (lightsLit) {
          const glowR = sz * (1.2 + glowAmt * 0.9);
          const grad = ctx.createRadialGradient(bx, by, 1, bx, by, glowR);
          grad.addColorStop(0, bulbColor);
          grad.addColorStop(0.45, `${bulbColor}66`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(bx, by, glowR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Bulb glass body
        ctx.fillStyle = lightsLit ? bulbColor : '#6B7280';
        ctx.beginPath();
        ctx.ellipse(bx, by, sz * 0.34, sz * 0.48, s.angle, 0, Math.PI * 2);
        ctx.fill();

        // Specular highlight
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.arc(bx - sz * 0.1, by - sz * 0.12, sz * 0.12, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 'snow': {
      // Fluffy accumulated snow banks along path
      const samples = samplePolylineAtIntervals(pts, Math.max(6, sz * 0.45 / density));
      for (const s of samples) {
        const r = sz * (0.65 + rng() * 0.55);
        ctx.fillStyle = '#DCEBF5';
        ctx.beginPath();
        ctx.arc(s.x, s.y + 3, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(s.x + (rng() - 0.5) * 4, s.y - 1, r * 0.92, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'glitter': {
      const samples = samplePolylineAtIntervals(pts, Math.max(5, sz * 0.4 / density));
      const palette = [item.color || '#DFC075', '#FFF7D6', item.secondaryColor || '#F472B6', '#FFFFFF'];
      samples.forEach((s, idx) => {
        for (let k = 0; k < 5; k++) {
          const ox = (rng() - 0.5) * sz * 2.2;
          const oy = (rng() - 0.5) * sz * 2.2;
          const sparkle = 0.45 + 0.55 * Math.sin(timeSec * 5 + idx + k * 2.1);
          const r = (1.5 + rng() * 3.5) * (0.7 + sparkle * 0.5);
          ctx.fillStyle = palette[(idx + k) % palette.length];
          ctx.globalAlpha = sparkle;
          drawMiniFourPointStar(ctx, s.x + ox, s.y + oy, r * 1.6);
        }
      });
      break;
    }

    case 'stars': {
      const samples = samplePolylineAtIntervals(pts, Math.max(18, sz * 1.8 / density));
      samples.forEach((s, idx) => {
        const r = sz * (0.5 + rng() * 0.55);
        const rot = rng() * Math.PI * 2 + timeSec * 0.35;
        ctx.fillStyle = idx % 2 === 0 ? item.color || '#E8C56B' : item.secondaryColor || '#FFF4CC';
        drawFivePointStar(ctx, s.x + (rng() - 0.5) * sz * 0.7, s.y + (rng() - 0.5) * sz * 0.7, r, rot);
      });
      break;
    }

    case 'snowflakes': {
      const samples = samplePolylineAtIntervals(pts, Math.max(22, sz * 2.1 / density));
      samples.forEach((s) => {
        const r = sz * (0.55 + rng() * 0.55);
        drawMiniSnowflake(
          ctx,
          s.x + (rng() - 0.5) * sz * 0.9,
          s.y + (rng() - 0.5) * sz * 0.9,
          r,
          item.color || '#FFFFFF',
          rng() * Math.PI
        );
      });
      break;
    }

    case 'tinsel': {
      const samples = samplePolylineAtIntervals(pts, Math.max(4, sz * 0.25 / density));
      for (const s of samples) {
        const count = 4;
        for (let k = 0; k < count; k++) {
          const ang = s.angle + (rng() - 0.5) * Math.PI * 1.6;
          const len = sz * (0.7 + rng() * 0.8);
          ctx.strokeStyle = rng() > 0.35 ? item.color || '#DFC075' : '#FFF7D6';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x + Math.cos(ang) * len, s.y + Math.sin(ang) * len);
          ctx.stroke();
        }
      }
      break;
    }

    case 'ice': {
      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = sz * 0.55;
      ctx.shadowColor = '#7DD3FC';
      ctx.shadowBlur = 10;
      traceSmoothPath(ctx, pts, 0.7);
      ctx.stroke();
      const samples = samplePolylineAtIntervals(pts, Math.max(14, sz * 1.1 / density));
      for (const s of samples) {
        const icicleLen = sz * (0.8 + rng() * 1.6);
        ctx.fillStyle = 'rgba(224,242,254,0.88)';
        ctx.beginPath();
        ctx.moveTo(s.x - sz * 0.22, s.y);
        ctx.lineTo(s.x + sz * 0.22, s.y);
        ctx.lineTo(s.x, s.y + icicleLen);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'gold': {
      const grad = ctx.createLinearGradient(pts[0], pts[1], pts[pts.length - 2], pts[pts.length - 1]);
      grad.addColorStop(0, '#9E7423');
      grad.addColorStop(0.35, '#F6DF96');
      grad.addColorStop(0.55, '#C9A24D');
      grad.addColorStop(0.8, '#FFF0B8');
      grad.addColorStop(1, '#8F671B');
      ctx.strokeStyle = grad;
      ctx.lineWidth = sz * 0.8;
      ctx.shadowColor = 'rgba(201,162,77,0.45)';
      ctx.shadowBlur = 8;
      traceSmoothPath(ctx, pts, 0.75);
      ctx.stroke();
      break;
    }

    case 'neon': {
      const neonCol = item.color || '#5EEAD4';
      ctx.strokeStyle = neonCol;
      ctx.lineWidth = sz * 0.9;
      ctx.globalAlpha = 0.35;
      ctx.shadowColor = neonCol;
      ctx.shadowBlur = sz * 1.4;
      traceSmoothPath(ctx, pts, 0.7);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(2, sz * 0.28);
      traceSmoothPath(ctx, pts, 0.7);
      ctx.stroke();
      break;
    }

    case 'footprints': {
      const samples = samplePolylineAtIntervals(pts, Math.max(24, sz * 1.9 / density));
      samples.forEach((s, idx) => {
        const side = idx % 2 === 0 ? 1 : -1;
        const perp = s.angle + Math.PI / 2;
        const fx = s.x + Math.cos(perp) * sz * 0.45 * side;
        const fy = s.y + Math.sin(perp) * sz * 0.45 * side;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(s.angle);
        ctx.fillStyle = item.color || 'rgba(130, 165, 190, 0.65)';
        ctx.beginPath();
        ctx.ellipse(sz * 0.25, 0, sz * 0.36, sz * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-sz * 0.22, 0, sz * 0.2, sz * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      break;
    }

    case 'pineForest': {
      const samples = samplePolylineAtIntervals(pts, Math.max(26, sz * 2.2 / density));
      for (const s of samples) {
        const h = sz * (1.8 + rng() * 1.2);
        const w = h * 0.65;
        ctx.fillStyle = '#5C3A21';
        ctx.fillRect(s.x - w * 0.08, s.y, w * 0.16, h * 0.22);
        ctx.fillStyle = rng() > 0.5 ? '#16523B' : '#0E3828';
        ctx.beginPath();
        ctx.moveTo(s.x, s.y - h);
        ctx.lineTo(s.x + w * 0.5, s.y);
        ctx.lineTo(s.x - w * 0.5, s.y);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(s.x, s.y - h);
        ctx.lineTo(s.x + w * 0.18, s.y - h * 0.65);
        ctx.lineTo(s.x - w * 0.18, s.y - h * 0.65);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'gifts': {
      const samples = samplePolylineAtIntervals(pts, Math.max(30, sz * 2.4 / density));
      const boxColors = ['#B91C2E', '#19543E', '#1B3A5C', '#C9A24D'];
      samples.forEach((s, idx) => {
        const gsz = sz * (1.0 + rng() * 0.45);
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate((rng() - 0.5) * 0.45);
        ctx.fillStyle = boxColors[idx % boxColors.length];
        ctx.fillRect(-gsz / 2, -gsz / 2, gsz, gsz);
        ctx.fillStyle = '#DFC075';
        ctx.fillRect(-gsz * 0.12, -gsz / 2, gsz * 0.24, gsz);
        ctx.fillRect(-gsz / 2, -gsz * 0.12, gsz, gsz * 0.24);
        ctx.restore();
      });
      break;
    }

    case 'candies': {
      const samples = samplePolylineAtIntervals(pts, Math.max(24, sz * 1.9 / density));
      for (const s of samples) {
        const r = sz * (0.45 + rng() * 0.3);
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(rng() * Math.PI);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#C82333';
        ctx.lineWidth = r * 0.45;
        ctx.setLineDash([r * 0.6, r * 0.6]);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'constellations': {
      const samples = samplePolylineAtIntervals(pts, Math.max(46, sz * 3.4 / density));
      ctx.strokeStyle = item.color || 'rgba(223, 192, 117, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      samples.forEach((s, idx) => {
        const jx = s.x + (rng() - 0.5) * sz * 1.2;
        const jy = s.y + (rng() - 0.5) * sz * 1.2;
        if (idx === 0) ctx.moveTo(jx, jy);
        else ctx.lineTo(jx, jy);
        ctx.save();
        ctx.fillStyle = '#FFF6D6';
        drawMiniFourPointStar(ctx, jx, jy, sz * (0.35 + rng() * 0.35));
        ctx.restore();
      });
      ctx.stroke();
      break;
    }

    case 'magicDust': {
      const samples = samplePolylineAtIntervals(pts, Math.max(7, sz * 0.5 / density));
      samples.forEach((s, idx) => {
        for (let k = 0; k < 4; k++) {
          const drift = Math.sin(timeSec * 2.5 + idx + k) * 5;
          const ox = (rng() - 0.5) * sz * 2.4 + drift;
          const oy = (rng() - 0.5) * sz * 2.4 - Math.cos(timeSec * 2 + k) * 4;
          const r = 1.2 + rng() * 3.2;
          ctx.fillStyle = k % 2 === 0 ? '#DFC075' : '#A7F3D0';
          ctx.globalAlpha = 0.45 + 0.5 * Math.sin(timeSec * 4 + idx + k);
          ctx.beginPath();
          ctx.arc(s.x + ox, s.y + oy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      break;
    }
  }
  ctx.restore();
}

function drawMiniFourPointStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx, cy, cx + r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + r);
  ctx.quadraticCurveTo(cx, cy, cx - r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - r);
  ctx.fill();
}

function drawFivePointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  rotation: number
) {
  const innerR = outerR * 0.44;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMiniSnowflake(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
  rot: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.2, r * 0.14);
  for (let i = 0; i < 3; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();
  }
  ctx.restore();
}

// ==================================================
// SHAPES & CRAFT MATERIALS
// ==================================================

export function drawShapePrimitive(ctx: CanvasRenderingContext2D, item: ShapeItem) {
  const { width: w, height: h } = item;
  ctx.save();

  ctx.beginPath();
  switch (item.shapeKind) {
    case 'circle':
      ctx.ellipse(w / 2, h / 2, Math.max(1, w / 2), Math.max(1, h / 2), 0, 0, Math.PI * 2);
      break;
    case 'star': {
      const cx = w / 2;
      const cy = h / 2;
      const outer = Math.min(w, h) / 2;
      const inner = outer * 0.45;
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        else ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      ctx.closePath();
      break;
    }
    case 'polygon': {
      const sides = Math.max(3, item.sides || 6);
      const cx = w / 2;
      const cy = h / 2;
      const r = Math.min(w, h) / 2;
      for (let i = 0; i < sides; i++) {
        const a = (i * Math.PI * 2) / sides - Math.PI / 2;
        if (i === 0) ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        else ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      ctx.closePath();
      break;
    }
    case 'heart': {
      ctx.moveTo(w * 0.5, h * 0.88);
      ctx.bezierCurveTo(w * 0.1, h * 0.62, 0, h * 0.25, w * 0.28, h * 0.14);
      ctx.bezierCurveTo(w * 0.42, h * 0.08, w * 0.5, h * 0.24, w * 0.5, h * 0.32);
      ctx.bezierCurveTo(w * 0.5, h * 0.24, w * 0.58, h * 0.08, w * 0.72, h * 0.14);
      ctx.bezierCurveTo(w, h * 0.25, w * 0.9, h * 0.62, w * 0.5, h * 0.88);
      ctx.closePath();
      break;
    }
    case 'line': {
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      break;
    }
    case 'curve': {
      ctx.moveTo(0, h * 0.8);
      ctx.quadraticCurveTo(w * 0.5, -h * 0.2, w, h * 0.8);
      break;
    }
    case 'banner': {
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w - 22, h / 2);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.lineTo(22, h / 2);
      ctx.closePath();
      break;
    }
    default: {
      const r = Math.min(item.cornerRadius || 0, w / 2, h / 2);
      ctx.roundRect(0, 0, w, h, r);
      break;
    }
  }

  if (item.shapeKind !== 'line' && item.shapeKind !== 'curve') {
    ctx.fillStyle = item.fill;
    ctx.fill();

    // Craft material textures clipped inside shape
    if (item.craftMaterial && item.craftMaterial !== 'none') {
      ctx.save();
      ctx.clip();
      if (item.craftMaterial === 'felt') {
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([7, 6]);
        ctx.strokeRect(8, 8, Math.max(2, w - 16), Math.max(2, h - 16));
      } else if (item.craftMaterial === 'wood') {
        ctx.strokeStyle = 'rgba(90,50,20,0.22)';
        ctx.lineWidth = 2;
        for (let y = 8; y < h; y += 12) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.bezierCurveTo(w * 0.33, y + 4, w * 0.66, y - 4, w, y);
          ctx.stroke();
        }
      } else if (item.craftMaterial === 'cotton') {
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.shadowColor = 'rgba(180,200,220,0.5)';
        ctx.shadowBlur = 12;
        ctx.fill();
      } else if (item.craftMaterial === 'cardstock' || item.craftMaterial === 'paper') {
        ctx.strokeStyle = 'rgba(0,0,0,0.06)';
        ctx.lineWidth = 2;
        ctx.strokeRect(2, 2, w - 4, h - 4);
      }
      ctx.restore();
    }
  }

  if ((item.strokeWidth > 0 && item.stroke !== 'transparent') || item.shapeKind === 'line' || item.shapeKind === 'curve') {
    ctx.strokeStyle = item.stroke === 'transparent' ? item.fill : item.stroke;
    ctx.lineWidth = Math.max(item.shapeKind === 'line' || item.shapeKind === 'curve' ? 4 : 0, item.strokeWidth);
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  if (item.photoSlot) {
    // A picture icon marks each empty frame, independently of the UI language.
    const size = Math.min(w, h) / 4;
    ctx.translate(w / 2, h / 2);
    ctx.scale(size / 32, size / 32);
    ctx.strokeStyle = '#67877c';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.roundRect(-15, -12, 30, 24, 4);
    ctx.moveTo(-14, 8);
    ctx.lineTo(-5, -1);
    ctx.lineTo(1, 5);
    ctx.lineTo(6, 0);
    ctx.lineTo(14, 8);
    ctx.stroke();
    ctx.fillStyle = '#67877c';
    ctx.beginPath();
    ctx.arc(5, -6, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ==================================================
// TEXT PRIMITIVE (CURVED, GOLD FOIL, GRADIENT, EMBOSS, NEON, TYPEWRITER)
// ==================================================

export function drawTextPrimitive(
  ctx: CanvasRenderingContext2D,
  item: TextItem,
  typewriterRatio = 1
) {
  const rawText = item.text || '';
  const visibleChars = Math.max(0, Math.round(rawText.length * typewriterRatio));
  const textToDraw = rawText.slice(0, visibleChars);
  if (!textToDraw) return;

  ctx.save();
  ctx.font = `${item.fontStyle || 'normal'} ${item.fontWeight || '700'} ${item.fontSize}px "${item.fontFamily}", serif`;
  ctx.textBaseline = 'middle';

  let fillStyle: string | CanvasGradient = item.fill;
  if (item.textEffect === 'gold') {
    const grad = ctx.createLinearGradient(0, 0, item.width, item.height);
    grad.addColorStop(0, '#9E7423');
    grad.addColorStop(0.28, '#F6E19C');
    grad.addColorStop(0.5, '#C9A24D');
    grad.addColorStop(0.75, '#FFF2C2');
    grad.addColorStop(1, '#9E7423');
    fillStyle = grad;
  } else if (item.textEffect === 'gradient') {
    const grad = ctx.createLinearGradient(0, 0, item.width, 0);
    grad.addColorStop(0, item.fill);
    grad.addColorStop(1, item.gradientTo || '#DFC075');
    fillStyle = grad;
  }

  if (item.textEffect === 'neon') {
    ctx.shadowColor = item.fill;
    ctx.shadowBlur = 22;
  } else if (item.textEffect === 'emboss') {
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 2;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 3;
  }

  // Curved text rendering
  if (Math.abs(item.curveRadius) > 20) {
    const singleLine = textToDraw.replace(/\n/g, ' ');
    const radius = Math.abs(item.curveRadius);
    const upward = item.curveRadius > 0;
    const cx = item.width / 2;
    const cy = upward ? item.height * 0.5 + radius : item.height * 0.5 - radius;
    const chars = Array.from(singleLine);
    const charWidths = chars.map((ch) => ctx.measureText(ch).width + (item.letterSpacing || 0));
    const totalW = charWidths.reduce((a, b) => a + b, 0);
    const totalAngle = totalW / radius;
    let currentAngle = -totalAngle / 2;

    chars.forEach((ch, idx) => {
      const cw = charWidths[idx];
      const charAngle = currentAngle + cw / (2 * radius);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(upward ? charAngle : -charAngle);
      ctx.translate(0, upward ? -radius : radius);
      ctx.textAlign = 'center';
      if (item.strokeWidth > 0) {
        ctx.strokeStyle = item.strokeColor;
        ctx.lineWidth = item.strokeWidth;
        ctx.strokeText(ch, 0, 0);
      }
      ctx.fillStyle = fillStyle;
      ctx.fillText(ch, 0, 0);
      ctx.restore();
      currentAngle += cw / radius;
    });
    ctx.restore();
    return;
  }

  // Standard multi-line text with alignment & letter-spacing
  const measure = (line: string) => Math.abs(item.letterSpacing) > 0.2
    ? Array.from(line).reduce((sum, ch) => sum + ctx.measureText(ch).width + item.letterSpacing, -item.letterSpacing)
    : ctx.measureText(line).width;
  // Measure the full text so the typewriter animation does not change size as it plays.
  const layout = fitTextLines(rawText, item, measure);
  let remaining = visibleChars;
  const lines = layout.lines.map(line => {
    const visible = line.slice(0, Math.max(0, remaining));
    remaining -= line.length + 1;
    return visible;
  });
  const lineStep = item.fontSize * (item.lineHeight || 1.2);
  const startY = item.height / 2 - ((lines.length - 1) * lineStep) / 2;
  ctx.textAlign = item.align || 'center';
  const anchorX = item.align === 'left' ? 0 : item.align === 'right' ? item.width : item.width / 2;

  ctx.translate(anchorX, item.height / 2);
  ctx.scale(layout.scale, layout.scale);
  ctx.translate(-anchorX, -item.height / 2);

  lines.forEach((line, idx) => {
    const ly = startY + idx * lineStep;
    if (item.letterSpacing && Math.abs(item.letterSpacing) > 0.2) {
      drawSpacedLine(ctx, line, anchorX, ly, item.align, item.letterSpacing, fillStyle, item.strokeColor, item.strokeWidth);
    } else {
      if (item.strokeWidth > 0) {
        ctx.strokeStyle = item.strokeColor;
        ctx.lineWidth = item.strokeWidth;
        ctx.lineJoin = 'round';
        ctx.strokeText(line, anchorX, ly);
      }
      ctx.fillStyle = fillStyle;
      ctx.fillText(line, anchorX, ly);
    }
  });

  ctx.restore();
}

function drawSpacedLine(
  ctx: CanvasRenderingContext2D,
  line: string,
  anchorX: number,
  y: number,
  align: 'left' | 'center' | 'right',
  spacing: number,
  fillStyle: string | CanvasGradient,
  strokeColor: string,
  strokeWidth: number
) {
  const chars = Array.from(line);
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * Math.max(0, chars.length - 1);
  let x = align === 'left' ? anchorX : align === 'right' ? anchorX - total : anchorX - total / 2;
  ctx.textAlign = 'left';
  chars.forEach((ch, idx) => {
    if (strokeWidth > 0) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeWidth;
      ctx.strokeText(ch, x, y);
    }
    ctx.fillStyle = fillStyle;
    ctx.fillText(ch, x, y);
    x += widths[idx] + spacing;
  });
}

// ==================================================
// PHOTO PRIMITIVE (MASKS, BAUBLE CAP, FILTERS, FRAMES)
// ==================================================

export function drawPhotoPrimitive(
  ctx: CanvasRenderingContext2D,
  item: PhotoItem,
  img: HTMLImageElement | undefined
) {
  const { width: w, height: h } = item;
  ctx.save();

  // Optional Christmas bauble hanger cap on top
  if (item.mask === 'bauble') {
    ctx.strokeStyle = item.baubleCapColor || '#DFC075';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w / 2, 10, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = item.baubleCapColor || '#DFC075';
    ctx.roundRect(w / 2 - 18, 16, 36, 16, 4);
    ctx.fill();
  }

  // Polaroid backing frame
  if (item.frameStyle === 'polaroid') {
    ctx.fillStyle = '#FAF8F4';
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    ctx.fillRect(-14, -14, w + 28, h + 58);
    ctx.shadowBlur = 0;
  }

  // Clip path for mask
  ctx.save();
  ctx.beginPath();
  const topOffset = item.mask === 'bauble' ? 28 : 0;
  const effH = h - topOffset;
  if (item.mask === 'circle' || item.mask === 'bauble') {
    const r = Math.min(w, effH) / 2;
    ctx.arc(w / 2, topOffset + effH / 2, r, 0, Math.PI * 2);
  } else if (item.mask === 'star') {
    const cx = w / 2;
    const cy = h / 2;
    const outer = Math.min(w, h) / 2;
    const inner = outer * 0.46;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      else ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    ctx.closePath();
  } else if (item.mask === 'heart') {
    ctx.moveTo(w * 0.5, h * 0.92);
    ctx.bezierCurveTo(w * 0.08, h * 0.65, 0, h * 0.25, w * 0.28, h * 0.12);
    ctx.bezierCurveTo(w * 0.42, h * 0.05, w * 0.5, h * 0.22, w * 0.5, h * 0.3);
    ctx.bezierCurveTo(w * 0.5, h * 0.22, w * 0.58, h * 0.05, w * 0.72, h * 0.12);
    ctx.bezierCurveTo(w, h * 0.25, w * 0.92, h * 0.65, w * 0.5, h * 0.92);
    ctx.closePath();
  } else if (item.mask === 'rounded') {
    ctx.roundRect(0, 0, w, h, 24);
  } else {
    ctx.rect(0, 0, w, h);
  }
  ctx.clip();

  if (img && img.complete && img.naturalWidth > 0) {
    const f = item.filters;
    const b = 100 + (f?.brightness || 0);
    const c = 100 + (f?.contrast || 0);
    const s = 100 + (f?.saturation || 0);
    const gs = f?.grayscale ? 100 : 0;
    const sep = f?.sepia ? 85 : 0;
    ctx.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%) grayscale(${gs}%) sepia(${sep}%)`;

    // Cover-fit + crop zoom & offset
    const zoom = Math.max(1, item.cropZoom || 1);
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const boxAspect = w / effH;
    let drawW = w * zoom;
    let drawH = effH * zoom;
    if (imgAspect > boxAspect) {
      drawW = drawH * imgAspect;
    } else {
      drawH = drawW / imgAspect;
    }
    const dx = (w - drawW) * (0.5 - (item.cropX || 0));
    const dy = topOffset + (effH - drawH) * (0.5 - (item.cropY || 0));
    ctx.drawImage(img, dx, dy, drawW, drawH);
    ctx.filter = 'none';
  } else {
    ctx.fillStyle = '#E5DFD3';
    ctx.fillRect(0, topOffset, w, effH);
  }

  // Glass highlight over bauble mask
  if (item.mask === 'bauble') {
    const grad = ctx.createRadialGradient(w * 0.35, topOffset + effH * 0.3, 4, w * 0.5, topOffset + effH * 0.5, Math.min(w, effH) * 0.55);
    grad.addColorStop(0, 'rgba(255,255,255,0.34)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.03)');
    grad.addColorStop(1, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, topOffset, w, effH);
  }
  ctx.restore();

  // Frame border stroke
  if (item.frameStyle === 'gold' || item.mask === 'bauble' || item.borderWidth > 0) {
    ctx.strokeStyle = item.frameColor || '#DFC075';
    ctx.lineWidth = Math.max(item.frameStyle === 'gold' ? 6 : 0, item.mask === 'bauble' ? 5 : 0, item.borderWidth || 0);
    ctx.beginPath();
    if (item.mask === 'circle' || item.mask === 'bauble') {
      ctx.arc(w / 2, topOffset + effH / 2, Math.min(w, effH) / 2, 0, Math.PI * 2);
    } else if (item.mask === 'rounded') {
      ctx.roundRect(0, 0, w, h, 24);
    } else if (item.mask === 'none') {
      ctx.rect(0, 0, w, h);
    }
    ctx.stroke();
  }

  ctx.restore();
}

// ==================================================
// ENVIRONMENTAL PARTICLES & ATMOSPHERE (DETERMINISTIC AT ANY timeSec)
// ==================================================

export function drawEnvironmentEffects(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  fx: EnvironmentEffects,
  timeSec: number,
  shakeBoost = 0
) {
  ctx.save();

  // Night mode tint
  if (fx.nightMode) {
    ctx.fillStyle = 'rgba(7, 16, 36, 0.22)';
    ctx.fillRect(0, 0, width, height);
  }

  // 1. Aurora Borealis
  if (fx.aurora > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let band = 0; band < 3; band++) {
      const yBase = height * (0.14 + band * 0.08);
      const grad = ctx.createLinearGradient(0, yBase - 90, 0, yBase + 130);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.45, band === 1 ? `rgba(110,231,183,${0.28 * fx.aurora})` : `rgba(56,189,248,${0.22 * fx.aurora})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, height * 0.55);
      for (let x = 0; x <= width; x += 40) {
        const wave = Math.sin(x * 0.0045 + timeSec * (0.6 + band * 0.25) + band * 2) * 48;
        ctx.lineTo(x, yBase + wave);
      }
      ctx.lineTo(width, height * 0.55);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Bokeh Warm Lights
  if (fx.bokehLights > 0.02 && fx.lightsOn) {
    const rng = mulberry32(2026);
    const count = Math.round(18 * fx.bokehLights);
    for (let i = 0; i < count; i++) {
      const x = rng() * width;
      const y = rng() * height;
      const r = 18 + rng() * 52;
      const pulse = 0.55 + 0.45 * Math.sin(timeSec * (1.2 + rng() * 1.5) + i);
      const col = i % 3 === 0 ? '247, 208, 112' : i % 3 === 1 ? '255, 240, 200' : '225, 95, 105';
      const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
      grad.addColorStop(0, `rgba(${col}, ${0.26 * pulse * fx.bokehLights})`);
      grad.addColorStop(1, `rgba(${col}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. Shooting Stars
  if (fx.shootingStars > 0.02) {
    const count = Math.max(1, Math.round(3 * fx.shootingStars));
    for (let i = 0; i < count; i++) {
      const cycle = (timeSec * 0.45 + i * 0.37) % 1;
      if (cycle < 0.42) {
        const p = cycle / 0.42;
        const sx = width * (0.15 + i * 0.28) + p * width * 0.42;
        const sy = height * (0.08 + i * 0.09) + p * height * 0.18;
        const tailLen = 95 * (1 - p * 0.4);
        const grad = ctx.createLinearGradient(sx, sy, sx - tailLen, sy - tailLen * 0.42);
        grad.addColorStop(0, 'rgba(255,250,220,0.95)');
        grad.addColorStop(1, 'rgba(255,250,220,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - tailLen, sy - tailLen * 0.42);
        ctx.stroke();
      }
    }
  }

  // 4. Chimney Smoke wisps
  if (fx.smoke > 0.02) {
    const count = Math.round(14 * fx.smoke);
    for (let i = 0; i < count; i++) {
      const p = (timeSec * 0.28 + i / count) % 1;
      const sx = width * 0.61 + Math.sin(p * 6 + i) * 24 + p * 45;
      const sy = height * 0.42 - p * 230;
      const r = 10 + p * 34;
      ctx.fillStyle = `rgba(235, 242, 248, ${(1 - p) * 0.32 * fx.smoke})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 5. Snow (with optional snowglobe shake agitation boost!)
  const effectiveSnow = Math.min(1.5, fx.snow + shakeBoost * 0.7);
  if (effectiveSnow > 0.02) {
    const rng = mulberry32(9001);
    const count = Math.round(115 * effectiveSnow);
    for (let i = 0; i < count; i++) {
      const x0 = rng() * width;
      const y0 = rng() * height;
      const speed = (38 + rng() * 75) * (1 + shakeBoost * 1.4);
      const radius = 1.6 + rng() * 3.8;
      const driftAmp = 18 + rng() * 32 + shakeBoost * 45;
      const y = (y0 + timeSec * speed) % (height + 20) - 10;
      const x = (x0 + Math.sin(timeSec * (1.2 + rng()) + i) * driftAmp + width) % width;
      ctx.fillStyle = `rgba(255,255,255,${0.48 + rng() * 0.46})`;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 6. Gold Particles & Magic Dust
  const sparkles = Math.max(fx.goldParticles, fx.magicDust);
  if (sparkles > 0.02) {
    const rng = mulberry32(7777);
    const count = Math.round(52 * sparkles);
    for (let i = 0; i < count; i++) {
      const x = (rng() * width + Math.sin(timeSec * 0.8 + i) * 28 + width) % width;
      const y = (rng() * height - timeSec * (18 + rng() * 24) + height * 10) % height;
      const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(timeSec * 4.5 + i * 1.7));
      const r = 1.8 + rng() * 3.6;
      ctx.fillStyle = fx.magicDust > fx.goldParticles && i % 2 === 0 ? `rgba(167,243,208,${tw})` : `rgba(235,198,108,${tw})`;
      drawMiniFourPointStar(ctx, x, y, r * 1.5);
    }
  }

  // 7. Confetti
  if (fx.confetti > 0.02) {
    const rng = mulberry32(4242);
    const colors = ['#D62839', '#DFC075', '#2D6A4F', '#FAF7F0', '#3A86FF'];
    const count = Math.round(55 * fx.confetti);
    for (let i = 0; i < count; i++) {
      const x0 = rng() * width;
      const y0 = rng() * height;
      const y = (y0 + timeSec * (65 + rng() * 85)) % (height + 20) - 10;
      const x = x0 + Math.sin(timeSec * 2.5 + i) * 26;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(timeSec * 3 + i);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(-5, -3, 10, 6);
      ctx.restore();
    }
  }

  // 8. Frost corner vignette
  if (fx.frost > 0.02) {
    const grad = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.34,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.65
    );
    grad.addColorStop(0, 'rgba(220,240,255,0)');
    grad.addColorStop(1, `rgba(225,244,255,${0.48 * fx.frost})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.restore();
}

// ==================================================
// WORKSHOP OVERLAYS: SNOWGLOBE DOME & SURPRISE GIFT REVEAL
// ==================================================

export function drawSnowglobeOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cfg: SnowglobeConfig,
  timeSec: number,
  shakeBoost: number
) {
  if (!cfg.enabled) return;
  const cx = width / 2;
  const cy = height * 0.44;
  const r = Math.min(width, height) * 0.35;

  ctx.save();

  // Snowy floor inside bottom of globe
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 4, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#EEF6FB';
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.72, r * 0.95, r * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();

  // Swirl inner snow flakes inside the glass
  const rng = mulberry32(5512);
  const count = Math.round(70 + shakeBoost * 110);
  for (let i = 0; i < count; i++) {
    const a = rng() * Math.PI * 2 + timeSec * (0.4 + shakeBoost * 2.2) * (i % 2 === 0 ? 1 : -0.6);
    const dist = Math.sqrt(rng()) * (r - 12);
    const sx = cx + Math.cos(a) * dist;
    const sy = cy + ((Math.sin(a) * dist + timeSec * (26 + rng() * 40)) % (r * 1.4)) - r * 0.25;
    ctx.fillStyle = `rgba(255,255,255,${0.55 + rng() * 0.4})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.5 + rng() * 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Glass sphere rim & specular reflection
  const rimGrad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.32, r * 0.08, cx, cy, r);
  rimGrad.addColorStop(0, 'rgba(255,255,255,0.22)');
  rimGrad.addColorStop(0.75, 'rgba(200,230,255,0.04)');
  rimGrad.addColorStop(0.95, 'rgba(215,240,255,0.34)');
  rimGrad.addColorStop(1, 'rgba(255,255,255,0.6)');
  ctx.fillStyle = rimGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.58)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Curved glossy glass reflection arc
  ctx.strokeStyle = 'rgba(255,255,255,0.52)';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.86, Math.PI * 1.12, Math.PI * 1.38);
  ctx.stroke();

  // Wooden carved base pedestal
  const baseTop = cy + r * 0.72;
  const baseW = r * 1.38;
  const baseH = height * 0.16;
  ctx.fillStyle = cfg.baseColor || '#5C2C18';
  ctx.beginPath();
  ctx.moveTo(cx - baseW * 0.44, baseTop);
  ctx.lineTo(cx + baseW * 0.44, baseTop);
  ctx.lineTo(cx + baseW * 0.54, baseTop + baseH);
  ctx.lineTo(cx - baseW * 0.54, baseTop + baseH);
  ctx.closePath();
  ctx.fill();

  // Golden engraved plaque on base
  const pW = baseW * 0.74;
  const pH = baseH * 0.46;
  const pY = baseTop + baseH * 0.28;
  ctx.fillStyle = cfg.plaqueColor || '#DFC075';
  ctx.beginPath();
  ctx.roundRect(cx - pW / 2, pY, pW, pH, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(43, 22, 11, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#2B160B';
  ctx.font = `700 ${Math.round(pH * 0.36)}px "Cinzel Decorative", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.baseText || 'ZORIONAK', cx, pY + pH / 2 + 1, pW - 22);

  ctx.restore();
}

export function drawSurpriseGiftOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cfg: SurpriseGiftConfig,
  timeSec: number,
  isPlaying: boolean
) {
  if (!cfg.enabled) return;

  const openStart = cfg.openAtSec ?? 1.0;
  const progress = isPlaying ? Math.max(0, Math.min(1, (timeSec - openStart) / 1.1)) : 0.08;
  const eased = 1 - Math.pow(1 - progress, 3);

  const bx = width / 2;
  const by = height * 0.64;
  const boxW = 290;
  const boxH = 210;

  ctx.save();

  // Pop-out golden glow & message banner rising as lid opens
  if (eased > 0.05) {
    ctx.save();
    ctx.globalAlpha = eased;
    const glow = ctx.createRadialGradient(bx, by - 80, 12, bx, by - 80, 260);
    glow.addColorStop(0, 'rgba(247, 214, 120, 0.55)');
    glow.addColorStop(1, 'rgba(247, 214, 120, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bx, by - 80, 260, 0, Math.PI * 2);
    ctx.fill();

    // Rising dedication card
    const cardY = by - 50 - eased * 130;
    ctx.fillStyle = '#FAF7F0';
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.roundRect(bx - 195, cardY - 46, 390, 92, 14);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = cfg.ribbonColor || '#DFC075';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#0E2F24';
    ctx.font = '700 30px "Fraunces", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cfg.revealMessage || '¡Sorpresa!', bx, cardY);
    ctx.restore();
  }

  // Gift box lower body
  ctx.fillStyle = cfg.boxColor || '#B91C2E';
  ctx.beginPath();
  ctx.roundRect(bx - boxW / 2, by, boxW, boxH, 10);
  ctx.fill();

  // Vertical & horizontal ribbons
  ctx.fillStyle = cfg.ribbonColor || '#DFC075';
  ctx.fillRect(bx - 22, by, 44, boxH);
  ctx.fillRect(bx - boxW / 2, by + boxH * 0.42, boxW, 34);

  // Animated lifting lid
  ctx.save();
  const lidLiftY = -eased * 165;
  const lidLiftX = eased * 95;
  const lidRot = eased * 0.42;
  ctx.translate(bx + lidLiftX, by - 12 + lidLiftY);
  ctx.rotate(lidRot);
  ctx.fillStyle = cfg.boxColor || '#B91C2E';
  ctx.shadowColor = 'rgba(0,0,0,0.25)';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.roundRect(-boxW * 0.54, -26, boxW * 1.08, 48, 8);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = cfg.ribbonColor || '#DFC075';
  ctx.fillRect(-22, -26, 44, 48);
  // Bow loops on top of lid
  ctx.beginPath();
  ctx.ellipse(-30, -38, 32, 16, -0.35, 0, Math.PI * 2);
  ctx.ellipse(30, -38, 32, 16, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}
