import { useEffect, useState } from 'react';
import { formatEur } from '../api/format';
import { getBot } from '../bots/bots';
import { listGames } from '../game/persistence';
import type { GameRecord } from '../game/record';
import { RATING_START, ratingHistory } from '../stats/rating';
import { summarizeGames } from '../stats/summary';
import { useUsage } from '../usage/useUsage';
import './StatsPage.css';

function RatingChart({ points }: { points: number[] }) {
  const values = [RATING_START, ...points];
  const min = Math.min(...values) - 20;
  const max = Math.max(...values) + 20;
  const x = (i: number) => (values.length > 1 ? (i * 300) / (values.length - 1) : 0);
  const y = (v: number) => 90 - ((v - min) / (max - min)) * 80;
  const path = values
    .map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`)
    .join(' ');
  const last = Math.round(values.at(-1)!);
  return (
    <svg
      viewBox="0 0 300 100"
      className="stats__chart"
      role="img"
      aria-label={`Classement contre les bots : de ${RATING_START} à ${last} sur ${points.length} parties`}
    >
      <rect width="300" height="100" fill="var(--bg-inset)" rx="6" />
      <path d={path} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

export function StatsPage() {
  const [games, setGames] = useState<GameRecord[] | null>(null);
  const usage = useUsage(undefined);
  useEffect(() => {
    let cancelled = false;
    void listGames().then((list) => {
      if (!cancelled) setGames(list);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!games) {
    return (
      <div className="stats">
        <h1 className="page-title">Statistiques</h1>
        <p className="muted">Chargement…</p>
      </div>
    );
  }
  const summary = summarizeGames(games);
  const history = ratingHistory(games);
  const rating = Math.round(history.at(-1)?.rating ?? RATING_START);

  return (
    <div className="stats">
      <h1 className="page-title">Statistiques</h1>
      <div className="stats__tiles">
        <div className="tile">
          <span className="tile__label">Classement contre bots</span>
          <span className="stats__big tabular">{rating.toLocaleString('fr-FR')}</span>
        </div>
        <div className="tile">
          <span className="tile__label">Parties terminées</span>
          <span className="stats__big tabular">{summary.finished}</span>
        </div>
        <div className="tile">
          <span className="tile__label">Victoires · nulles · défaites</span>
          <span className="stats__big tabular">
            {summary.wins} · {summary.draws} · {summary.losses}
          </span>
        </div>
        <div className="tile">
          <span className="tile__label">Conso API ce mois</span>
          <span className="stats__big tabular">
            {usage.data ? formatEur(usage.data.month.costEur) : '—'}
          </span>
        </div>
      </div>

      <section className="panel stats__section" aria-labelledby="rating-title">
        <h2 id="rating-title">Évolution du classement</h2>
        {history.length === 0 ? (
          <p className="muted">Termine une partie pour voir ton classement évoluer.</p>
        ) : (
          <RatingChart points={history.map((p) => p.rating)} />
        )}
      </section>

      <section className="panel stats__section" aria-labelledby="bots-title">
        <h2 id="bots-title">Résultats par bot</h2>
        {summary.byBot.length === 0 ? (
          <p className="muted">Aucune partie terminée.</p>
        ) : (
          <table className="stats__table">
            <thead>
              <tr>
                <th scope="col">Bot</th>
                <th scope="col">Parties</th>
                <th scope="col">Victoires</th>
                <th scope="col">Nulles</th>
                <th scope="col">Défaites</th>
              </tr>
            </thead>
            <tbody>
              {summary.byBot.map((b) => {
                const bot = getBot(b.botId);
                return (
                  <tr key={b.botId}>
                    <th scope="row">
                      {bot.name} ({bot.elo.toLocaleString('fr-FR')})
                    </th>
                    <td>{b.games}</td>
                    <td>{b.wins}</td>
                    <td>{b.draws}</td>
                    <td>{b.losses}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        <p className="muted">
          {summary.coached} partie{summary.coached > 1 ? 's' : ''} coachée
          {summary.coached > 1 ? 's' : ''}, {summary.tests} en mode test.
        </p>
      </section>
    </div>
  );
}
