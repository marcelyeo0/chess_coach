import type { ReactNode } from 'react';
import { formatClock } from '../../game/clock';
import './PlayerBar.css';

interface PlayerBarProps {
  avatar: ReactNode;
  name: string;
  rating?: number | null;
  subtitle: string;
  /** Remaining time in ms; null shows "Sans chrono" (or nothing when `hideNoClock`). */
  clockMs: number | null;
  active?: boolean;
  /** Right-hand text used instead of the clock (e.g. accuracy in the review). */
  aside?: ReactNode;
}

export function PlayerBar({
  avatar,
  name,
  rating,
  subtitle,
  clockMs,
  active,
  aside,
}: PlayerBarProps) {
  const ratingText = rating ? ` (${rating.toLocaleString('fr-FR')})` : '';
  return (
    <div className="player-bar">
      <div className="player-bar__avatar">{avatar}</div>
      <div className="player-bar__text">
        <span className="player-bar__name">
          {name}
          <span className="player-bar__rating">{ratingText}</span>
        </span>
        <span className="player-bar__subtitle">{subtitle}</span>
      </div>
      {aside ??
        (clockMs === null ? (
          <div className="player-bar__clock player-bar__clock--none">Sans chrono</div>
        ) : (
          <div
            className={
              'player-bar__clock tabular' +
              (active ? ' player-bar__clock--active' : '') +
              (clockMs < 20_000 ? ' player-bar__clock--low' : '')
            }
            role="timer"
            aria-label={`Temps restant ${name} : ${formatClock(clockMs)}`}
          >
            {formatClock(clockMs)}
          </div>
        ))}
    </div>
  );
}

export function PieceAvatar({ piece }: { piece: string }) {
  return <img src={`/pieces/${piece}.svg`} alt="" className="player-bar__piece" />;
}

export function LetterAvatar({ letter }: { letter: string }) {
  return <span className="player-bar__letter">{letter}</span>;
}
