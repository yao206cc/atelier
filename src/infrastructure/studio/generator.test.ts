import { describe, expect, it } from 'vitest';
import { applyRequest, editVersion, generateOptions } from './generator';
import type { StudioProject } from '@/domain/studio';
import { artworkParams } from '../catalog/styles';

function project(overrides: Partial<StudioProject> = {}): StudioProject {
  return {
    id: 'proj_test',
    title: 'Sunday light, kitchen',
    story: 'The kitchen in the house we sold. Quiet Sunday morning.',
    styleId: 'classic-painting',
    materials: [],
    versions: [],
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('generateOptions', () => {
  it('is deterministic for the same brief', () => {
    const first = generateOptions(project());
    const second = generateOptions(project());
    expect(first.map((version) => version.params)).toEqual(second.map((version) => version.params));
  });

  it('always produces three labelled directions', () => {
    const options = generateOptions(project());
    expect(options).toHaveLength(3);
    expect(options.map((option) => option.label)).toEqual(['Option A', 'Option B', 'Option C']);
  });

  it('keeps every parameter inside a printable range', () => {
    for (const option of generateOptions(project())) {
      const { params } = option;
      expect(params.warmth).toBeGreaterThanOrEqual(0);
      expect(params.warmth).toBeLessThanOrEqual(1);
      expect(params.grain).toBeGreaterThanOrEqual(0);
      expect(params.grain).toBeLessThanOrEqual(1);
      expect(params.composition).toBeGreaterThan(0);
      expect(params.composition).toBeLessThan(1);
    }
  });
});

describe('applyRequest', () => {
  const base = artworkParams('classic-painting', 42);

  it('warms the palette on request', () => {
    const { params, changes } = applyRequest(base, 'make it warmer please');
    expect(changes).toContain('warmer');
    expect(params.warmth).toBeGreaterThan(base.warmth);
  });

  it('extracts a year into the caption', () => {
    const { params } = applyRequest(base, 'add the year 1998 under it');
    expect(params.caption).toBe('1998');
  });

  it('falls back to a gentle refinement instead of failing', () => {
    const { changes } = applyRequest(base, 'hmm');
    expect(changes).toContain('refined');
  });
});

describe('editVersion', () => {
  it('creates a new version that keeps the history', () => {
    const existing = generateOptions(project())[0];
    const withVersion = project({ versions: [existing], selectedVersionId: existing.id });
    const next = editVersion(withVersion, existing.id, 'a bit darker');
    expect(next.id).not.toBe(existing.id);
    expect(next.parentVersionId).toBe(existing.id);
    expect(next.params.brightness).toBeLessThan(existing.params.brightness);
  });
});
