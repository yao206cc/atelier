import raw from './demo-art.json';

export interface DemoArtAsset {
  file: string;
  source: string;
  artist: string;
  license: string;
  page: string;
  width: number;
  height: number;
}

const ASSETS = raw as Record<string, DemoArtAsset>;

const FALLBACK_KEY = 'hero';

/**
 * Public-domain paintings used as demo imagery. Credits are kept in the data so
 * every place that shows a demo piece can name its source.
 */
export function demoArt(key: string): DemoArtAsset {
  return ASSETS[key] ?? ASSETS[FALLBACK_KEY];
}

export function artCredit(asset: DemoArtAsset): string {
  const artist = asset.artist?.trim();
  if (!artist) return 'Unknown artist · public domain';
  return `${artist} · ${asset.license || 'public domain'}`;
}
