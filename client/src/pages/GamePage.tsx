import { useReducer, useEffect, useState, useCallback } from 'react';
import {
  createShuffledPool,
  loadDictionary,
  isDictionaryLoaded,
  validateClaim,
  validateSteal,
  type GameState,
  type Tile,
} from '@swipe/shared';
import { gameReducer } from '../gameReducer';
import TilePool from '../components/TilePool';
import WordClaimInput from '../components/WordClaimInput';
import PlayerArea from '../components/PlayerArea';
import StealPanel from '../components/StealPanel';
import Scoreboard from '../components/Scoreboard';
import GameLog from '../components/GameLog';
import './GamePage.css';

const LOCAL_PLAYER_ID = 'local-player';

const createInitialState = (): GameState => ({
  roomId: 'local',
  phase: 'playing',
  players: [{ id: LOCAL_PLAYER_ID, name: 'You', connected: true }],
  tilePool: createShuffledPool(),
  claimedWords: [],
  currentTurnPlayerId: LOCAL_PLAYER_ID,
  turnOrder: [LOCAL_PLAYER_ID],
  log: [{ timestamp: Date.now(), message: 'Game started! Flip tiles and claim words.' }],
});

const GamePage = () => {
  const [state, dispatch] = useReducer(gameReducer, null, createInitialState);
  const [dictLoaded, setDictLoaded] = useState(isDictionaryLoaded());
  const [claimError, setClaimError] = useState<string | null>(null);
  const [stealError, setStealError] = useState<string | null>(null);
  const [stealTarget, setStealTarget] = useState<{ wordId: string; word: string } | null>(null);

  useEffect(() => {
    if (dictLoaded) return;

    fetch('/sowpods.txt')
      .then(res => res.text())
      .then(text => {
        loadDictionary(text.split('\n'));
        setDictLoaded(true);
      });
  }, [dictLoaded]);

  const faceUpTiles = state.tilePool.filter((t: Tile) => t.state === 'faceUp');
  const remainingCount = state.tilePool.filter((t: Tile) => t.state === 'pool').length;

  const handleFlip = useCallback(() => {
    dispatch({ type: 'FLIP_TILE' });
  }, []);

  const handleClaim = useCallback((word: string) => {
    setClaimError(null);
    const result = validateClaim(word, faceUpTiles);
    if (!result.valid) {
      setClaimError(result.reason);
      return;
    }
    dispatch({ type: 'CLAIM_WORD', word, playerId: LOCAL_PLAYER_ID });
  }, [faceUpTiles]);

  const handleStartSteal = useCallback((wordId: string, word: string) => {
    setStealTarget({ wordId, word });
    setStealError(null);
  }, []);

  const handleSteal = useCallback((wordId: string, newWord: string) => {
    setStealError(null);
    const targetWord = state.claimedWords.find(w => w.id === wordId);
    if (!targetWord) return;

    const result = validateSteal(targetWord, newWord, faceUpTiles);
    if (!result.valid) {
      setStealError(result.reason);
      return;
    }
    dispatch({ type: 'STEAL_WORD', wordId, newWord, playerId: LOCAL_PLAYER_ID });
    setStealTarget(null);
  }, [state.claimedWords, faceUpTiles]);

  const handleNewGame = useCallback(() => {
    dispatch({ type: 'SET_STATE', state: createInitialState() });
    setStealTarget(null);
    setClaimError(null);
    setStealError(null);
  }, []);

  if (!dictLoaded) {
    return <div className="game-page__loading">Loading dictionary...</div>;
  }

  return (
    <div className="game-page">
      <header className="game-page__header">
        <h1>Swipe</h1>
        {state.phase === 'finished' && (
          <button className="btn-primary" onClick={handleNewGame}>New Game</button>
        )}
      </header>

      <div className="game-page__layout">
        <main className="game-page__main">
          <TilePool
            tiles={state.tilePool}
            onFlip={handleFlip}
            canFlip={state.phase === 'playing' && remainingCount > 0}
            remainingCount={remainingCount}
          />

          {state.phase === 'playing' && !stealTarget && (
            <WordClaimInput
              onClaim={handleClaim}
              disabled={state.phase !== 'playing'}
              error={claimError}
            />
          )}

          {stealTarget && (
            <StealPanel
              targetWordId={stealTarget.wordId}
              targetWord={stealTarget.word}
              onSteal={handleSteal}
              onCancel={() => setStealTarget(null)}
              error={stealError}
            />
          )}

          <div className="game-page__players">
            {state.players.map(player => (
              <PlayerArea
                key={player.id}
                playerName={player.name}
                playerId={player.id}
                words={state.claimedWords}
                tiles={state.tilePool}
                isCurrentPlayer={player.id === LOCAL_PLAYER_ID}
                onStartSteal={handleStartSteal}
                canSteal={state.phase === 'playing'}
              />
            ))}
          </div>
        </main>

        <aside className="game-page__sidebar">
          <Scoreboard
            players={state.players}
            words={state.claimedWords}
            tiles={state.tilePool}
            currentTurnPlayerId={state.currentTurnPlayerId}
          />
          <GameLog entries={state.log} />
        </aside>
      </div>
    </div>
  );
};

export default GamePage;
