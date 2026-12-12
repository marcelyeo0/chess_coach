import { useId, useMemo, useRef, useState, type PointerEvent } from 'react';
import { ARROW_OPACITY, ARROW_WIDTH, type BoardArrow } from './arrows';
import { describePosition, pieceName } from './describe';
import {
  arrowLine,
  displayedSquares,
  isLightSquare,
  parseFenPieces,
  pointToSquare,
  squareToGrid,
  type Orientation,
} from './geometry';
import { needsPromotion, PROMOTION_PIECES, resolveClick, type PromotionPiece } from './interaction';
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
  /** Legal destinations per origin square. Empty or missing: the board is read-only. */
  dests?: ReadonlyMap<string, readonly string[]>;
  onMove?: (from: string, to: string, promotion?: PromotionPiece) => void;
}

const EMPTY_DESTS: ReadonlyMap<string, readonly string[]> = new Map();
const DRAG_THRESHOLD_PX = 4;

interface DragState {
  from: string;
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  moved: boolean;
  wasSelected: boolean;
}

export function Board({
  fen,
  orientation = 'white',
  lastMove = null,
  arrows = [],
  checkSquare = null,
  label = 'Échiquier',
  dests = EMPTY_DESTS,
  onMove,
}: BoardProps) {
  const descriptionId = useId();
  const markerPrefix = useId().replace(/:/g, '');
  const boardRef = useRef<HTMLDivElement>(null);
  const pieces = useMemo(() => parseFenPieces(fen), [fen]);
  const squares = useMemo(() => displayedSquares(orientation), [orientation]);
  const markerColors = [...new Set(arrows.map((a) => a.color))];
  const interactive = Boolean(onMove) && dests.size > 0;

  const [selected, setSelected] = useState<string | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [promotion, setPromotion] = useState<{ from: string; to: string } | null>(null);

  // A new position (move played, preview step) clears any pending interaction.
  const [shownFen, setShownFen] = useState(fen);
  if (shownFen !== fen) {
    setShownFen(fen);
    setSelected(null);
    setDrag(null);
    setPromotion(null);
  }

  const targets = selected ? (dests.get(selected) ?? []) : [];

  function tryMove(from: string, to: string) {
    if (!onMove || !dests.get(from)?.includes(to)) return false;
    if (needsPromotion(pieces.get(from), to)) {
      setPromotion({ from, to });
      return true;
    }
    setSelected(null);
    onMove(from, to);
    return true;
  }

  function handleSquareActivate(square: string) {
    if (!interactive || promotion) return;
    const result = resolveClick(selected, square, dests);
    if (result.type === 'move') tryMove(result.from, result.to);
    else if (result.type === 'select') setSelected(result.square);
    else setSelected(null);
  }

  function localPoint(e: PointerEvent) {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return null;
    return { x: e.clientX - rect.left, y: e.clientY - rect.top, size: rect.width };
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (!interactive || promotion || e.button !== 0) return;
    const p = localPoint(e);
    if (!p) return;
    const square = pointToSquare(p.x, p.y, p.size, orientation);
    if (!square) return;
    if (selected && selected !== square && dests.get(selected)?.includes(square)) {
      tryMove(selected, square);
      return;
    }
    if ((dests.get(square)?.length ?? 0) === 0) {
      setSelected(null);
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({
      from: square,
      pointerId: e.pointerId,
      startX: p.x,
      startY: p.y,
      x: p.x,
      y: p.y,
      moved: false,
      wasSelected: selected === square,
    });
    setSelected(square);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const p = localPoint(e);
    if (!p) return;
    const moved =
      drag.moved || Math.hypot(p.x - drag.startX, p.y - drag.startY) > DRAG_THRESHOLD_PX;
    setDrag({ ...drag, x: p.x, y: p.y, moved });
  }

  function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const p = localPoint(e);
    setDrag(null);
    if (!p) return;
    if (drag.moved) {
      const target = pointToSquare(p.x, p.y, p.size, orientation);
      if (!target || target === drag.from || !tryMove(drag.from, target)) {
        // Dropped outside a legal square: keep the piece selected.
        setSelected(drag.from);
      }
      return;
    }
    if (drag.wasSelected) setSelected(null);
  }

  const dragging = drag?.moved ? drag : null;
  const draggedPiece = dragging ? pieces.get(dragging.from) : undefined;

  return (
    <div
      ref={boardRef}
      className={'board' + (interactive ? ' board--interactive' : '')}
      role="group"
      aria-label={label}
      aria-describedby={descriptionId}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => setDrag(null)}
    >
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
          const isTarget = targets.includes(square);
          const classes = [
            'board__square',
            light ? 'board__square--light' : 'board__square--dark',
            highlighted ? 'board__square--last' : '',
            square === selected ? 'board__square--selected' : '',
            square === checkSquare ? 'board__square--check' : '',
          ]
            .filter(Boolean)
            .join(' ');
          const content = (
            <>
              {col === 0 && <span className="board__coord board__coord--rank">{square[1]}</span>}
              {row === 7 && <span className="board__coord board__coord--file">{square[0]}</span>}
              {piece && (
                <img
                  className={
                    'board__piece' + (dragging?.from === square ? ' board__piece--ghosted' : '')
                  }
                  src={`/pieces/${piece}.svg`}
                  alt={interactive ? '' : `${pieceName(piece)} en ${square}`}
                  draggable={false}
                />
              )}
              {isTarget && (
                <span
                  className={piece ? 'board__hint board__hint--capture' : 'board__hint'}
                  aria-hidden="true"
                />
              )}
            </>
          );
          if (!interactive) {
            return (
              <div key={square} className={classes} data-square={square}>
                {content}
              </div>
            );
          }
          const name = piece ? pieceName(piece) : 'case vide';
          const extra =
            square === selected ? ', sélectionnée' : isTarget ? ', destination possible' : '';
          return (
            <button
              key={square}
              type="button"
              className={classes}
              data-square={square}
              aria-label={`${square}, ${name}${extra}`}
              onClick={(e) => {
                // Pointer input is handled on the board; this path serves the keyboard.
                if (e.detail === 0) handleSquareActivate(square);
              }}
            >
              {content}
            </button>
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
      {dragging && draggedPiece && (
        <img
          className="board__drag"
          src={`/pieces/${draggedPiece}.svg`}
          alt=""
          aria-hidden="true"
          style={{ left: dragging.x, top: dragging.y }}
        />
      )}
      {promotion && (
        <div className="board__promotion" role="dialog" aria-label="Choix de la promotion">
          <p className="board__promotion-title">Promotion</p>
          <div className="board__promotion-choices">
            {PROMOTION_PIECES.map(({ piece, label: pieceLabel }) => {
              const color = pieces.get(promotion.from)?.[0] ?? 'w';
              return (
                <button
                  key={piece}
                  type="button"
                  className="board__promotion-choice"
                  aria-label={pieceLabel}
                  onClick={() => {
                    const { from, to } = promotion;
                    setPromotion(null);
                    setSelected(null);
                    onMove?.(from, to, piece);
                  }}
                >
                  <img src={`/pieces/${color}${piece.toUpperCase()}.svg`} alt="" />
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className="board__promotion-cancel"
            onClick={() => {
              setPromotion(null);
              setSelected(null);
            }}
          >
            Annuler
          </button>
        </div>
      )}
    </div>
  );
}
