import { Link } from 'react-router';
import { END_REASON_LABELS, type GameStatus } from '../../chess/game';
import { playerOutcome } from '../../game/record';

interface GameOverBannerProps {
  status: GameStatus;
  playerColor: 'w' | 'b';
  reviewHref: string;
}

const OUTCOME_TEXT = { win: 'Victoire', loss: 'Défaite', draw: 'Nulle' } as const;

export function GameOverBanner({ status, playerColor, reviewHref }: GameOverBannerProps) {
  if (!status.over) return null;
  const outcome = playerOutcome({ result: status.result, playerColor });
  return (
    <div className="notice notice--info" role="status">
      <div>
        <strong>
          {outcome ? OUTCOME_TEXT[outcome] : 'Partie terminée'}
          {status.reason ? ` · ${END_REASON_LABELS[status.reason]}` : ''}
        </strong>
        <p>
          <Link to={reviewHref} className="btn btn--primary" style={{ marginTop: 10 }}>
            Voir la revue
          </Link>
        </p>
      </div>
    </div>
  );
}
