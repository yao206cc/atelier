import { scenePalette, buildScene } from '@/infrastructure/artwork/scene';
import type { ArtworkParams } from '@/domain/models';

/** Deterministic SVG composition, rendered on the server. */
export function GenerativeArt({ params, className }: { params: ArtworkParams; className?: string }) {
  const palette = scenePalette(params);
  const scene = buildScene(params);
  const uid = `${params.styleId}-${params.seed}`;
  const skyId = `sky-${uid}`;
  const blurId = `blur-${uid}`;

  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Generative demo artwork"
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor={palette[0]} />
          <stop offset="100%" stopColor={palette[4] ?? palette[1]} />
        </linearGradient>
        <filter id={blurId} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      <rect width="100" height="100" fill={`url(#${skyId})`} />

      {scene.shapes.map((shape, index) => {
        const style = shape.blend && shape.blend !== 'normal' ? { mixBlendMode: shape.blend } : undefined;
        const filter = shape.blur ? `url(#${blurId})` : undefined;
        if (shape.kind === 'ellipse') {
          return (
            <ellipse
              key={index}
              cx={shape.cx}
              cy={shape.cy}
              rx={shape.rx}
              ry={shape.ry}
              fill={shape.fill}
              opacity={shape.opacity}
              filter={filter}
              style={style}
              transform={shape.rotate ? `rotate(${shape.rotate} ${shape.cx} ${shape.cy})` : undefined}
            />
          );
        }
        if (shape.kind === 'rect') {
          return (
            <rect
              key={index}
              x={shape.x}
              y={shape.y}
              width={shape.width}
              height={shape.height}
              fill={shape.fill}
              opacity={shape.opacity}
              filter={filter}
              style={style}
            />
          );
        }
        return <path key={index} d={shape.d} fill={shape.fill} opacity={shape.opacity} style={style} />;
      })}

      {scene.strokes.map((stroke, index) => (
        <path
          key={`stroke-${index}`}
          d={stroke.d}
          stroke={palette[(index % 3) + 1] ?? palette[1]}
          strokeWidth={scene.strokeWidths}
          strokeLinecap="round"
          fill="none"
          opacity={stroke.opacity}
        />
      ))}
    </svg>
  );
}
