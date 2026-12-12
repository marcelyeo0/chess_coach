import { Link, useParams } from 'react-router';
import { BoardColumn } from '../components/game/BoardColumn';
import { Dashboard } from '../components/game/Dashboard';
import { EvalBar } from '../components/game/EvalBar';
import { GameOverBanner } from '../components/game/GameOverBanner';
import { saveLocalGame } from '../game/localGames';
import type { GameRecord } from '../game/record';
import { useGameRecord } from '../game/useGameRecord';
import { useGameInsights } from '../game/useGameInsights';
import { useGameSession } from '../game/useGameSession';
import { useSettings } from '../settings/useSettings';
import { ResumeGame } from './ResumeGame';
import './GamePage.css';

export function PlayPage() {
  const { id } = useParams();
  const state = useGameRecord(id);
  if (!id) return <ResumeGame mode="coach" />;
  if (state.status === 'loading') return <p className="muted">Chargement de la partie…</p>;
  if (state.status === 'missing') return <MissingGame />;
  return <CoachedGame key={state.record.id} record={state.record} />;
}

export function MissingGame() {
  return (
    <div className="panel">
      <h1 className="page-title">Partie introuvable</h1>
      <p className="muted">Cette partie n’existe pas ou a été supprimée.</p>
      <Link to="/new" className="btn btn--primary">
        Nouvelle partie
      </Link>
    </div>
  );
}

function CoachedGame({ record }: { record: GameRecord }) {
  const { settings } = useSettings();
  const session = useGameSession(record, { sound: settings.sound, onChange: saveLocalGame });
  const insights = useGameInsights(session, { depth: settings.coachDepth, multipv: 3 });
  const orientation = session.playerColor === 'w' ? 'white' : 'black';

  return (
    <div className="game-page">
      <Dashboard {...insights.dashboard} />
      <div className="game-page__body">
        <BoardColumn
          session={session}
          playerName={settings.playerName}
          playerRating={insights.dashboard.rating}
          evalBar={<EvalBar score={insights.evalScore} orientation={orientation} />}
        />
        <aside aria-label="Coach IA" className="game-page__side">
          <GameOverBanner
            status={session.game.status}
            playerColor={session.playerColor}
            reviewHref={`/review/${record.id}`}
          />
        </aside>
      </div>
    </div>
  );
}
