import { useId, useMemo } from 'react';
import { ARROW_OPACITY, ARROW_WIDTH, type BoardArrow } from './arrows';
import { describePosition, pieceName } from './describe';
import {
  arrowLine,
  displayedSquares,
  isLightSquare,
  parseFenPieces,
  squareToGrid,
  type Orientation,
} from './geometry';
import './Board.css';

export interface BoardProps {
  fen: string;
  orientation?: Orientation;
  lastMove?: { from: string; to: string } | null;
  arrows?: BoardArrow[];
  /** Square of a king in check, highlighted in red. */
  checkSquare?: string | null;
  /** Accessible name of the board. */
  label?: string;
}

export function Board({
  fen,
  orientation = 'white',
  lastMove = null,
  arrows = [],
  checkSquare = null,
  label = 'Échiquier',
}: BoardProps) {
  const descriptionId = useId();
  const markerPrefix = useId().replace(/:/g, '');
  const pieces = useMemo(() => parseFenPieces(fen), [fen]);
  const squares = useMemo(() => displayedSquares(orientation), [orientation]);
  const markerColors = [...new Set(arrows.map((a) => a.color))];

  return (
    <div className="board" role="group" aria-label={label} aria-describedby={descriptionId}>
      <p id={descriptionId} className="visually-hidden">
        {describePosition(pieces)}
      </p>
      <div className="board__grid">
        {squares.map((square) => {
          const { col, row } = squareToGrid(square, orientation);
          const light = isLightSquare(square);
          const highlighted =
            lastMove !== null && (square === lastMove.from || square === lastMove.to);
          const piece = pieces.get(square);
          const classes = [
            'board__square',
            light ? 'board__square--light' : 'board__square--dark',
            highlighted ? 'board__square--last' : '',
            square === checkSquare ? 'board__square--check' : '',
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <div key={square} className={classes} data-square={square}>
              {col === 0 && <span className="board__coord board__coord--rank">{square[1]}</span>}
              {row === 7 && <span className="board__coord board__coord--file">{square[0]}</span>}
              {piece && (
                <img
                  className="board__piece"
                  src={`/pieces/${piece}.svg`}
                  alt={`${pieceName(piece)} en ${square}`}
                  draggable={false}
                />
              )}
            </div>
          );
        })}
      </div>
      <svg className="board__arrows" viewBox="0 0 800 800" aria-hidden="true">
        <defs>
          {markerColors.map((color, i) => (
            <marker
              key={color}
              id={`${markerPrefix}-ah-${i}`}
              viewBox="0 0 10 10"
              refX="2"
              refY="5"
              markerWidth="3.2"
              markerHeight="3.2"
              orient="auto"
            >
              <path d="M0,0 L10,5 L0,10 z" fill={color} />
            </marker>
          ))}
        </defs>
        {arrows.map((arrow, i) => {
          const line = arrowLine(arrow.from, arrow.to, orientation);
          const markerIndex = markerColors.indexOf(arrow.color);
          return (
            <line
              key={`${arrow.from}${arrow.to}${i}`}
              {...line}
              stroke={arrow.color}
              strokeWidth={ARROW_WIDTH}
              strokeLinecap="butt"
              opacity={arrow.opacity ?? ARROW_OPACITY}
              markerEnd={`url(#${markerPrefix}-ah-${markerIndex})`}
            />
          );
        })}
      </svg>
    </div>
  );
}
