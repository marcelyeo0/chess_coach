import './Dashboard.css';

export interface DashboardProps {
  rating: number | null;
  ratingDelta: number | null;
  accuracy: string;
  opening: string;
  cadence: string;
}

export function Dashboard({ rating, ratingDelta, accuracy, opening, cadence }: DashboardProps) {
  return (
    <section aria-label="Tableau de bord" className="dashboard">
      <div className="dashboard__card">
        <span className="dashboard__label">Classement contre bots</span>
        <span className="dashboard__big tabular">
          {rating === null ? '—' : rating.toLocaleString('fr-FR')}
          {ratingDelta !== null && ratingDelta !== 0 && (
            <span
              className={'dashboard__delta' + (ratingDelta < 0 ? ' dashboard__delta--down' : '')}
            >
              {ratingDelta > 0 ? '+' : ''}
              {ratingDelta} cette semaine
            </span>
          )}
        </span>
      </div>
      <div className="dashboard__card">
        <span className="dashboard__label">Précision (partie)</span>
        <span className="dashboard__big tabular">{accuracy}</span>
      </div>
      <div className="dashboard__card">
        <span className="dashboard__label">Ouverture en cours</span>
        <span className="dashboard__text">{opening}</span>
      </div>
      <div className="dashboard__card">
        <span className="dashboard__label">Cadence</span>
        <span className="dashboard__text">{cadence}</span>
      </div>
    </section>
  );
}
