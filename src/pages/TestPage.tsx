import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { formatEur } from '../api/format';
import { BoardColumn } from '../components/game/BoardColumn';
import { GameOverBanner } from '../components/game/GameOverBanner';
import { BanIcon } from '../components/icons';
import { MoveList } from '../chess/MoveList';
import { formatDuration } from '../game/duration';
import { listLocalGames } from '../game/localGames';
import { loadGame, saveGame } from '../game/persistence';
import type { GameRecord } from '../game/record';
import { useGameRecord } from '../game/useGameRecord';
import { useGameSession } from '../game/useGameSession';
import { useSettings } from '../settings/useSettings';
import { ratingSummary } from '../stats/rating';
import { useEstimates } from '../usage/useEstimates';
import { MissingGame } from './PlayPage';
import { ResumeGame } from './ResumeGame';
import './GamePage.css';
import './TestPage.css';

export function TestPage() {
  const { id } = useParams();
  const state = useGameRecord(id, loadGame);
  if (!id) return <ResumeGame mode="test" />;
  if (state.status === 'loading') return <p className="muted">Chargement de la partie…</p>;
  if (state.status === 'missing') return <MissingGame />;
  return <TestGame key={state.record.id} record={state.record} />;
}

function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [active]);
  return now;
}

function TestGame({ record }: { record: GameRecord }) {
  const { settings } = useSettings();
  const navigate = useNavigate();
  const session = useGameSession(record, { sound: settings.sound, onChange: saveGame });
  const { game } = session;
  const over = game.status.over;
  const now = useNow(!over);
  const [drawAnswer, setDrawAnswer] = useState<string | null>(null);
  const [offering, setOffering] = useState(false);
  const [rating] = useState(() => ratingSummary(listLocalGames()).rating);
  const estimates = useEstimates();
  const reviewCost =
    estimates && estimates !== 'error' ? `≈ ${formatEur(estimates.reviewEur)}` : '—';

  const started = Date.parse(record.createdAt);
  const ended = session.record.endedAt ? Date.parse(session.record.endedAt) : now;

  async function offerDraw() {
    setOffering(true);
    const accepted = await session.offerDraw();
    setOffering(false);
    setDrawAnswer(accepted ? null : 'Le bot refuse la nulle et continue la partie.');
  }

  async function finish() {
    await saveGame(session.record, { immediate: true });
    void navigate(`/review/${record.id}`);
  }

  return (
    <div className="game-page">
      <div className="game-page__body">
        <BoardColumn session={session} playerName={settings.playerName} playerRating={rating} />
        <aside aria-labelledby="test-title" className="panel game-page__side test-panel">
          <div className="test-panel__head">
            <h1 id="test-title">Mode test</h1>
            {!over && (
              <span className="test-panel__rec">
                <span aria-hidden="true" />
                Enregistrement
              </span>
            )}
          </div>
          <div className="notice notice--info">
            <BanIcon size={20} style={{ flexShrink: 0 }} />
            <span>
              Coach désactivé : aucune flèche, aucun conseil, aucun appel à l’IA pendant la partie.
              Ta partie est enregistrée et sera analysée coup par coup à la fin.
            </span>
          </div>
          <GameOverBanner
            status={game.status}
            playerColor={session.playerColor}
            reviewHref={`/review/${record.id}`}
          />
          <div className="test-panel__moves">
            <span className="section-label">Coups joués</span>
            <MoveList sans={game.history.map((m) => m.san)} />
          </div>
          <div className="test-panel__tiles">
            <div className="tile">
              <span className="tile__label">Durée</span>
              <span className="tile__value tabular">{formatDuration(ended - started)}</span>
            </div>
            <div className="tile">
              <span className="tile__label">Coups</span>
              <span className="tile__value tabular">{game.history.length}</span>
            </div>
            <div className="tile">
              <span className="tile__label">Coût IA</span>
              <span className="tile__value tabular">{formatEur(0)}</span>
            </div>
          </div>
          {!over && (
            <div className="button-pair">
              <button
                type="button"
                className="btn"
                onClick={() => void offerDraw()}
                disabled={offering}
              >
                {offering ? 'Le bot réfléchit…' : '½ Proposer nulle'}
              </button>
              <button type="button" className="btn" onClick={session.resign}>
                Abandonner
              </button>
            </div>
          )}
          {drawAnswer && (
            <p className="muted" role="status">
              {drawAnswer}
            </p>
          )}
          <button
            type="button"
            className="btn btn--primary btn--hero"
            onClick={() => void finish()}
          >
            Terminer et voir la revue
          </button>
          <p className="test-panel__cost">
            La revue complète coûte {reviewCost} (une seule analyse en fin de partie).
          </p>
        </aside>
      </div>
    </div>
  );
}
