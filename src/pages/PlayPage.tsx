import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { CoachPanel, type CoachSelection } from '../coach/CoachPanel';
import { scenarioPreview } from '../coach/preview';
import { useCoach } from '../coach/useCoach';
import { BoardColumn } from '../components/game/BoardColumn';
import { Dashboard } from '../components/game/Dashboard';
import { EvalBar } from '../components/game/EvalBar';
import { GameOverBanner } from '../components/game/GameOverBanner';
import { loadGame, saveGame } from '../game/persistence';
import type { GameRecord } from '../game/record';
import { useGameRecord } from '../game/useGameRecord';
import { useGameInsights } from '../game/useGameInsights';
import { useGameSession } from '../game/useGameSession';
import { useSettings } from '../settings/useSettings';
import { UsageCard } from '../usage/UsageCard';
import { useUsage } from '../usage/useUsage';
import { ResumeGame } from './ResumeGame';
import './GamePage.css';

export function PlayPage() {
  const { id } = useParams();
  const state = useGameRecord(id, loadGame);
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
  const session = useGameSession(record, { sound: settings.sound, onChange: saveGame });
  const insights = useGameInsights(session, { depth: settings.coachDepth, multipv: 3 });
  const orientation = session.playerColor === 'w' ? 'white' : 'black';
  const { game } = session;
  const [frequency, setFrequency] = useState(settings.analysisFrequency);
  const coach = useCoach({
    enabled: !game.status.over,
    gameId: record.id,
    fen: game.fen,
    playerColor: session.playerColor,
    playerRating: insights.dashboard.rating ?? 1200,
    turn: game.turn,
    analysis: insights.analysis,
    book: insights.book,
    opening: insights.openingName,
    autoExplain: frequency === 'every',
  });

  // The preview belongs to one position: any move brings back the real board.
  const [selection, setSelection] = useState<{ fen: string; value: CoachSelection } | null>(null);
  const activeSelection = selection?.fen === game.fen ? selection.value : null;
  const selectedLine = activeSelection ? coach.scenarios[activeSelection.scenario] : undefined;
  const preview = selectedLine
    ? scenarioPreview(selectedLine, activeSelection!.step, session.playerColor)
    : null;
  const moveNumber = Math.floor(game.history.length / 2) + 1;
  const usage = useUsage(record.id, coach.callCount);

  return (
    <div className="game-page">
      <Dashboard {...insights.dashboard} />
      <div className="game-page__body">
        <BoardColumn
          session={session}
          playerName={settings.playerName}
          playerRating={insights.dashboard.rating}
          evalBar={<EvalBar score={insights.evalScore} orientation={orientation} />}
          // Step 0 starts from the real position: keep the board playable, with the arrows.
          preview={activeSelection && activeSelection.step > 0 ? preview : null}
          arrows={preview?.arrows}
        />
        <aside aria-label="Coach IA" className="game-page__side">
          <GameOverBanner
            status={game.status}
            playerColor={session.playerColor}
            reviewHref={`/review/${record.id}`}
          />
          <CoachPanel
            coach={coach}
            playerColor={session.playerColor}
            moveNumber={moveNumber}
            selection={activeSelection}
            onSelect={(value) => setSelection(value ? { fen: game.fen, value } : null)}
            gameOver={game.status.over}
          />
          <UsageCard
            usage={usage.data}
            error={usage.error}
            frequency={frequency}
            onFrequency={setFrequency}
          />
        </aside>
      </div>
    </div>
  );
}
