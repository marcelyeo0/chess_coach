import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { DEPTH_LIMITS } from '../../shared/appSettings';
import { api, type ModelsResponse } from '../api/client';
import { useSettings } from '../settings/useSettings';
import { Credits } from './Credits';
import './SettingsPage.css';

const USD = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

export function SettingsPage() {
  const { settings, update } = useSettings();
  const [models, setModels] = useState<ModelsResponse | null>(null);
  const [budget, setBudget] = useState(String(settings.monthlyBudgetEur));
  const [name, setName] = useState(settings.playerName);
  const [shown, setShown] = useState(settings);

  // Keep the drafts in step when the settings arrive from the server.
  if (shown !== settings) {
    setShown(settings);
    setBudget(String(settings.monthlyBudgetEur));
    setName(settings.playerName);
  }

  useEffect(() => {
    api.models().then(setModels, () => setModels(null));
  }, []);

  const commitBudget = () => {
    const value = Number(budget.replace(',', '.'));
    if (Number.isFinite(value) && value >= 0) update({ monthlyBudgetEur: value });
    else setBudget(String(settings.monthlyBudgetEur));
  };

  const activeModel = settings.model || models?.active || '';

  return (
    <div className="settings">
      <h1 className="page-title">Paramètres et API</h1>

      <section className="panel settings__section" aria-labelledby="api-title">
        <h2 id="api-title">Intelligence artificielle</h2>
        <label className="settings__field">
          <span>Budget mensuel (€)</span>
          <input
            type="text"
            inputMode="decimal"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            onBlur={commitBudget}
            onKeyDown={(e) => e.key === 'Enter' && commitBudget()}
          />
        </label>
        <label className="settings__field">
          <span>Modèle du coach</span>
          <select
            value={activeModel}
            onChange={(e) => update({ model: e.target.value })}
            disabled={!models}
          >
            {!models && <option value="">Serveur indisponible</option>}
            {models?.models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label} · {USD.format(m.input)} / {USD.format(m.output)} par million de jetons
              </option>
            ))}
          </select>
          {models && (
            <span className="muted settings__hint">
              Prix entrée / sortie vérifiés le{' '}
              {new Date(models.checkedOn).toLocaleDateString('fr-FR')} sur la page officielle des
              tarifs. Haiku coûte beaucoup moins cher qu’Opus pour des explications courtes.
            </span>
          )}
        </label>
        <div className="settings__field" role="group" aria-labelledby="frequency-label">
          <span id="frequency-label">Fréquence d’analyse IA par défaut</span>
          <div className="button-pair">
            <button
              type="button"
              className="choice"
              aria-pressed={settings.analysisFrequency === 'every'}
              onClick={() => update({ analysisFrequency: 'every' })}
            >
              À chaque coup
            </button>
            <button
              type="button"
              className="choice"
              aria-pressed={settings.analysisFrequency === 'demand'}
              onClick={() => update({ analysisFrequency: 'demand' })}
            >
              Sur demande
            </button>
          </div>
        </div>
      </section>

      <section className="panel settings__section" aria-labelledby="engine-title">
        <h2 id="engine-title">Moteur Stockfish (local, gratuit)</h2>
        <label className="settings__field">
          <span>
            Profondeur du coach et de la barre d’évaluation : <strong>{settings.coachDepth}</strong>
          </span>
          <input
            type="range"
            min={DEPTH_LIMITS.min}
            max={DEPTH_LIMITS.max}
            value={settings.coachDepth}
            onChange={(e) => update({ coachDepth: Number(e.target.value) })}
          />
        </label>
        <label className="settings__field">
          <span>
            Profondeur de la revue : <strong>{settings.reviewDepth}</strong>
          </span>
          <input
            type="range"
            min={DEPTH_LIMITS.min}
            max={DEPTH_LIMITS.max}
            value={settings.reviewDepth}
            onChange={(e) => update({ reviewDepth: Number(e.target.value) })}
          />
          <span className="muted settings__hint">
            Plus profond = plus précis mais plus lent. Le temps de réflexion des bots est réglé par
            niveau dans bots.ts.
          </span>
        </label>
      </section>

      <section className="panel settings__section" aria-labelledby="general-title">
        <h2 id="general-title">Général</h2>
        <label className="settings__field">
          <span>Ton nom</span>
          <input
            type="text"
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => update({ playerName: name })}
          />
        </label>
        <div className="settings__row">
          <span id="sound-label">Son des coups</span>
          <button
            type="button"
            role="switch"
            className="switch"
            aria-checked={settings.sound}
            aria-labelledby="sound-label"
            onClick={() => update({ sound: !settings.sound })}
          >
            <span className="switch__knob" />
          </button>
        </div>
      </section>

      <section className="panel settings__section" aria-labelledby="credits-title">
        <h2 id="credits-title">Crédits</h2>
        <Credits />
        <Link to="/about">À propos de Coach64</Link>
      </section>
    </div>
  );
}
