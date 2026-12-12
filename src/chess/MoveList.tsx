import { moveRows, toFrenchSan } from './game';
import './MoveList.css';

interface MoveListProps {
  sans: readonly string[];
  /** 0-based ply to highlight (defaults to the last one). */
  currentPly?: number;
  onSelect?: (ply: number) => void;
}

export function MoveList({ sans, currentPly = sans.length - 1, onSelect }: MoveListProps) {
  if (sans.length === 0) {
    return <p className="move-list__empty">Aucun coup joué pour l’instant.</p>;
  }
  return (
    <ol className="move-list" aria-label="Coups joués">
      {moveRows(sans).map((row) => (
        <li key={row.number} className="move-list__row">
          <span className="move-list__number">{row.number}.</span>
          {[row.white, row.black].map((san, i) => {
            if (!san) return <span key={i} />;
            const ply = (row.number - 1) * 2 + i;
            const current = ply === currentPly;
            const text = toFrenchSan(san);
            return onSelect ? (
              <button
                key={i}
                type="button"
                className={'move-list__san' + (current ? ' move-list__san--current' : '')}
                aria-current={current ? 'step' : undefined}
                onClick={() => onSelect(ply)}
              >
                {text}
              </button>
            ) : (
              <span
                key={i}
                className={'move-list__san' + (current ? ' move-list__san--current' : '')}
              >
                {text}
              </span>
            );
          })}
        </li>
      ))}
    </ol>
  );
}
