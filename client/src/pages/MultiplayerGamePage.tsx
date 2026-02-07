import { useState, useCallback } from 'react';
import type { ClientGameState, ClientTile } from '@swipe/shared';
import TilePool from '../components/TilePool';
import WordClaimInput from '../components/WordClaimInput';
import PlayerArea from '../components/PlayerArea';
import StealPanel from '../components/StealPanel';
import Scoreboard from '../components/Scoreboard';
import GameLog from '../components/GameLog';
import './GamePage.css';

type Props = {
  gameState: ClientGameState;
  playerId: string;
  roomId: string;
  onFlipTile: () => void;
  onClaimWord: (word: string) => void;
  onStealWord: (wordId: string, newWord: string) => void;
  onStartGame: () => void;
  onLeaveRoom: () => void;
  error: string | null;
};

const MultiplayerGamePage = ({
  gameState,
  playerId,
  roomId,
  onFlipTile,
  onClaimWord,
  onStealWord,
  onStartGame,
  onLeaveRoom,
  error,
}: Props) => {
  const [stealTarget, setStealTarget] = useState<{ wordId: string; word: string } | null>(null);

  const faceUpTiles = gameState.tilePool.filter((t: ClientTile) => t.state === 'faceUp');
  const remainingCount = gameState.tilePool.filter((t: ClientTile) => t.state === 'pool').length;
  const isMyTurn = gameState.currentTurnPlayerId === playerId;

  // For TilePool, cast ClientTile[] to work with the component
  // Face-up tiles always have letters visible
  const tilesForPool = gameState.tilePool.map(t => ({
    ...t,
    letter: t.letter ?? '?',
  }));

  const tilesForScoring = gameState.tilePool.map(t => ({
    ...t,
    letter: t.letter ?? '',
  }));

  const handleClaim = useCallback((word: string) => {
    onClaimWord(word);
  }, [onClaimWord]);

  const handleSteal = useCallback((wordId: string, newWord: string) => {
    onStealWord(wordId, newWord);
    setStealTarget(null);
  }, [onStealWord]);

  if (gameState.phase === 'waiting') {
    return (
      <div className="game-page">
        <header className="game-page__header">
          <h1>Swipe</h1>
          <span style={{ color: 'var(--text-muted)' }}>Room: <strong>{roomId}</strong></span>
        </header>
        <div className="game-page__waiting">
          <h2>Waiting for players...</h2>
          <p>Share room code: <strong className="game-page__room-code">{roomId}</strong></p>
          <div className="game-page__player-list">
            {gameState.players.map(p => (
              <div key={p.id} className="game-page__player-item">
                {p.name} {p.id === playerId && '(you)'}
              </div>
            ))}
          </div>
          <div className="game-page__waiting-actions">
            <button className="btn-primary" onClick={onStartGame}>
              Start Game
            </button>
            <button className="btn-secondary" onClick={onLeaveRoom}>
              Leave Room
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="game-page">
      <header className="game-page__header">
        <h1>Swipe</h1>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-muted)' }}>Room: {roomId}</span>
          {gameState.phase === 'finished' && (
            <button className="btn-secondary" onClick={onLeaveRoom}>Leave</button>
          )}
        </div>
      </header>

      {error && <p style={{ color: 'var(--accent)', marginBottom: '12px' }}>{error}</p>}

      <div className="game-page__layout">
        <main className="game-page__main">
          <TilePool
            tiles={tilesForPool}
            onFlip={onFlipTile}
            canFlip={gameState.phase === 'playing' && isMyTurn && remainingCount > 0}
            remainingCount={remainingCount}
          />

          {gameState.phase === 'playing' && !stealTarget && (
            <WordClaimInput
              onClaim={handleClaim}
              disabled={gameState.phase !== 'playing' || faceUpTiles.length === 0}
              error={error}
            />
          )}

          {stealTarget && (
            <StealPanel
              targetWordId={stealTarget.wordId}
              targetWord={stealTarget.word}
              onSteal={handleSteal}
              onCancel={() => setStealTarget(null)}
              error={error}
            />
          )}

          <div className="game-page__players">
            {gameState.players.map(player => (
              <PlayerArea
                key={player.id}
                playerName={`${player.name}${!player.connected ? ' (disconnected)' : ''}${player.id === playerId ? ' (you)' : ''}`}
                playerId={player.id}
                words={gameState.claimedWords}
                tiles={tilesForScoring}
                isCurrentPlayer={player.id === playerId}
                onStartSteal={(wordId, word) => setStealTarget({ wordId, word })}
                canSteal={gameState.phase === 'playing'}
              />
            ))}
          </div>
        </main>

        <aside className="game-page__sidebar">
          <Scoreboard
            players={gameState.players}
            words={gameState.claimedWords}
            tiles={tilesForScoring}
            currentTurnPlayerId={gameState.currentTurnPlayerId}
          />
          <GameLog entries={gameState.log} />
        </aside>
      </div>
    </div>
  );
};

export default MultiplayerGamePage;
