import type { AnalysisFrequency } from '../../shared/appSettings';
import type { UsageResponse } from '../api/client';
import { formatEur, formatTokens } from '../api/format';
import { BudgetRing } from './BudgetRing';
import './UsageCard.css';

/** Player moves in the "40-move game" estimate of the mockup. */
const MOVES_PER_GAME = 40;

interface UsageCardProps {
  usage: UsageResponse | null;
  error: string | null;
  frequency: AnalysisFrequency;
  onFrequency: (frequency: AnalysisFrequency) => void;
}

export function UsageCard({ usage, error, frequency, onFrequency }: UsageCardProps) {
  const game = usage?.game;
  const perMove = usage?.perCoachCallEur ?? null;
  return (
    <section aria-labelledby="usage-title" className="panel usage">
      <h2 id="usage-title" className="visually-hidden">
        Consommation de l’API
      </h2>
      <div className="usage__top">
        <BudgetRing spentEur={usage?.month.costEur ?? 0} budgetEur={usage?.budgetEur ?? 0} />
        <div className="usage__numbers">
          <span className="section-label">Conso API ce mois</span>
          <span className="usage__month tabular">
            {usage ? formatEur(usage.month.costEur) : '—'}{' '}
            <span className="usage__budget">/ {usage ? formatEur(usage.budgetEur) : '—'}</span>
          </span>
          <span className="usage__game">
            {error ??
              (game
                ? `Cette partie : ${formatEur(game.costEur)} · ${game.calls} appel${game.calls > 1 ? 's' : ''} · ${formatTokens(game.inputTokens + game.outputTokens)} jetons`
                : 'Chargement…')}
          </span>
        </div>
      </div>
      <div className="usage__tiles">
        <div className="tile">
          <span className="tile__label">Moteur d’échecs</span>
          <span className="tile__value">Local · gratuit</span>
        </div>
        <div className="tile">
          <span className="tile__label">Explications IA</span>
          <span className="tile__value">
            {perMove === null ? '—' : `≈ ${formatEur(perMove)} / coup`}
          </span>
        </div>
      </div>
      <div className="usage__frequency" role="group" aria-labelledby="usage-frequency">
        <span id="usage-frequency" className="usage__frequency-label">
          Fréquence d’analyse IA
        </span>
        <div className="two-columns">
          <button
            type="button"
            className="choice"
            aria-pressed={frequency === 'every'}
            onClick={() => onFrequency('every')}
          >
            À chaque coup
          </button>
          <button
            type="button"
            className="choice"
            aria-pressed={frequency === 'demand'}
            onClick={() => onFrequency('demand')}
          >
            Sur demande
          </button>
        </div>
        <span className="usage__note">
          {frequency === 'every'
            ? `Estimation pour une partie de ${MOVES_PER_GAME} coups : ${perMove === null ? '—' : `≈ ${formatEur(perMove * MOVES_PER_GAME)}`}`
            : 'L’IA n’explique que quand tu cliques « Analyser » : tu paies seulement ces coups-là.'}
        </span>
      </div>
    </section>
  );
}
