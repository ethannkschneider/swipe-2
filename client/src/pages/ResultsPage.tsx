import type { ClientGameState } from '@swipe/shared';
import { scorePlayer } from '@swipe/shared';
import './ResultsPage.css';

type Props = {
  gameState: ClientGameState;
  playerId: string;
  onLeaveRoom: () => void;
};

const ResultsPage = ({ gameState, playerId, onLeaveRoom }: Props) => {
  const tilesForScoring = gameState.tilePool.map(t => ({
    ...t,
    letter: t.letter ?? '',
  }));

  const results = gameState.players
    .map(p => ({
      ...p,
      score: scorePlayer(p.id, gameState.claimedWords, tilesForScoring),
      words: gameState.claimedWords.filter(w => w.ownerId === p.id),
    }))
    .sort((a, b) => b.score - a.score);

  const winner = results[0];

  return (
    <div className="results">
      <h1 className="results__title">Game Over!</h1>

      <div className="results__winner">
        {winner.id === playerId ? 'You won!' : `${winner.name} wins!`}
        <span className="results__winner-score">{winner.score} pts</span>
      </div>

      <div className="results__players">
        {results.map((p, i) => (
          <div key={p.id} className="results__player">
            <div className="results__player-header">
              <span className="results__rank">#{i + 1}</span>
              <span className="results__name">
                {p.name} {p.id === playerId && '(you)'}
              </span>
              <span className="results__score">{p.score} pts</span>
            </div>
            <div className="results__words">
              {p.words.length === 0 ? (
                <span className="results__no-words">No words claimed</span>
              ) : (
                p.words.map(w => (
                  <span key={w.id} className="results__word">{w.word}</span>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      <button className="btn-primary" onClick={onLeaveRoom}>
        Back to Lobby
      </button>
    </div>
  );
};

export default ResultsPage;
