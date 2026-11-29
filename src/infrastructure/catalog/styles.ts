import type { ArtworkParams, ArtworkStyle, ArtworkStyleId } from '../../domain/models';

function style(
  id: ArtworkStyleId,
  name: string,
  tagline: string,
  description: string,
  palette: readonly string[],
  defaults: Omit<ArtworkParams, 'styleId' | 'seed'>,
): ArtworkStyle {
  return { id, name, tagline, description, palette, defaults: { ...defaults, styleId: id, seed: 1 } };
}

export const ARTWORK_STYLES: readonly ArtworkStyle[] = [
  style(
    'classic-painting',
    'Classic Painting',
    'Oil on canvas warmth, soft brushwork.',
    'Deep, layered colour with the quiet glow of a studio portrait. Best for pets and people.',
    ['#EFE3CB', '#B08A5E', '#7C5B3F', '#3D4A3A', '#F6EFE2'],
    {
      warmth: 0.62,
      saturation: 1.12,
      contrast: 1.08,
      brightness: 0.98,
      grain: 0.34,
      vignette: 0.42,
      background: 'cream',
      composition: 0.42,
    },
  ),
  style(
    'minimalist-illustration',
    'Minimalist Illustration',
    'Quiet shapes, generous negative space.',
    'Flat, editorial shapes with one confident accent colour. Best for homes with a modern feel.',
    ['#F6F3EC', '#DACBB4', '#7E8B7C', '#2B2B28', '#C9A98C'],
    {
      warmth: 0.24,
      saturation: 1.02,
      contrast: 1.04,
      brightness: 1.03,
      grain: 0.12,
      vignette: 0.12,
      background: 'cream',
      composition: 0.3,
    },
  ),
  style(
    'vintage-editorial',
    'Vintage Editorial',
    'Faded print, archival palette.',
    'A printed-magazine mood — muted clay, aged paper and a little grain. Best for travel and stories.',
    ['#EDE3D2', '#A9683F', '#6B7A6A', '#CBB79B', '#3A332C'],
    {
      warmth: 0.72,
      saturation: 0.86,
      contrast: 1.12,
      brightness: 0.96,
      grain: 0.52,
      vignette: 0.5,
      background: 'clay',
      composition: 0.5,
    },
  ),
  style(
    'watercolor',
    'Watercolor Art',
    'Soft washes, paper bloom.',
    'Translucent pigment bleeding into cotton paper. Best for light, airy rooms and gentle memories.',
    ['#F8F4ED', '#A9C1C7', '#D9AFA4', '#8FA98F', '#E7D9C6'],
    {
      warmth: 0.3,
      saturation: 0.98,
      contrast: 0.98,
      brightness: 1.06,
      grain: 0.22,
      vignette: 0.16,
      background: 'sky',
      composition: 0.36,
    },
  ),
];

export const DEFAULT_STYLE_ID: ArtworkStyleId = 'classic-painting';

export function getArtworkStyle(id: ArtworkStyleId | undefined): ArtworkStyle {
  return ARTWORK_STYLES.find((item) => item.id === id) ?? ARTWORK_STYLES[0];
}

/** Build params from a style preset plus overrides (demo pieces, product art). */
export function artworkParams(
  styleId: ArtworkStyleId,
  seed: number,
  overrides: Partial<ArtworkParams> = {},
): ArtworkParams {
  const base = getArtworkStyle(styleId).defaults;
  return { ...base, seed, ...overrides };
}

export const BACKGROUND_SWATCHES: ReadonlyArray<{
  id: ArtworkParams['background'];
  label: string;
  color: string;
}> = [
  { id: 'cream', label: 'Cream studio', color: '#EFE7D8' },
  { id: 'sage', label: 'Sage garden', color: '#C6CBB8' },
  { id: 'clay', label: 'Clay dusk', color: '#D8B49C' },
  { id: 'ink', label: 'Ink night', color: '#3B3A34' },
  { id: 'sky', label: 'Open sky', color: '#C9D5D8' },
];
