import type { Player, ClaimedWord, Tile } from '@swipe/shared';
import { scorePlayer } from '@swipe/shared';
import './Scoreboard.css';

type Props = {
  players: Player[];
  words: ClaimedWord[];
  tiles: Tile[];
  currentTurnPlayerId: string | null;
};

const Scoreboard = ({ players, words, tiles, currentTurnPlayerId }: Props) => {
  const scores = players
    .map(p => ({
      ...p,
      score: scorePlayer(p.id, words, tiles),
      wordCount: words.filter(w => w.ownerId === p.id).length,
    }))
    .sort((a, b) => b.score - a.score);

  return (
    <div className="scoreboard">
      <h3 className="scoreboard__title">Scores</h3>
      <div className="scoreboard__list">
        {scores.map(p => (
          <div
            key={p.id}
            className={`scoreboard__player ${p.id === currentTurnPlayerId ? 'scoreboard__player--active' : ''}`}
          >
            <span className="scoreboard__name">
              {p.id === currentTurnPlayerId && '> '}
              {p.name}
            </span>
            <span className="scoreboard__words">{p.wordCount}w</span>
            <span className="scoreboard__score">{p.score}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Scoreboard;
