import { z } from 'zod';
import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate';
import { getAssetById } from '../assets/svgLibrary';
import { assemble, pagesOf } from '../engine/pages';
import { scenes } from '../templates/illustrations';
import { createEmptyDocument, type Language, type ProjectDocument, type CanvasItem } from '../types/document';

// Links carry a small rendering description. No local project IDs, attachments,
// layer names, hidden objects, audio keys or arbitrary image URLs cross devices.
const color = z.string().regex(/^(#[a-f0-9]{6}([a-f0-9]{2})?|transparent|rgba?\([\d.,% ]{3,48}\))$/i);
const unit = z.number().min(0).max(1);
const position = z.number().min(-5000).max(5000);
const dimension = position.positive();
const label = z.string().max(64);
const points = z.array(position).max(1000).refine(values => {
  if (values.length % 2) return false;
  let length = 0;
  for (let i = 2; i < values.length; i += 2) length += Math.hypot(values[i] - values[i-2], values[i+1] - values[i-1]);
  return length <= 12000;
});
const base = {
  x: position, y: position, width: dimension, height: dimension, rotation: position,
  scaleX: z.number().min(-10).max(10), scaleY: z.number().min(-10).max(10), opacity: unit,
  animation: z.object({ type: label, startTime: position, duration: dimension, intensity: z.number().min(0).max(4),
    repeat: z.boolean(), direction: label, easing: label, pathPoints: points.optional() }),
  shadow: z.object({ enabled: z.boolean(), color, blur: z.number().min(0).max(128), offsetX: position, offsetY: position }).optional(),
};
const item = z.discriminatedUnion('type', [
  z.object({ ...base, type: z.literal('text'), text: z.string().max(1200), fontFamily: z.string().regex(/^[\w -]{1,60}$/),
    fontSize: dimension.max(600), fontWeight: label, fontStyle: label, fill: color, align: label, letterSpacing: position,
    lineHeight: dimension, strokeColor: color, strokeWidth: z.number().min(0).max(160), curveRadius: position,
    textEffect: label, gradientTo: color.optional() }),
  z.object({ ...base, type: z.literal('svg'), assetId: label.refine(id => !!getAssetById(id)),
    colorOverrides: z.record(z.string().regex(/^[a-zA-Z0-9_]{1,40}$/), color), flipX: z.boolean().optional(), flipY: z.boolean().optional() }),
  z.object({ ...base, type: z.literal('shape'), shapeKind: label, fill: color, stroke: color,
    strokeWidth: z.number().min(0).max(160), cornerRadius: z.number().min(0).max(2500),
    sides: z.number().int().min(3).max(60).optional(), craftMaterial: label, photoSlot: label.optional() }),
  z.object({ ...base, type: z.literal('magic'), brush: label, points, color: z.string().regex(/^#[a-f0-9]{6}$/i),
    secondaryColor: z.string().regex(/^#[a-f0-9]{6}$/i), size: dimension.max(150), density: dimension.max(4),
    seed: z.number(), lightsOn: z.boolean(), blinkSpeed: position }),
  z.object({ ...base, type: z.literal('stroke'), tool: label, points, color, size: dimension.max(150),
    texture: unit, smoothing: unit, symmetric: z.boolean(), pressures: z.array(unit).max(500).optional() }),
]);
const page = z.object({
  background: z.object({ kind: label, color, color2: color, texture: label, textureOpacity: unit, angle: position,
    scene: label.refine(s => Object.hasOwn(scenes, s)).optional() }),
  items: z.array(item).max(90),
  effects: z.object({ snow: unit, confetti: unit, shootingStars: unit, aurora: unit, bokehLights: unit,
    smoke: unit, goldParticles: unit, magicDust: unit, frost: unit, nightMode: z.boolean(), lightsOn: z.boolean() }),
  duration: z.literal([3,5,10,15,30]),
  snowglobe: z.object({ enabled: z.boolean(), baseColor: color, baseText: z.string().max(160), plaqueColor: color, shakeBoost: unit }).optional(),
  surpriseGift: z.object({ enabled: z.boolean(), boxColor: color, ribbonColor: color,
    openAtSec: position, revealMessage: z.string().max(600) }).optional(),
});
const schema = z.object({
  v: z.literal(1), lang: z.enum(['es','eu','en']),
  width: dimension.int().max(2048), height: dimension.int().max(2048),
  audio: z.object({ presetId: label.nullable(), volume: unit, fadeIn: position, fadeOut: position }),
  pages: z.array(page).min(1).max(12),
});

const limit = 64000;
const maxChars = 5500;

export function encodeCard(doc: ProjectDocument, lang: Language) {
  const pages = pagesOf(doc);
  if (doc.audio.voiceKey || doc.audio.customAudioKey ||
    pages.some(p => p.items.some(i => i.type === 'photo' || (i.type === 'svg' && i.facePhotoKey)))) return null;
  const parsed = schema.safeParse({ ...doc, v: 1, lang, pages: pages.map(p => ({
    ...p, items: p.items.filter(i => i.visible),
    snowglobe: p.snowglobe?.enabled ? p.snowglobe : undefined,
    surpriseGift: p.surpriseGift?.enabled ? p.surpriseGift : undefined,
  })) });
  if (!parsed.success) return null;
  const data = strToU8(JSON.stringify(parsed.data));
  if (data.length >= limit) return null;
  const encoded = btoa(String.fromCharCode(...deflateSync(data))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  return encoded.length <= maxChars ? encoded : null;
}

export function decodeCard(encoded: string) {
  if (!encoded || encoded.length > maxChars || !/^[\w-]+$/.test(encoded)) throw new Error('Invalid card');
  const bytes = Uint8Array.from(atob(encoded.replaceAll('-', '+').replaceAll('_','/')), c => c.charCodeAt(0));
  const data = inflateSync(bytes, { out: new Uint8Array(limit) });
  if (data.length >= limit) throw new Error('Card too large');
  const { lang, width, height, audio, pages } = schema.parse(JSON.parse(strFromU8(data)));
  const base = createEmptyDocument({ width, height, name: 'Gabon Studio' });
  const snapshots = pages.map(p => ({
    ...base, ...p, audio: { ...base.audio, ...audio },
    items: p.items.map((it, i) => ({ ...it, id: 'item_' + i, locked: true, name: '', visible: true }) as CanvasItem),
  } as ProjectDocument));
  return { lang, doc: assemble(snapshots, 0) };
}
