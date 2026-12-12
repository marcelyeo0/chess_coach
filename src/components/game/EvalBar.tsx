import { whiteWinPercent } from '../../analysis/winPercent';
import { formatScore, type Score } from '../../engine/uci';
import './EvalBar.css';

interface EvalBarProps {
  /** White point of view; null while unknown. */
  score: Score | null;
  orientation: 'white' | 'black';
}

function evalBarLabel(score: Score | null): string {
  if (!score) return 'Barre d’évaluation : calcul en cours';
  if (score.kind === 'mate') {
    const side = score.value > 0 ? 'les Blancs' : 'les Noirs';
    return `Barre d’évaluation : mat en ${Math.abs(score.value)} pour ${side}`;
  }
  if (Math.abs(score.value) < 15) return 'Barre d’évaluation : position équilibrée';
  const side = score.value > 0 ? 'les Blancs' : 'les Noirs';
  const pawns = (Math.abs(score.value) / 100).toFixed(1).replace('.', ',');
  return `Barre d’évaluation : avantage de ${pawns} pion pour ${side}`;
}

/** Vertical bar left of the board: the white part is White's winning chances. */
export function EvalBar({ score, orientation }: EvalBarProps) {
  const white = score ? Math.max(4, Math.min(96, whiteWinPercent(score))) : 50;
  const whiteAtBottom = orientation === 'white';
  return (
    <div
      className={'eval-bar' + (whiteAtBottom ? '' : ' eval-bar--flipped')}
      role="img"
      aria-label={evalBarLabel(score)}
    >
      <div className="eval-bar__white" style={{ height: `${white}%` }} />
      <span className="eval-bar__value">{score ? formatScore(score) : ''}</span>
    </div>
  );
}
