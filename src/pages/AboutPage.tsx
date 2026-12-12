import { Logo } from '../components/icons';
import { Credits } from './Credits';
import './SettingsPage.css';

export function AboutPage() {
  return (
    <div className="settings">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Logo size={40} />
        <h1 className="page-title">À propos de Coach64</h1>
      </div>
      <section className="panel settings__section">
        <p>
          Coach64 est une application d’échecs personnelle : des parties contre des bots Stockfish,
          un coach IA qui explique les meilleures lignes en flèches, un mode test sans aide et une
          revue coup par coup.
        </p>
        <p className="muted">
          Le moteur tourne en local dans ton navigateur, il est gratuit. Seules les explications en
          français passent par l’API d’un modèle de langage, via le serveur de l’application (la clé
          ne quitte jamais le serveur). Chaque appel est compté dans la carte « Conso API ».
        </p>
      </section>
      <section className="panel settings__section" aria-labelledby="about-credits">
        <h2 id="about-credits">Crédits et licences</h2>
        <Credits />
      </section>
    </div>
  );
}
