import { Chess } from 'chess.js';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import type { ReviewMove } from '../../shared/review';
import { formatEur } from '../api/format';
import { ARROW_COLORS, type BoardArrow } from '../board/arrows';
import { Board } from '../board/Board';
import { getBot } from '../bots/bots';
import { gameFens, numberedSan } from '../chess/game';
import { LetterAvatar, PieceAvatar, PlayerBar } from '../components/game/PlayerBar';
import { listLocalGames } from '../game/localGames';
import { loadGame } from '../game/persistence';
import type { GameRecord } from '../game/record';
import { useGameRecord } from '../game/useGameRecord';
import { formatAccuracy } from '../review/accuracy';
import { ClassBadge } from '../review/ClassBadge';
import { CLASS_INFO, CLASS_ORDER, type MoveClass } from '../review/classify';
import { EvalCurve } from '../review/EvalCurve';
import { fallbackExplanation, resultLine } from '../review/reviewText';
import { useArrowKeys } from '../review/useArrowKeys';
import { useReview } from '../review/useReview';
import { useSettings } from '../settings/useSettings';
import { ratingSummary } from '../stats/rating';
import { MissingGame } from './PlayPage';
import '../components/game/BoardColumn.css';
import './ReviewPage.css';

export function ReviewPage() {
  const { id } = useParams();
  const state = useGameRecord(id, loadGame);
  if (state.status === 'loading') return <p className="muted">Chargement de la partie…</p>;
  if (state.status === 'missing') return <MissingGame />;
  return <ReviewView key={state.record.id} record={state.record} />;
}

const ARROW_BY_CLASS: Partial<Record<MoveClass, string>> = {
  blunder: ARROW_COLORS.gaf,
  mistake: ARROW_COLORS.err,
  inaccuracy: CLASS_INFO.inaccuracy.color,
};

function moveArrows(move: ReviewMove): BoardArrow[] {
  const arrows: BoardArrow[] = [];
  const showBest = move.best && move.best !== move.uci && move.cls !== 'book';
  if (showBest) {
    arrows.push({
      from: move.best!.slice(0, 2),
      to: move.best!.slice(2, 4),
      color: ARROW_COLORS.best,
      opacity: 0.85,
    });
  }
  arrows.push({
    from: move.uci.slice(0, 2),
    to: move.uci.slice(2, 4),
    color: ARROW_BY_CLASS[move.cls] ?? ARROW_COLORS.me,
    opacity: 0.85,
  });
  return arrows;
}

