import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import type { AppLanguage } from '../types/world';
import {
  getLatestPostalPreview,
  POSTAL_UPDATED_EVENT,
  type LatestPostalPreview,
} from '../postals/storage/latestPreview';

function buildFallbackPostcardTexture(lang: AppLanguage): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 480;
  const ctx = canvas.getContext('2d')!;

  // Warm sunlit Basque Valley gradient postcard
  const grad = ctx.createLinearGradient(0, 0, 640, 480);
  grad.addColorStop(0, '#0e3b31');
  grad.addColorStop(0.58, '#1b6b54');
  grad.addColorStop(1, '#d99b38');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 480);

  // Subtle gilded inner frame
  ctx.strokeStyle = '#f3d27a';
  ctx.lineWidth = 8;
  ctx.strokeRect(20, 20, 600, 440);

  // Rolling Basque hills silhouette
  ctx.fillStyle = 'rgba(11, 56, 44, 0.72)';
  ctx.beginPath();
  ctx.moveTo(24, 360);
  ctx.quadraticCurveTo(180, 255, 340, 325);
  ctx.quadraticCurveTo(490, 385, 616, 290);
  ctx.lineTo(616, 456);
  ctx.lineTo(24, 456);
  ctx.closePath();
  ctx.fill();

  // Golden sun & postage stamp badge
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(495, 118, 44, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff8df';
  ctx.fillRect(496, 356, 98, 76);
  ctx.strokeStyle = '#c9973e';
  ctx.lineWidth = 3;
  ctx.strokeRect(502, 362, 86, 64);
  ctx.fillStyle = '#0d7a5b';
  ctx.font = '700 13px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GUREWORLD', 545, 405);

  // Title & subtitle
  const title =
    lang === 'eu'
      ? 'Haraneko Postalak'
      : lang === 'en'
        ? 'Valley Postcards'
        : 'Postales del Valle';
  const sub =
    lang === 'eu'
      ? 'Sortu eta animatu zure artea'
      : lang === 'en'
        ? 'Design, animate & share'
        : 'Diseña, anima y comparte';

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff8df';
  ctx.font = '700 42px Fredoka, Georgia, serif';
  ctx.fillText(title, 54, 155);
  ctx.fillStyle = '#fde68a';
  ctx.font = '600 24px Nunito, sans-serif';
  ctx.fillText(sub, 56, 200);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Returns a live Three.js texture displaying the player's latest created postcard
 * (or a warm storybook default postcard if none saved yet).
 */
export function useLatestPostalTexture(lang: AppLanguage): {
  texture: THREE.CanvasTexture;
  hasCustomPostal: boolean;
} {
  const [preview, setPreview] = useState<LatestPostalPreview | null>(() => getLatestPostalPreview());
  const [customTex, setCustomTex] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    const sync = () => setPreview(getLatestPostalPreview());
    window.addEventListener(POSTAL_UPDATED_EVENT, sync);
    return () => window.removeEventListener(POSTAL_UPDATED_EVENT, sync);
  }, []);

  const fallbackTex = useMemo(() => buildFallbackPostcardTexture(lang), [lang]);
  useEffect(() => () => fallbackTex.dispose(), [fallbackTex]);

  useEffect(() => {
    if (!preview?.dataUrl) {
      setCustomTex(null);
      return;
    }
    let active = true;
    const img = new Image();
    img.onload = () => {
      if (!active) return;
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#fff8df';
      ctx.fillRect(0, 0, 640, 480);
      const scale = Math.min(620 / img.width, 460 / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (640 - dw) / 2, (480 - dh) / 2, dw, dh);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      setCustomTex((prev) => {
        prev?.dispose();
        return tex;
      });
    };
    img.src = preview.dataUrl;
    return () => {
      active = false;
    };
  }, [preview?.dataUrl]);

  useEffect(() => {
    return () => {
      customTex?.dispose();
    };
  }, [customTex]);

  return {
    texture: customTex ?? fallbackTex,
    hasCustomPostal: Boolean(customTex),
  };
}
