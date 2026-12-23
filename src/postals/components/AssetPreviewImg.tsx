import { useEffect, useState } from 'react';
import { buildAssetDataUrl, type SvgAssetManifestEntry } from '../assets/svgLibrary';
import { getTransparentSpriteUrl } from '../engine/spriteProcessor';

interface AssetPreviewImgProps {
  asset: SvgAssetManifestEntry;
  alt: string;
  className?: string;
}

/**
 * Displays a crisp transparent storybook sprite when the asset provides `imageUrl`,
 * falling back seamlessly to its built-in SVG data URL if unavailable.
 */
export function AssetPreviewImg({ asset, alt, className = 'w-full h-full object-contain' }: AssetPreviewImgProps) {
  const fallbackSrc = buildAssetDataUrl(asset.id);
  const [src, setSrc] = useState<string>(asset.imageUrl ? '' : fallbackSrc);

  useEffect(() => {
    if (!asset.imageUrl) {
      setSrc(fallbackSrc);
      return;
    }
    let active = true;
    getTransparentSpriteUrl(asset.imageUrl).then((transparentUrl) => {
      if (active) setSrc(transparentUrl);
    });
    return () => {
      active = false;
    };
  }, [asset.imageUrl, fallbackSrc]);

  return (
    <img
      src={src || fallbackSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={(e) => {
        if (e.currentTarget.src !== fallbackSrc) {
          e.currentTarget.src = fallbackSrc;
        }
      }}
      className={className}
    />
  );
}
