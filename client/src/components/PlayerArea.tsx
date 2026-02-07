import type { ClaimedWord, Tile as TileType } from '@swipe/shared';
import { scoreWord } from '@swipe/shared';
import './PlayerArea.css';

type Props = {
  playerName: string;
  playerId: string;
  words: ClaimedWord[];
  tiles: TileType[];
  isCurrentPlayer: boolean;
  onStartSteal?: (wordId: string, word: string) => void;
  canSteal: boolean;
};

const PlayerArea = ({
  playerName,
  playerId,
  words,
  tiles,
  isCurrentPlayer,
  onStartSteal,
  canSteal,
}: Props) => {
  const playerWords = words.filter(w => w.ownerId === playerId);
  const totalScore = playerWords.reduce((sum, w) => sum + scoreWord(w, tiles), 0);

  return (
    <div className={`player-area ${isCurrentPlayer ? 'player-area--current' : ''}`}>
      <div className="player-area__header">
        <span className="player-area__name">{playerName}</span>
        <span className="player-area__score">{totalScore} pts</span>
      </div>
      <div className="player-area__words">
        {playerWords.length === 0 ? (
          <p className="player-area__empty">No words yet</p>
        ) : (
          playerWords.map(w => (
            <div key={w.id} className="player-area__word">
              <span className="player-area__word-text">{w.word}</span>
              <span className="player-area__word-score">{scoreWord(w, tiles)}</span>
              {canSteal && onStartSteal && (
                <button
                  className="btn-secondary player-area__steal-btn"
                  onClick={() => onStartSteal(w.id, w.word)}
                >
                  Steal
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default PlayerArea;
