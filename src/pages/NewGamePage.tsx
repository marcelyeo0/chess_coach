import { useState } from 'react';
import { useNavigate } from 'react-router';
import { BOTS, getBot } from '../bots/bots';
import { CADENCES, getCadence } from '../game/cadences';
import { saveLocalGame } from '../game/localGames';
import { createGameRecord, gamePath } from '../game/record';
import {
  loadSettings,
  saveSettings,
  type ColorChoice,
  type GameMode,
  type NewGameSettings,
} from '../game/settings';
import './NewGamePage.css';

const MODES: Array<{ id: GameMode; name: string; desc: string }> = [
  {
    id: 'coach',
    name: 'Partie coachée',
    desc: 'Le coach IA calcule des scénarios à chaque coup et dessine les flèches sur l’échiquier.',
  },
  {
    id: 'test',
    name: 'Mode test (sans coach)',
    desc: 'Tu joues seul, la partie est enregistrée, puis revue coup par coup à la fin.',
  },
];

const COLORS: Array<{ id: ColorChoice; label: string }> = [
  { id: 'w', label: 'Blancs' },
  { id: 'r', label: 'Aléatoire' },
  { id: 'b', label: 'Noirs' },
];

export interface NewGamePageProps {
  /** Estimated cost per mode, from the server (null while unknown). */
  costs?: Partial<Record<GameMode, string>>;
  onCreate?: (record: ReturnType<typeof createGameRecord>) => Promise<void> | void;
}

function summaryLine(settings: NewGameSettings): string {
  const bot = getBot(settings.botId);
  const cadence = getCadence(settings.cadence);
  const clock =
    settings.clock && cadence ? `${cadence.label} ${cadence.kind.toLowerCase()}` : 'sans chrono';
  const color = COLORS.find((c) => c.id === settings.color)?.label.toLowerCase() ?? '';
  const mode = MODES.find((m) => m.id === settings.mode)?.name.toLowerCase() ?? '';
  return `${bot.name} (${bot.elo}) · ${clock} · ${color} · ${mode}`;
}

export function NewGamePage({ costs = {}, onCreate }: NewGamePageProps) {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<NewGameSettings>(() => loadSettings());
  const [starting, setStarting] = useState(false);

  function update(patch: Partial<NewGameSettings>) {
    setSettings((current) => {
      const next = { ...current, ...patch };
      saveSettings(next);
      return next;
    });
  }

  async function start() {
    setStarting(true);
    const record = createGameRecord(settings);
    saveLocalGame(record);
    try {
      await onCreate?.(record);
    } finally {
      setStarting(false);
    }
    navigate(gamePath(record));
  }

  return (
    <div className="new-game">
      <header className="new-game__header">
        <h1 className="page-title">Nouvelle partie</h1>
        <p className="muted">Choisis ton adversaire, la cadence et le mode de jeu.</p>
      </header>

      <div className="two-columns">
        <section aria-labelledby="bots-title" className="new-game__bots">
          <h2 id="bots-title" className="section-label">
            Adversaire
          </h2>
          {BOTS.map((bot) => (
            <button
              key={bot.id}
              type="button"
              className="bot-card"
              aria-pressed={settings.botId === bot.id}
              onClick={() => update({ botId: bot.id })}
            >
              <span className="bot-card__avatar">
                <img src={`/pieces/${bot.piece}.svg`} alt="" />
              </span>
              <span className="bot-card__text">
                <span className="bot-card__name">
                  {bot.name} <span className="muted">· {bot.elo}</span>
                </span>
                <span className="bot-card__desc">{bot.description}</span>
              </span>
              <span className="bot-card__level" style={{ background: bot.levelColor }}>
                {bot.level}
              </span>
            </button>
          ))}
        </section>

        <section aria-label="Options de partie" className="new-game__options">
          <div className="panel">
            <h2 className="section-label">Mode de jeu</h2>
            {MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                className="mode-card"
                aria-pressed={settings.mode === mode.id}
                onClick={() => update({ mode: mode.id })}
              >
                <span className="mode-card__top">
                  <span className="mode-card__name">{mode.name}</span>
                  <span className="mode-card__cost">{costs[mode.id] ?? ''}</span>
                </span>
                <span className="mode-card__desc">{mode.desc}</span>
              </button>
            ))}
          </div>

          <div className="panel">
            <div className="new-game__row">
              <h2 className="section-label" id="clock-title">
                Chronomètre
              </h2>
              <button
                type="button"
                role="switch"
                className="switch"
                aria-checked={settings.clock}
                aria-label="Activer le chronomètre"
                onClick={() => update({ clock: !settings.clock })}
              >
                <span className="switch__knob" />
              </button>
            </div>
            {settings.clock ? (
              <div className="new-game__grid" role="group" aria-labelledby="clock-title">
                {CADENCES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="choice"
                    aria-pressed={settings.cadence === c.id}
                    onClick={() => update({ cadence: c.id })}
                  >
                    {c.label}
                    <span className="new-game__kind">{c.kind}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="muted new-game__noclock">
                Sans limite de temps : le bot attend ton coup, prends le temps de réfléchir.
              </p>
            )}
          </div>

          <div className="panel">
            <h2 className="section-label" id="color-title">
              Je joue avec
            </h2>
            <div className="new-game__grid" role="group" aria-labelledby="color-title">
              {COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="choice"
                  aria-pressed={settings.color === c.id}
                  onClick={() => update({ color: c.id })}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="btn btn--primary btn--hero"
            disabled={starting}
            onClick={() => void start()}
          >
            Lancer la partie
          </button>
          <p className="muted new-game__summary">{summaryLine(settings)}</p>
        </section>
      </div>
    </div>
  );
}
