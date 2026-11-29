import { getArtworkStyle } from '../catalog/styles';
import type { ArtworkParams } from '../../domain/models';
import { mulberry32 } from '../../domain/random';

export interface SceneShape {
  kind: 'ellipse' | 'rect' | 'path';
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  d?: string;
  fill: string;
  opacity: number;
  rotate?: number;
  blur?: number;
  blend?: 'multiply' | 'normal' | 'screen';
}

export interface Scene {
  shapes: SceneShape[];
  strokes: SceneShape[];
  strokeWidths: number;
}

/**
 * Deterministic composition for a set of artwork params, in a 100 x 100 space.
 * Shared by the SVG renderer and the PNG exporter so both always agree.
 */
export function buildScene(params: ArtworkParams): Scene {
  const style = getArtworkStyle(params.styleId);
  const palette = style.palette;
  const random = mulberry32(params.seed + 1013);
  const horizon = 52 + params.composition * 16;
  const shapes: SceneShape[] = [];
  let strokes: SceneShape[] = [];

  const sun = {
    x: 22 + random() * 56,
    y: horizon - 14 - random() * 10,
    r: 5 + random() * 6,
  };

  if (params.styleId === 'minimalist-illustration') {
    shapes.push({
      kind: 'rect',
      x: 0,
      y: horizon,
      width: 100,
      height: 100 - horizon,
      fill: palette[2] ?? '#7E8B7C',
      opacity: 0.9,
    });
    shapes.push({
      kind: 'ellipse',
      cx: sun.x,
      cy: sun.y,
      rx: sun.r,
      ry: sun.r,
      fill: palette[1] ?? '#DACBB4',
      opacity: 0.95,
    });
    shapes.push({
      kind: 'path',
      d: `M 0 ${horizon} Q ${28 + params.composition * 20} ${horizon - 12} 52 ${horizon} L 52 ${
        horizon + 6
      } L 0 ${horizon + 6} Z`,
      fill: palette[3] ?? '#2B2B28',
      opacity: 0.85,
    });
    shapes.push({
      kind: 'rect',
      x: 62,
      y: horizon + 8,
      width: 22,
      height: 2,
      fill: palette[4] ?? '#C9A98C',
      opacity: 0.8,
    });
  }

  if (params.styleId === 'watercolor') {
    shapes.push({
      kind: 'rect',
      x: 0,
      y: horizon - 6,
      width: 100,
      height: 100 - horizon,
      fill: palette[1] ?? '#A9C1C7',
      opacity: 0.5,
      blur: 8,
    });
    const blooms = [
      { cx: 30 + params.composition * 8, cy: horizon - 16, rx: 22, ry: 18, color: palette[2] ?? '#D9AFA4' },
      { cx: 62, cy: horizon - 26, rx: 16, ry: 14, color: palette[3] ?? '#8FA98F' },
      { cx: 48 + params.composition * 14, cy: horizon + 10, rx: 26, ry: 16, color: palette[1] ?? '#A9C1C7' },
    ];
    blooms.forEach((bloom, index) => {
      shapes.push({
        kind: 'ellipse',
        cx: bloom.cx,
        cy: bloom.cy,
        rx: bloom.rx,
        ry: bloom.ry,
        rotate: 12 + index * 9,
        fill: bloom.color,
        opacity: 0.34,
        blur: 7,
        blend: 'multiply',
      });
    });
    shapes.push({
      kind: 'ellipse',
      cx: 74 - params.composition * 10,
      cy: horizon - 30,
      rx: 5,
      ry: 5,
      fill: palette[2] ?? '#D9AFA4',
      opacity: 0.55,
      blur: 1.5,
    });
    shapes.push({
      kind: 'path',
      d: `M ${6 + random() * 10} ${horizon + 6} q 14 ${-5 - random() * 4} 28 ${-1} t 26 ${-2}`,
      fill: 'none',
      opacity: 0.35,
    });
  }

  if (params.styleId === 'vintage-editorial') {
    shapes.push({
      kind: 'rect',
      x: 0,
      y: 0,
      width: 100,
      height: horizon,
      fill: palette[0] ?? '#EDE3D2',
      opacity: 1,
    });
    shapes.push({
      kind: 'rect',
      x: 0,
      y: horizon,
      width: 100,
      height: 100 - horizon,
      fill: palette[3] ?? '#CBB79B',
      opacity: 1,
    });
    shapes.push({
      kind: 'ellipse',
      cx: sun.x,
      cy: horizon - 20,
      rx: 11,
      ry: 11,
      fill: palette[1] ?? '#A9683F',
      opacity: 0.75,
    });
    shapes.push({
      kind: 'path',
      d: `M 0 ${horizon + 6} Q 30 ${horizon - 6} 60 ${horizon + 4} T 100 ${horizon + 2} L 100 100 L 0 100 Z`,
      fill: palette[2] ?? '#6B7A6A',
      opacity: 0.65,
    });
    shapes.push({
      kind: 'path',
      d: `M 0 ${horizon + 18} Q 40 ${horizon + 10} 100 ${horizon + 20} L 100 100 L 0 100 Z`,
      fill: palette[4] ?? '#3A332C',
      opacity: 0.55,
    });
    strokes = Array.from({ length: 6 }, () => ({
      kind: 'path' as const,
      d: `M ${4 + random() * 80} ${horizon + 2 + random() * 20} h ${4 + random() * 14}`,
      fill: 'none',
      opacity: 0.4,
    }));
  }

  if (params.styleId === 'classic-painting') {
    shapes.push({
      kind: 'ellipse',
      cx: 48,
      cy: horizon - 6,
      rx: 54,
      ry: 26,
      fill: palette[4] ?? '#F6EFE2',
      opacity: 0.75,
      blur: 6,
    });
    shapes.push({
      kind: 'ellipse',
      cx: 26 + random() * 20,
      cy: horizon - 4,
      rx: 34,
      ry: 16,
      fill: palette[1] ?? '#B08A5E',
      opacity: 0.6,
      blur: 4,
    });
    shapes.push({
      kind: 'path',
      d: `M 0 ${horizon} Q 26 ${horizon - 14} 54 ${horizon - 2} T 100 ${horizon - 6} L 100 100 L 0 100 Z`,
      fill: palette[3] ?? '#3D4A3A',
      opacity: 0.7,
    });
    shapes.push({
      kind: 'ellipse',
      cx: sun.x,
      cy: horizon - 22,
      rx: 7,
      ry: 7,
      fill: palette[2] ?? '#7C5B3F',
      opacity: 0.5,
      blur: 3,
    });
    strokes = Array.from({ length: 7 }, () => ({
      kind: 'path' as const,
      d: `M ${2 + random() * 70} ${horizon + 4 + random() * 24} q ${10 + random() * 12} ${
        -2 + random() * 4
      } ${20 + random() * 16} ${-1 + random() * 3}`,
      fill: 'none',
      opacity: 0.2 + random() * 0.25,
    }));
  }

  const strokeWidths = params.styleId === 'minimalist-illustration' ? 0 : 1.1;
  return { shapes, strokes, strokeWidths };
}

/** Colours the scene is painted on (used by the canvas exporter and the wash). */
export function scenePalette(params: ArtworkParams): readonly string[] {
  return getArtworkStyle(params.styleId).palette;
}
