import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { getBot } from '../bots/bots';
import { END_REASON_LABELS } from '../chess/game';
import { PieceAvatar } from '../components/game/PlayerBar';
import { listGames } from '../game/persistence';
import { countPlies } from '../game/pgn';
import { gamePath, playerOutcome, type GameRecord } from '../game/record';
import './GamesPage.css';

const OUTCOME = {
  win: { text: 'Victoire', className: 'games__result--win' },
  loss: { text: 'Défaite', className: 'games__result--loss' },
  draw: { text: 'Nulle', className: 'games__result--draw' },
} as const;

const DATE = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });

export function GamesPage() {
  const [games, setGames] = useState<GameRecord[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    void listGames().then((list) => {
      if (!cancelled) setGames(list);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="games">
      <h1 className="page-title">Revues de parties</h1>
      {games === null && <p className="muted">Chargement…</p>}
      {games?.length === 0 && (
        <div className="panel">
          <p>Aucune partie pour l’instant.</p>
          <Link to="/new" className="btn btn--primary">
            Nouvelle partie
          </Link>
        </div>
      )}
      {games && games.length > 0 && (
        <ul className="games__list">
          {games.map((game) => {
            const bot = getBot(game.botId);
            const outcome = playerOutcome(game);
            const moves = Math.ceil(countPlies(game.pgn) / 2);
            return (
              <li key={game.id} className="games__item">
                <PieceAvatar piece={bot.piece} />
                <div className="games__main">
                  <span className="games__title">
                    {bot.name} ({bot.elo.toLocaleString('fr-FR')}) ·{' '}
                    {game.mode === 'coach' ? 'Partie coachée' : 'Mode test'}
                  </span>
                  <span className="muted games__meta">
                    {DATE.format(new Date(game.createdAt))} ·{' '}
                    {game.playerColor === 'w' ? 'Blancs' : 'Noirs'} · {moves} coup
                    {moves > 1 ? 's' : ''}
                    {game.endReason ? ` · ${END_REASON_LABELS[game.endReason]}` : ''}
                  </span>
                </div>
                <span className={'games__result ' + (outcome ? OUTCOME[outcome].className : '')}>
                  {outcome ? OUTCOME[outcome].text : 'En cours'}
                </span>
                <div className="games__actions">
                  {!game.result && (
                    <Link to={gamePath(game)} className="btn btn--ghost">
                      Reprendre
                    </Link>
                  )}
                  <Link to={`/review/${game.id}`} className="btn btn--primary">
                    Revue
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
