/** Third-party credits, shown in Settings and About. */
export function Credits() {
  return (
    <ul className="credits">
      <li>
        <strong>Pièces « cburnett »</strong> par Colin M.L. Burnett, sous triple licence GPL, BSD et
        CC BY-SA.
      </li>
      <li>
        <strong>Stockfish</strong> (moteur d’échecs, version 19, build WebAssembly du paquet npm{' '}
        <code>stockfish</code>), licence GPLv3. Le moteur tourne en local dans ton navigateur.
      </li>
      <li>
        <strong>Ouvertures ECO</strong> : jeu de données lichess-org/chess-openings, domaine public
        (CC0).
      </li>
      <li>
        <strong>chess.js</strong> (licence BSD-2) pour les règles, <strong>Inter</strong> (SIL Open
        Font License) pour la police.
      </li>
    </ul>
  );
}