function ReviewView({ record }: { record: GameRecord }) {
  const { settings } = useSettings();
  const [rating] = useState(() => ratingSummary(listLocalGames()).rating);
  const review = useReview(record, { depth: settings.reviewDepth, playerRating: rating });
  const bot = getBot(record.botId);
  const botColor = record.playerColor === 'w' ? 'b' : 'w';

  const fens = useMemo(() => {
    const chess = new Chess();
    if (record.pgn.trim()) chess.loadPgn(record.pgn);
    const history = chess.history({ verbose: true });
    return gameFens(history, chess.fen());
  }, [record.pgn]);

  const moves = review.analysis?.moves ?? [];
  const mine = moves.filter((m) => m.mover === record.playerColor);
  const [index, setIndex] = useState(0);
  const current = mine[Math.min(index, mine.length - 1)];
  const go = (i: number) => setIndex(Math.max(0, Math.min(mine.length - 1, i)));
  useArrowKeys(
    () => go(index - 1),
    () => go(index + 1),
  );

  const counts = CLASS_ORDER.map((cls) => ({ cls, n: mine.filter((m) => m.cls === cls).length }));
  const reply = current ? moves[current.ply + 1] : undefined;
  const explanation = current
    ? (review.explanations?.byPly[current.ply] ?? fallbackExplanation(current))
    : null;
  const accuracy = review.analysis?.accuracy;
  const orientation = record.playerColor === 'w' ? 'white' : 'black';
  const shownFen = current ? fens[current.ply + 1]! : fens[0]!;

  function jumpToPosition(positionIndex: number) {
    // Position i follows ply i - 1: pick the last of my moves played up to there.
    let target = 0;
    mine.forEach((m, i) => {
      if (m.ply <= positionIndex - 1) target = i;
    });
    go(target);
  }

  return (
    <div className="review-page">
      <section aria-label="Échiquier" className="board-column">
        <PlayerBar
          avatar={<PieceAvatar piece={bot.piece} />}
          name={bot.name}
          rating={bot.elo}
          subtitle={botColor === 'w' ? 'Blancs' : 'Noirs'}
          clockMs={null}
          aside={
            <span className="muted">Précision {formatAccuracy(accuracy?.[botColor] ?? null)}</span>
          }
        />
        <Board
          fen={shownFen}
          orientation={orientation}
          lastMove={current ? { from: current.uci.slice(0, 2), to: current.uci.slice(2, 4) } : null}
          arrows={current ? moveArrows(current) : []}
          label="Échiquier de la revue"
        />
        <PlayerBar
          avatar={<LetterAvatar letter={settings.playerName.slice(0, 1).toUpperCase()} />}
          name={settings.playerName}
          rating={rating}
          subtitle={record.playerColor === 'w' ? 'Blancs' : 'Noirs'}
          clockMs={null}
          aside={
            <span className="muted">
              Précision {formatAccuracy(accuracy?.[record.playerColor] ?? null)}
            </span>
          }
        />
      </section>

      <aside aria-labelledby="review-title" className="panel review-panel">
        <div>
          <h1 id="review-title" className="review-panel__title">
            Revue de partie
          </h1>
          <span className="muted">{resultLine(record, fens.length - 1)}</span>
          {review.opening && <span className="review-panel__opening">{review.opening}</span>}
        </div>

        {review.phase !== 'ready' && (
          <ReviewProgress
            phase={review.phase}
            progress={review.progress}
            message={review.message}
          />
        )}

        {review.analysis && (
          <>
            <div className="review-panel__curve">
              <span className="section-label">Courbe d’évaluation</span>
              <EvalCurve
                evals={review.analysis.evals}
                current={current ? current.ply + 1 : 0}
                onSelect={jumpToPosition}
                label={`Courbe d’évaluation sur ${review.analysis.evals.length - 1} demi-coups`}
              />
            </div>

            <ul className="review-panel__counts" aria-label="Tes coups par catégorie">
              {counts.map(({ cls, n }) => (
                <li key={cls}>
                  <ClassBadge cls={cls} />
                  <span className="review-panel__count tabular">{n}</span>
                  <span className="review-panel__count-label">{CLASS_INFO[cls].label}</span>
                </li>
              ))}
            </ul>

            {review.explanations?.summary && (
              <div className="notice notice--info">
                <div>
                  <span className="notice__title review-panel__summary-title">Résumé du coach</span>
                  {review.explanations.summary}
                </div>
              </div>
            )}
            {review.explainStatus === 'loading' && (
              <p className="muted" role="status">
                Le coach rédige les explications…
              </p>
            )}
            {review.message && review.phase === 'ready' && (
              <p className="notice notice--info" role="status">
                {review.message}
              </p>
            )}

            {current ? (
              <div className="review-card" aria-live="polite">
                <div className="review-card__head">
                  <ClassBadge cls={current.cls} size={30} />
                  <span className="review-card__san">{numberedSan(current.ply, current.san)}</span>
                  <span
                    className="review-card__label"
                    style={{ color: CLASS_INFO[current.cls].color }}
                  >
                    {CLASS_INFO[current.cls].label}
                  </span>
                </div>
                {current.bestSan && current.best !== current.uci && current.cls !== 'book' && (
                  <span className="review-card__best">
                    Meilleur coup : {numberedSan(current.ply, current.bestSan)}
                  </span>
                )}
                <span className="review-card__note">{explanation}</span>
                {reply && (
                  <span className="review-card__reply">
                    Réponse du bot : {numberedSan(reply.ply, reply.san)}
                  </span>
                )}
              </div>
            ) : (
              <p className="muted">Aucun coup à revoir dans cette partie.</p>
            )}

            <div className="button-pair">
              <button
                type="button"
                className="btn"
                onClick={() => go(index - 1)}
                disabled={index === 0}
              >
                ‹ Coup précédent
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => go(index + 1)}
                disabled={index >= mine.length - 1}
              >
                Coup suivant ›
              </button>
            </div>

            <div className="review-panel__list">
              <span className="section-label" id="my-moves">
                Tes coups
              </span>
              <ol aria-labelledby="my-moves">
                {mine.map((m, i) => {
                  const answer = moves[m.ply + 1];
                  return (
                    <li key={m.ply}>
                      <button
                        type="button"
                        className="review-move"
                        aria-current={i === index ? 'step' : undefined}
                        onClick={() => go(i)}
                      >
                        <ClassBadge cls={m.cls} />
                        <span className="review-move__san">{numberedSan(m.ply, m.san)}</span>
                        <span className="review-move__reply">
                          {answer ? numberedSan(answer.ply, answer.san) : ''}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </>
        )}

        <div className="review-panel__footer">
          <span className="review-legend">
            <span style={{ background: ARROW_COLORS.best }} />
            Meilleur coup
          </span>
          <span className="review-legend">
            <span style={{ background: ARROW_COLORS.gaf }} />
            Coup joué
          </span>
          <span className="review-panel__cost">Coût de la revue : {formatEur(review.costEur)}</span>
        </div>
        <Link to="/games" className="btn btn--ghost">
          Toutes les parties
        </Link>
      </aside>
    </div>
  );
}

function ReviewProgress({
  phase,
  progress,
  message,
}: {
  phase: string;
  progress: { done: number; total: number };
  message: string | null;
}) {
  if (phase === 'error') {
    return (
      <p className="notice notice--warn" role="alert">
        {message}
      </p>
    );
  }
  const percent = progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;
  return (
    <div className="review-progress">
      <span className="muted">
        {phase === 'loading'
          ? 'Préparation de l’analyse…'
          : `Stockfish analyse la partie : position ${progress.done} sur ${progress.total}`}
      </span>
      <progress
        max={100}
        value={phase === 'loading' ? undefined : percent}
        aria-label="Progression de l’analyse"
      />
    </div>
  );
}
