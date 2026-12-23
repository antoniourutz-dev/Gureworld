import type {
  AnimationConfig,
  AnimationType,
  EasingType,
  ProjectDocument,
  SceneChoreographyId,
} from '../types/document';
import { createDefaultAnimation } from '../types/document';

export interface AnimatedTransform {
  dx: number;
  dy: number;
  dScaleX: number;
  dScaleY: number;
  dRotation: number; // degrees
  opacityMul: number;
  glowBoost: number; // 0 to 1
  typewriterRatio: number; // 0 to 1
  overridePos?: { x: number; y: number };
}

export const ANIMATION_LABELS_ES: Record<AnimationType, string> = {
  none: 'Estático',
  fadeIn: 'Aparecer',
  fadeOut: 'Desvanecer',
  popIn: 'Entrada elástica',
  float: 'Flotar suave',
  spin: 'Girar',
  bounce: 'Rebote alegre',
  swing: 'Balanceo',
  pulse: 'Pulso',
  heartbeat: 'Latido mágico',
  blink: 'Parpadeo',
  glow: 'Resplandor',
  sparkleTwinkle: 'Destello estelar',
  slide: 'Deslizar',
  shake: 'Temblor festivo',
  scale: 'Zoom entrada',
  snowfallDrift: 'Brisa invernal',
  sleighFly: 'Vuelo en arco',
  typewriter: 'Escribir texto',
  followPath: 'Trayectoria libre',
};

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function applyEasing(t: number, easing: EasingType): number {
  const x = Math.max(0, Math.min(1, t));
  switch (easing) {
    case 'linear':
      return x;
    case 'easeIn':
      return x * x * x;
    case 'easeOut':
      return 1 - Math.pow(1 - x, 3);
    case 'easeInOut':
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    case 'bounce': {
      const n1 = 7.5625;
      const d1 = 2.75;
      if (x < 1 / d1) return n1 * x * x;
      if (x < 2 / d1) {
        const y = x - 1.5 / d1;
        return n1 * y * y + 0.75;
      }
      if (x < 2.5 / d1) {
        const y = x - 2.25 / d1;
        return n1 * y * y + 0.9375;
      }
      const y = x - 2.625 / d1;
      return n1 * y * y + 0.984375;
    }
  }
}

