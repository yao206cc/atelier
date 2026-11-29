import type { ArtworkParams, ArtworkStyleId, ArtworkVersion } from '@/domain/models';
import { clamp, hashString, mulberry32 } from '@/domain/random';
import { artworkParams } from '@/infrastructure/catalog/styles';
import type { StudioProject } from '@/domain/studio';

const BACKGROUNDS: ArtworkParams['background'][] = ['cream', 'sage', 'clay', 'ink', 'sky'];

function seedOf(...parts: Array<string | number>): number {
  return hashString(parts.join('|'));
}

function label(n: number): string {
  return `Version ${n}`;
}

/** Three deterministic directions for a project. Same brief → same options. */
export function generateOptions(project: StudioProject, count = 3): ArtworkVersion[] {
  const styleId: ArtworkStyleId = project.styleId ?? 'classic-painting';
  const base = artworkParams(styleId, 1);
  const random = mulberry32(seedOf(project.id, styleId, project.story));
  const startIndex = project.versions.length;

  return Array.from({ length: count }, (_, index) => {
    const background = BACKGROUNDS[(Math.floor(random() * BACKGROUNDS.length) + index) % BACKGROUNDS.length];
    const params: ArtworkParams = {
      ...base,
      styleId,
      seed: seedOf(styleId, project.id, index, project.story) % 100000,
      composition: clamp(base.composition + (random() - 0.5) * 0.26, 0.14, 0.8),
      warmth: clamp(base.warmth + (random() - 0.5) * 0.16, 0.05, 0.95),
      saturation: clamp(base.saturation + (random() - 0.5) * 0.18, 0.75, 1.42),
      contrast: clamp(base.contrast + (random() - 0.5) * 0.1, 0.9, 1.3),
      brightness: clamp(base.brightness + (random() - 0.5) * 0.08, 0.9, 1.12),
      grain: clamp(base.grain + (random() - 0.5) * 0.2, 0.05, 0.75),
      vignette: clamp(base.vignette + (random() - 0.5) * 0.2, 0, 0.75),
      background,
    };
    const optionLetter = String.fromCharCode(65 + ((startIndex + index) % 26));
    return {
      id: `ver_${seedOf(project.id, index, project.versions.length)}${index}`,
      params,
      label: `Option ${optionLetter}`,
      promptSummary: '',
      createdAt: new Date().toISOString(),
    };
  });
}

/** Keyword-driven refinement. Deliberately transparent for the demo. */
export function applyRequest(base: ArtworkParams, request: string): { params: ArtworkParams; changes: string[] } {
  const text = request.toLowerCase();
  const next: ArtworkParams = { ...base };
  const changes: string[] = [];

  if (/(warm|golden|sunset|暖)/.test(text)) {
    next.warmth = clamp(next.warmth + 0.1, 0, 1);
    next.saturation = clamp(next.saturation + 0.07, 0.6, 1.5);
    changes.push('warmer');
  }
  if (/(cool|cold|blue|冷)/.test(text)) {
    next.warmth = clamp(next.warmth - 0.12, 0, 1);
    changes.push('cooler');
  }
  if (/(minimal|simple|simple|简洁|干净)/.test(text)) {
    next.grain = clamp(next.grain - 0.14, 0, 1);
    next.saturation = clamp(next.saturation - 0.09, 0.6, 1.5);
    next.composition = clamp(next.composition - 0.06, 0.12, 0.82);
    changes.push('minimal');
  }
  if (/(artistic|painterly|texture|艺术|笔触)/.test(text)) {
    next.contrast = clamp(next.contrast + 0.08, 0.85, 1.32);
    next.grain = clamp(next.grain + 0.12, 0, 1);
    changes.push('painterly');
  }
  if (/(vintage|retro|aged|复古|做旧)/.test(text)) {
    next.warmth = clamp(next.warmth + 0.09, 0, 1);
    next.grain = clamp(next.grain + 0.14, 0, 1);
    next.background = 'clay';
    changes.push('vintage');
  }
  if (/(background|backdrop|背景)/.test(text)) {
    const index = BACKGROUNDS.indexOf(next.background);
    next.background = BACKGROUNDS[(index + 1) % BACKGROUNDS.length];
    changes.push('backdrop');
  }
  if (/(bright|light|亮)/.test(text)) {
    next.brightness = clamp(next.brightness + 0.07, 0.8, 1.2);
    changes.push('brighter');
  }
  if (/(dark|moody|暗)/.test(text)) {
    next.brightness = clamp(next.brightness - 0.07, 0.8, 1.2);
    next.vignette = clamp(next.vignette + 0.09, 0, 0.8);
    changes.push('darker');
  }

  const quoted = request.match(/"([^"]{2,32})"/);
  const year = request.match(/\b(18|19|20)\d{2}\b/);
  if (quoted?.[1]) {
    next.caption = quoted[1];
    changes.push('caption');
  } else if (year?.[0]) {
    next.caption = year[0];
    changes.push('caption');
  }

  if (changes.length === 0) {
    const random = mulberry32(seedOf(request, base.seed));
    next.warmth = clamp(next.warmth + (random() - 0.5) * 0.1, 0, 1);
    next.grain = clamp(next.grain + (random() - 0.5) * 0.16, 0, 1);
    changes.push('refined');
  }

  return { params: next, changes };
}

export function editVersion(project: StudioProject, baseVersionId: string | undefined, request: string): ArtworkVersion {
  const base =
    project.versions.find((version) => version.id === baseVersionId) ??
    project.versions[project.versions.length - 1];
  const current = base?.params ?? artworkParams(project.styleId ?? 'classic-painting', 1);
  const { params } = applyRequest(current, request);
  const index = project.versions.length + 1;

  return {
    id: `ver_${Date.now().toString(36)}${index}`,
    params,
    label: label(index),
    promptSummary: request.slice(0, 120),
    parentVersionId: base?.id,
    createdAt: new Date().toISOString(),
  };
}

export function evaluateVersion(params: ArtworkParams): { score: number; notes: string[] } {
  const notes: string[] = [];
  let score = 88;
  if (params.contrast < 0.95) {
    notes.push('Low contrast — the subject may print flat.');
    score -= 6;
  }
  if (params.brightness > 1.1) {
    notes.push('Highlights are close to clipping.');
    score -= 4;
  }
  if (params.grain > 0.65) {
    notes.push('Heavy grain will be visible at A2 and above.');
    score -= 3;
  }
  if (notes.length === 0) notes.push('Good tonal range for print at all sizes.');
  return { score, notes };
}
