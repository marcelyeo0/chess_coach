import type { ReactNode } from 'react';
import { Board } from '../../board/Board';
import type { BoardArrow } from '../../board/arrows';
import type { GameSession } from '../../game/useGameSession';
import { LetterAvatar, PieceAvatar, PlayerBar } from './PlayerBar';
import './BoardColumn.css';

interface BoardColumnProps {
  session: GameSession;
  arrows?: BoardArrow[];
  /** Position shown instead of the real one (scenario preview). */
  preview?: { fen: string; lastMove: { from: string; to: string } | null } | null;
  evalBar?: ReactNode;
  playerName: string;
  playerRating?: number | null;
}

const COLOR_NAMES = { w: 'Blancs', b: 'Noirs' } as const;

export function BoardColumn({
  session,
  arrows = [],
  preview = null,
  evalBar,
  playerName,
  playerRating,
}: BoardColumnProps) {
  const { game, bot, botColor, playerColor, clock, botThinking } = session;
  const over = game.status.over;
  const myTurn = !over && game.turn === playerColor;
  const playerSubtitle = over
    ? COLOR_NAMES[playerColor]
    : `${COLOR_NAMES[playerColor]}${myTurn ? ' · à toi de jouer' : ''}`;
  const botSubtitle = `${COLOR_NAMES[botColor]} · ${bot.level.toLowerCase()}${
    botThinking ? ' · réfléchit…' : ''
  }`;

  return (
    <section aria-label="Échiquier" className="board-column" data-plies={game.history.length}>
      <PlayerBar
        avatar={<PieceAvatar piece={bot.piece} />}
        name={bot.name}
        rating={bot.elo}
        subtitle={botSubtitle}
        clockMs={clock.remaining(botColor)}
        active={clock.running === botColor}
      />
      <div className="board-column__board">
        {evalBar}
        <div className="board-column__grow">
          <Board
            fen={preview?.fen ?? game.fen}
            orientation={playerColor === 'w' ? 'white' : 'black'}
            lastMove={preview ? preview.lastMove : game.lastMove}
            checkSquare={preview ? null : game.check}
            arrows={arrows}
            dests={!preview && myTurn ? game.dests : undefined}
            onMove={preview ? undefined : session.playMove}
            label={preview ? 'Échiquier, aperçu du scénario' : 'Échiquier'}
          />
        </div>
      </div>
      <PlayerBar
        avatar={<LetterAvatar letter={playerName.slice(0, 1).toUpperCase()} />}
        name={playerName}
        rating={playerRating}
        subtitle={playerSubtitle}
        clockMs={clock.remaining(playerColor)}
        active={clock.running === playerColor}
      />
    </section>
  );
}