export function evaluateAnimationAtTime(
  anim: AnimationConfig,
  timeSec: number,
  isPlayingOrExporting = true
): AnimatedTransform {
  const identity: AnimatedTransform = {
    dx: 0,
    dy: 0,
    dScaleX: 1,
    dScaleY: 1,
    dRotation: 0,
    opacityMul: 1,
    glowBoost: 0,
    typewriterRatio: 1,
  };

  if (!isPlayingOrExporting || !anim || anim.type === 'none') {
    return identity;
  }

  const dur = Math.max(0.1, anim.duration || 2);
  const intensity = anim.intensity ?? 1;
  const elapsed = timeSec - (anim.startTime || 0);

  if (elapsed < 0) {
    if (
      anim.type === 'fadeIn' ||
      anim.type === 'scale' ||
      anim.type === 'slide' ||
      anim.type === 'popIn'
    ) {
      return { ...identity, opacityMul: 0 };
    }
    if (anim.type === 'typewriter') {
      return { ...identity, typewriterRatio: 0 };
    }
    return identity;
  }

  const cycleIndex = Math.floor(elapsed / dur);
  let rawT = anim.repeat ? (elapsed % dur) / dur : Math.min(1, elapsed / dur);

  if (anim.direction === 'reverse') {
    rawT = 1 - rawT;
  } else if (anim.direction === 'alternate' && cycleIndex % 2 === 1) {
    rawT = 1 - rawT;
  }

  const eased = applyEasing(rawT, anim.easing || 'easeInOut');
  const wave = Math.sin(rawT * Math.PI * 2);

  switch (anim.type) {
    case 'fadeIn':
      return { ...identity, opacityMul: eased };
    case 'fadeOut':
      return { ...identity, opacityMul: 1 - eased };
    case 'popIn': {
      // Elastic overshoot spring entrance: 0 -> 1.14 -> 0.96 -> 1.0
      const p = Math.min(1, rawT);
      let s: number;
      if (p < 0.55) {
        s = (p / 0.55) * (1 + 0.14 * intensity);
      } else if (p < 0.8) {
        const k = (p - 0.55) / 0.25;
        s = 1 + 0.14 * intensity - (0.18 * intensity) * k;
      } else {
        const k = (p - 0.8) / 0.2;
        s = 1 - 0.04 * intensity + 0.04 * intensity * k;
      }
      return {
        ...identity,
        dScaleX: Math.max(0.05, s),
        dScaleY: Math.max(0.05, s),
        opacityMul: Math.min(1, p * 3.5),
      };
    }
    case 'float':
      return { ...identity, dy: Math.sin(rawT * Math.PI * 2) * 18 * intensity };
    case 'spin':
      return { ...identity, dRotation: rawT * 360 * intensity };
    case 'bounce':
      return { ...identity, dy: -Math.abs(Math.sin(rawT * Math.PI * 2)) * 30 * intensity };
    case 'swing':
      return { ...identity, dRotation: Math.sin(rawT * Math.PI * 2) * 14 * intensity };
    case 'pulse': {
      const s = 1 + Math.sin(rawT * Math.PI * 2) * 0.1 * intensity;
      return { ...identity, dScaleX: s, dScaleY: s };
    }
    case 'heartbeat': {
      // Double-beat festive lub-dub rhythm
      const beat1 = Math.exp(-Math.pow((rawT - 0.18) / 0.07, 2));
      const beat2 = 0.72 * Math.exp(-Math.pow((rawT - 0.36) / 0.08, 2));
      const bump = (beat1 + beat2) * 0.14 * intensity;
      return { ...identity, dScaleX: 1 + bump, dScaleY: 1 + bump };
    }
    case 'blink': {
      const op = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(rawT * Math.PI * 2));
      return { ...identity, opacityMul: op };
    }
    case 'glow': {
      const glow = 0.5 + 0.5 * Math.sin(rawT * Math.PI * 2);
      return { ...identity, glowBoost: glow * intensity };
    }
    case 'sparkleTwinkle': {
      const twinkle = 0.5 + 0.5 * Math.sin(rawT * Math.PI * 4);
      const microScale = 1 + Math.sin(rawT * Math.PI * 4) * 0.06 * intensity;
      return {
        ...identity,
        dScaleX: microScale,
        dScaleY: microScale,
        glowBoost: twinkle * 1.15 * intensity,
        opacityMul: 0.78 + 0.22 * twinkle,
      };
    }
    case 'slide': {
      const offset = (1 - eased) * 140 * intensity;
      return { ...identity, dx: -offset, opacityMul: Math.min(1, eased * 1.4) };
    }
    case 'shake':
      return {
        ...identity,
        dx: Math.sin(rawT * Math.PI * 10) * 8 * intensity,
        dRotation: Math.cos(rawT * Math.PI * 10) * 3 * intensity,
      };
    case 'scale': {
      const s = 0.15 + 0.85 * eased;
      return { ...identity, dScaleX: s, dScaleY: s, opacityMul: Math.min(1, eased * 1.6) };
    }
    case 'snowfallDrift': {
      const swayX = Math.sin(rawT * Math.PI * 2) * 26 * intensity;
      const driftY = Math.sin(rawT * Math.PI * 4) * 10 * intensity;
      const tilt = Math.cos(rawT * Math.PI * 2) * 8 * intensity;
      return { ...identity, dx: swayX, dy: driftY, dRotation: tilt };
    }
    case 'sleighFly': {
      // Sweeping magical arc flight across the scene with graceful banking
      const arcX = Math.sin(rawT * Math.PI * 2) * 68 * intensity;
      const arcY = -Math.sin(rawT * Math.PI) * 42 * intensity;
      const bank = Math.cos(rawT * Math.PI * 2) * 11 * intensity;
      return { ...identity, dx: arcX, dy: arcY, dRotation: bank };
    }
    case 'typewriter':
      return { ...identity, typewriterRatio: eased };
    case 'followPath': {
      const pts = anim.pathPoints;
      if (!pts || pts.length < 4) {
        return { ...identity, dx: wave * 40 * intensity, dy: Math.cos(rawT * Math.PI * 2) * 20 * intensity };
      }
      const numPts = Math.floor(pts.length / 2);
      const exactIdx = eased * (numPts - 1);
      const i0 = Math.min(numPts - 2, Math.floor(exactIdx));
      const frac = exactIdx - i0;
      const x = pts[i0 * 2] + (pts[(i0 + 1) * 2] - pts[i0 * 2]) * frac;
      const y = pts[i0 * 2 + 1] + (pts[(i0 + 1) * 2 + 1] - pts[i0 * 2 + 1]) * frac;
      return { ...identity, overridePos: { x, y } };
    }
    default:
      return identity;
  }
}

