import type { MouseEvent } from 'react';
import type { Score } from '../engine/uci';
import { curvePoints, HEIGHT, indexAt, WIDTH } from './curve';

interface EvalCurveProps {
  evals: readonly Score[];
  /** Index of the position shown on the board. */
  current: number;
  onSelect: (positionIndex: number) => void;
  label: string;
}

export function EvalCurve({ evals, current, onSelect, label }: EvalCurveProps) {
  const markX = evals.length > 1 ? (current * WIDTH) / (evals.length - 1) : 0;
  const handleClick = (event: MouseEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    onSelect(indexAt(event.clientX - box.left, box.width, evals.length));
  };
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="eval-curve"
      role="img"
      aria-label={label}
      onClick={handleClick}
    >
      <rect x="0" y="0" width={WIDTH} height={HEIGHT} fill="#403d39" />
      <polygon points={curvePoints(evals)} fill="#e8e6e3" />
      <line
        x1="0"
        y1={HEIGHT / 2}
        x2={WIDTH}
        y2={HEIGHT / 2}
        stroke="#8b8987"
        strokeWidth="0.6"
        strokeDasharray="3 3"
      />
      <line x1={markX} y1="0" x2={markX} y2={HEIGHT} stroke="#ffaa00" strokeWidth="2" />
    </svg>
  );
}
