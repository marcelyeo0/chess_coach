import { ARROW_COLORS } from '../board/arrows';
import { SparkleIcon, WarningIcon } from '../components/icons';
import type { Color } from '../chess/game';
import type { CoachState, Scenario } from './useCoach';
import './CoachPanel.css';

export interface CoachSelection {
  scenario: number;
  step: number;
}

interface CoachPanelProps {
  coach: CoachState;
  playerColor: Color;
  moveNumber: number;
  selection: CoachSelection | null;
  onSelect: (selection: CoachSelection | null) => void;
  gameOver: boolean;
}

const SIDE = { w: 'aux Blancs', b: 'aux Noirs' } as const;

function intro(coach: CoachState, moveNumber: number, color: Color, gameOver: boolean): string {
  if (gameOver) return 'Partie terminée. Ouvre la revue pour analyser chaque coup.';
  switch (coach.status) {
    case 'waiting':
      return 'Le bot réfléchit. Les scénarios arrivent dès que c’est à toi.';
    case 'engine':
      return `Coup ${moveNumber}, ${SIDE[color]}. Stockfish calcule les meilleures lignes…`;
    case 'ready-to-ask':
      return `Coup ${moveNumber}. ${coach.scenarios.length} lignes calculées. Clique « Analyser » pour obtenir les explications.`;
    case 'loading':
      return `Coup ${moveNumber}. ${coach.scenarios.length} lignes calculées, le coach rédige les explications…`;
    default:
      return `Coup ${moveNumber}, ${SIDE[color]}. ${coach.scenarios.length} scénarios calculés. Clique sur un scénario pour afficher les flèches, puis avance coup par coup.`;
  }
}

export function CoachPanel({
  coach,
  playerColor,
  moveNumber,
  selection,
  onSelect,
  gameOver,
}: CoachPanelProps) {
  const selected = selection ? coach.scenarios[selection.scenario] : undefined;
  const showScenarios = !gameOver && coach.scenarios.length > 0;

  return (
    <section aria-labelledby="coach-title" className="panel coach">
      <div className="coach__head">
        <div className="coach__title">
          <SparkleIcon size={22} style={{ color: '#c07de0' }} />
          <h2 id="coach-title">Coach IA</h2>
        </div>
        {coach.depth > 0 && !gameOver && (
          <span className="pill pill--accent">En direct · profondeur {coach.depth}</span>
        )}
      </div>
      <p className="coach__intro" aria-live="polite">
        {intro(coach, moveNumber, playerColor, gameOver)}
      </p>
      {coach.status === 'ready-to-ask' && (
        <button type="button" className="btn btn--primary" onClick={coach.analyse}>
          Analyser
        </button>
      )}
      {coach.message && (
        <p className="notice notice--info" role="status">
          {coach.message}
        </p>
      )}

      {showScenarios &&
        coach.scenarios.map((scenario, i) => (
          <ScenarioCard
            key={i}
            scenario={scenario}
            playerColor={playerColor}
            open={selection?.scenario === i}
            step={selection?.scenario === i ? selection.step : 0}
            onOpen={() => onSelect(selection?.scenario === i ? null : { scenario: i, step: 0 })}
            onStep={(step) => onSelect({ scenario: i, step })}
          />
        ))}

      {showScenarios && (
        <div className="notice notice--warn">
          <WarningIcon size={20} style={{ color: ARROW_COLORS.me, flexShrink: 0 }} />
          <div>
            <span className="notice__title">Vigilance</span>
            {vigilanceText(coach.scenarios, selected)}
          </div>
        </div>
      )}

      <ul className="coach__legend" aria-label="Légende des flèches">
        <li>
          <span style={{ background: ARROW_COLORS.me }} />
          Ton coup
        </li>
        <li>
          <span style={{ background: ARROW_COLORS.op }} />
          Réponse attendue
        </li>
        <li>
          <span style={{ background: ARROW_COLORS.me, opacity: 0.4 }} />
          Coup suivant
        </li>
      </ul>
    </section>
  );
}

function vigilanceText(scenarios: readonly Scenario[], selected: Scenario | undefined): string {
  if (selected?.risk) return selected.risk;
  const risks = scenarios.map((s) => s.risk).filter(Boolean);
  if (risks.length > 0) return risks[0]!;
  return 'Avant de jouer, vérifie les pièces non défendues et les échecs possibles du bot.';
}

function ScenarioCard({
  scenario,
  playerColor,
  open,
  step,
  onOpen,
  onStep,
}: {
  scenario: Scenario;
  playerColor: Color;
  open: boolean;
  step: number;
  onOpen: () => void;
  onStep: (step: number) => void;
}) {
  const current = scenario.steps[step];
  const mine = current?.mover === playerColor;
  const last = scenario.steps.length - 1;
  const details = [scenario.eco, scenario.steps[0]?.label, scenario.tag]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className={'coach-card' + (open ? ' coach-card--open' : '')}>
      <button type="button" className="coach-card__head" aria-expanded={open} onClick={onOpen}>
        <span className="coach-card__text">
          <span className="coach-card__name">{scenario.name}</span>
          <span className="coach-card__details">{details}</span>
        </span>
        <span className="coach-card__eval tabular" aria-label={`Évaluation ${scenario.evalText}`}>
          {scenario.evalText}
        </span>
      </button>
      {open && current && (
        <div className="coach-card__body">
          <div className="coach-card__chips" role="group" aria-label="Coups du scénario">
            {scenario.steps.map((s, j) => {
              const isMine = s.mover === playerColor;
              return (
                <button
                  key={j}
                  type="button"
                  className={
                    'coach-chip' +
                    (isMine ? ' coach-chip--me' : ' coach-chip--op') +
                    (j === step ? ' coach-chip--active' : '')
                  }
                  aria-pressed={j === step}
                  onClick={() => onStep(j)}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
          <div className="coach-card__step">
            <span className={'coach-card__who' + (mine ? ' coach-card__who--me' : '')}>
              {mine ? 'Ton coup' : 'Réponse probable du bot'} · étape {step + 1}/{last + 1}
            </span>
            <span className="coach-card__san">{current.label}</span>
            {scenario.notes[step] && (
              <span className="coach-card__note">{scenario.notes[step]}</span>
            )}
          </div>
          <div className="coach-card__nav">
            <button
              type="button"
              className="btn"
              disabled={step === 0}
              onClick={() => onStep(Math.max(0, step - 1))}
            >
              ‹ Précédent
            </button>
            <button
              type="button"
              className="btn btn--primary"
              disabled={step === last}
              onClick={() => onStep(Math.min(last, step + 1))}
            >
              Suivant ›
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => onStep(0)}>
              Position réelle
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