export function applySceneChoreography(
  doc: ProjectDocument,
  preset: SceneChoreographyId
): ProjectDocument {
  if (preset === 'clear') {
    return {
      ...doc,
      items: doc.items.map((it) => ({
        ...it,
        animation: createDefaultAnimation(),
      })),
    };
  }

  let stepIdx = 0;
  const items = doc.items.map((it) => {
    const isFrame = it.type === 'svg' && it.assetId.startsWith('frame_');
    const isFreehand = it.type === 'stroke' || it.type === 'magic';

    if (isFrame || isFreehand) {
      return {
        ...it,
        animation:
          preset === 'gala' && isFrame
            ? { ...createDefaultAnimation(), type: 'fadeIn' as const, startTime: 0, duration: 1.0, repeat: false }
            : createDefaultAnimation(),
      };
    }

    const delay = Number(Math.min(Math.max(0, doc.duration - 1.4), stepIdx * 0.25).toFixed(2));
    stepIdx++;

    if (preset === 'cascade') {
      if (it.type === 'text') {
        return {
          ...it,
          animation: {
            ...createDefaultAnimation(),
            type: 'popIn' as const,
            startTime: delay,
            duration: 1.1,
            intensity: 0.9,
            repeat: false,
            easing: 'easeOut' as const,
          },
        };
      }
      return {
        ...it,
        animation: {
          ...createDefaultAnimation(),
          type: stepIdx % 2 === 0 ? ('float' as const) : ('sparkleTwinkle' as const),
          startTime: delay * 0.4,
          duration: 2.8,
          intensity: 0.7,
          repeat: true,
        },
      };
    }

    if (preset === 'party') {
      const playfulPool: AnimationType[] = ['bounce', 'swing', 'heartbeat', 'snowfallDrift'];
      const chosen = it.type === 'text' ? 'heartbeat' : playfulPool[stepIdx % playfulPool.length];
      return {
        ...it,
        animation: {
          ...createDefaultAnimation(),
          type: chosen,
          startTime: delay * 0.3,
          duration: 2.0,
          intensity: 0.85,
          repeat: true,
        },
      };
    }

    if (preset === 'gala') {
      return {
        ...it,
        animation: {
          ...createDefaultAnimation(),
          type: it.type === 'text' ? ('fadeIn' as const) : ('glow' as const),
          startTime: delay * 0.45,
          duration: it.type === 'text' ? 1.4 : 3.4,
          intensity: 0.65,
          repeat: it.type !== 'text',
        },
      };
    }

    // 'storybook'
    return {
      ...it,
      animation: {
        ...createDefaultAnimation(),
        type:
          it.type === 'text'
            ? ('typewriter' as const)
            : stepIdx % 3 === 0
            ? ('sparkleTwinkle' as const)
            : ('float' as const),
        startTime: it.type === 'text' ? delay * 0.5 : 0,
        duration: it.type === 'text' ? 2.2 : 3.2,
        intensity: 0.75,
        repeat: it.type !== 'text',
      },
    };
  });

  const fxBoost =
    preset === 'party'
      ? { snow: Math.max(doc.effects.snow, 0.5), confetti: Math.max(doc.effects.confetti, 0.45) }
      : preset === 'gala'
      ? { goldParticles: Math.max(doc.effects.goldParticles, 0.55), bokehLights: Math.max(doc.effects.bokehLights, 0.45) }
      : preset === 'storybook'
      ? { magicDust: Math.max(doc.effects.magicDust, 0.55), shootingStars: Math.max(doc.effects.shootingStars, 0.45) }
      : { snow: Math.max(doc.effects.snow, 0.4), goldParticles: Math.max(doc.effects.goldParticles, 0.4) };

  return {
    ...doc,
    items,
    effects: { ...doc.effects, ...fxBoost },
  };
}

export function samplePolylineAtIntervals(
  points: number[],
  spacing: number
): Array<{ x: number; y: number; angle: number; dist: number }> {
  const result: Array<{ x: number; y: number; angle: number; dist: number }> = [];
  if (points.length < 4 || spacing <= 0) return result;

  let accum = 0;
  let totalDist = 0;
  let prevX = points[0];
  let prevY = points[1];

  const firstAngle = Math.atan2(points[3] - points[1], points[2] - points[0]);
  result.push({ x: prevX, y: prevY, angle: firstAngle, dist: 0 });

  for (let i = 2; i < points.length; i += 2) {
    const nx = points[i];
    const ny = points[i + 1];
    const dx = nx - prevX;
    const dy = ny - prevY;
    const segLen = Math.hypot(dx, dy);
    if (segLen < 0.001) continue;
    const angle = Math.atan2(dy, dx);

    let consumed = 0;
    while (accum + (segLen - consumed) >= spacing) {
      const needed = spacing - accum;
      consumed += needed;
      totalDist += needed;
      const t = consumed / segLen;
      result.push({
        x: prevX + dx * t,
        y: prevY + dy * t,
        angle,
        dist: totalDist,
      });
      accum = 0;
    }
    accum += segLen - consumed;
    totalDist += segLen - consumed;
    prevX = nx;
    prevY = ny;
  }
  return result;
}
