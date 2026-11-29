import type { ArtworkParams } from '../../domain/models';

/**
 * CSS filter string for the photo grade. Shared by the DOM renderer and the
 * canvas exporter so a downloaded file matches the screen.
 */
export function buildFilter(params: ArtworkParams): string {
  const sepia = (params.warmth * 0.55).toFixed(3);
  const hue = ((params.warmth - 0.5) * 14).toFixed(1);
  const blur = params.styleId === 'watercolor' ? 0.5 : params.styleId === 'vintage-editorial' ? 0.2 : 0;
  const base = `sepia(${sepia}) saturate(${params.saturation.toFixed(2)}) contrast(${params.contrast.toFixed(
    2,
  )}) brightness(${params.brightness.toFixed(2)}) hue-rotate(${hue}deg)`;
  return blur > 0 ? `${base} blur(${blur}px)` : base;
}

/** Companion wash gradient per backdrop, used to tint the photo toward the paper. */
export function washAlphaFor(params: ArtworkParams): number {
  if (params.styleId === 'watercolor') return 0.5;
  if (params.styleId === 'vintage-editorial') return 0.38;
  return 0.3;
}
