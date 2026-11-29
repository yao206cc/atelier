'use client';

import { useState, type CSSProperties } from 'react';
import type { ArtworkParams } from '@/domain/models';
import { ArtworkImage } from './ArtworkImage';

interface CompareSliderProps {
  image: string;
  params: ArtworkParams;
  ratio?: string;
  label?: string;
  beforeLabel: string;
  afterLabel: string;
}

const BEFORE_FILTER = 'grayscale(0.86) contrast(0.92) brightness(0.96) sepia(0.12)';

/**
 * The only client-side widget on the marketing pages: a draggable before/after.
 * It works with keyboard and touch through a native range input.
 */
export function CompareSlider({
  image,
  params,
  ratio = '4 / 5',
  label,
  beforeLabel,
  afterLabel,
}: CompareSliderProps) {
  const [split, setSplit] = useState(58);

  return (
    <figure className="compare" style={{ ['--split' as string]: `${split}%`, aspectRatio: ratio } as CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="compare__layer compare__before" src={image} alt={label ?? 'Original'} style={{ filter: BEFORE_FILTER }} />
      <div className="compare__after">
        <ArtworkImage params={{ ...params, composition: 0 }} sourceImage={image} />
      </div>
      <span className="compare__handle" aria-hidden="true">
        <span className="compare__grip">↔</span>
      </span>
      <span className="compare__tag compare__tag--before">{beforeLabel}</span>
      <span className="compare__tag compare__tag--after">{afterLabel}</span>
      <input
        className="compare__range"
        type="range"
        min={0}
        max={100}
        value={split}
        aria-label="Drag to compare the original with the artwork"
        onChange={(event) => setSplit(Number(event.target.value))}
      />
    </figure>
  );
}
