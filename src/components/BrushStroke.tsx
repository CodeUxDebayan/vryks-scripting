import { useId, useMemo } from 'react';
import { brush, type BrushOpts, type Pt } from '../lib/brush';

type Props = BrushOpts & { pts: Pt[]; className?: string };

/**
 * A calligraphic stroke revealed through a mask that is painted along the
 * centreline. Tween the mask path's stroke-dashoffset (the [data-draw]
 * element) from 1 to 0 to paint the stroke.
 */
export function BrushStroke({ pts, className, ...o }: Props) {
  const id = 'b' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const key = JSON.stringify(pts);
  const g = useMemo(
    () => brush(pts, o),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, o.w, o.seed, o.entry, o.exit, o.hairs, o.swell, o.jitter],
  );
  return (
    <g className={'brush ' + (className ?? '')}>
      <mask id={id} maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="12000" height="12000">
        <path
          d={g.center}
          pathLength={1}
          strokeDasharray="1 1.2"
          strokeDashoffset={1.04}
          data-draw=""
          stroke="#fff"
          strokeWidth={o.w * 2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </mask>
      <g mask={`url(#${id})`}>
        <path d={g.body} className="brush-body" />
        {g.hairs.map((h, i) => (
          <path key={i} d={h.d} pathLength={1} strokeDasharray={h.dash} strokeWidth={h.w} className="brush-hair" />
        ))}
      </g>
    </g>
  );
}

/** A thin hairline that paints itself with the same draw protocol. */
export function Hair({ d, className }: { d: string; className?: string }) {
  return (
    <path
      d={d}
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={1}
      data-draw=""
      className={'hair ' + (className ?? '')}
    />
  );
}
