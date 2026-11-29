import type { CSSProperties } from 'react';
import type { ArtworkParams } from '@/domain/models';
import { GRAIN_TEXTURE, hexToRgba } from '@/domain/color';
import { buildFilter, washAlphaFor } from '@/infrastructure/artwork/filter';
import { BACKGROUND_SWATCHES } from '@/infrastructure/catalog/styles';
import { GenerativeArt } from './GenerativeArt';

interface ArtworkImageProps {
  params: ArtworkParams;
  /** Uploaded photo or demo painting. Without one a generated composition is used. */
  sourceImage?: string;
  className?: string;
}

/**
 * Server-rendered artwork: photo grade + backdrop wash + paper grain + vignette.
 * Everything is CSS/SVG, so no client JavaScript is needed to display a piece.
 */
export function ArtworkImage({ params, sourceImage, className }: ArtworkImageProps) {
  const swatch = BACKGROUND_SWATCHES.find((item) => item.id === params.background) ?? BACKGROUND_SWATCHES[0];
  const washAlpha = washAlphaFor(params);
  const wash = `linear-gradient(${140 + params.composition * 70}deg, ${hexToRgba(swatch.color, washAlpha)} 0%, ${hexToRgba(
    swatch.color,
    0,
  )} 68%)`;

  const photoStyle: CSSProperties = {
    filter: buildFilter(params),
    transform: `scale(${(1 + params.composition * 0.18).toFixed(3)})`,
    objectPosition: `${(50 + (params.composition - 0.5) * 18).toFixed(1)}% 50%`,
  };

  return (
    <div className={className ? `artwork ${className}` : 'artwork'}>
      {sourceImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="artwork__photo" src={sourceImage} alt="" draggable={false} style={photoStyle} />
      ) : (
        <GenerativeArt params={params} className="artwork__generative" />
      )}
      <span
        className="artwork__wash"
        style={{ backgroundImage: wash, mixBlendMode: params.background === 'ink' ? 'screen' : 'soft-light' }}
      />
      <span className="artwork__grain" style={{ backgroundImage: GRAIN_TEXTURE, opacity: params.grain * 0.55 }} />
      <span className="artwork__vignette" style={{ opacity: params.vignette * 0.6 }} />
    </div>
  );
}
