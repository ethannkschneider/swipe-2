import {
  GameState,
  Tile,
  ClaimedWord,
  LogEntry,
} from '@swipe/shared';
import { validateClaim, validateSteal } from '@swipe/shared';

export type GameAction =
  | { type: 'FLIP_TILE' }
  | { type: 'CLAIM_WORD'; word: string; playerId: string }
  | { type: 'STEAL_WORD'; wordId: string; newWord: string; playerId: string }
  | { type: 'START_GAME' }
  | { type: 'SET_STATE'; state: GameState };

const addLog = (log: LogEntry[], message: string): LogEntry[] => [
  ...log,
  { timestamp: Date.now(), message },
];

const getFaceUpTiles = (pool: Tile[]): Tile[] =>
  pool.filter(t => t.state === 'faceUp');

// Find specific tiles from the pool that match needed letters
const pickTilesForLetters = (
  tiles: Tile[],
  letterCounts: Map<string, number>,
): number[] => {
  const remaining = new Map(letterCounts);
  const picked: number[] = [];

  for (const tile of tiles) {
    const needed = remaining.get(tile.letter) ?? 0;
    if (needed > 0) {
      picked.push(tile.id);
      remaining.set(tile.letter, needed - 1);
    }
  }

  return picked;
};

let wordIdCounter = 0;
const nextWordId = (): string => `w-${++wordIdCounter}`;

export const gameReducer = (state: GameState, action: GameAction): GameState => {
  switch (action.type) {
    case 'SET_STATE':
      return action.state;

    case 'START_GAME':
      return {
        ...state,
        phase: 'playing',
        log: addLog(state.log, 'Game started!'),
      };

    case 'FLIP_TILE': {
      if (state.phase !== 'playing') return state;

      const nextFaceDown = state.tilePool.find(t => t.state === 'pool');
      if (!nextFaceDown) {
        return {
          ...state,
          phase: 'finished',
          log: addLog(state.log, 'All tiles flipped — game over!'),
        };
      }

      const newPool = state.tilePool.map(t =>
        t.id === nextFaceDown.id ? { ...t, state: 'faceUp' as const } : t,
      );

      // Advance turn
      const currentIdx = state.turnOrder.indexOf(state.currentTurnPlayerId ?? '');
      const nextIdx = (currentIdx + 1) % state.turnOrder.length;
      const nextPlayer = state.turnOrder[nextIdx];

      return {
        ...state,
        tilePool: newPool,
        currentTurnPlayerId: nextPlayer,
        log: addLog(state.log, `Flipped: ${nextFaceDown.letter}`),
      };
    }

    case 'CLAIM_WORD': {
      if (state.phase !== 'playing') return state;

      const word = action.word.toUpperCase();
      const faceUp = getFaceUpTiles(state.tilePool);
      const result = validateClaim(word, faceUp);

      if (!result.valid) return state; // silently fail for reducer

      const tileIds = pickTilesForLetters(faceUp, result.requiredTiles);

      const newPool = state.tilePool.map(t =>
        tileIds.includes(t.id) ? { ...t, state: 'claimed' as const } : t,
      );

      const claimedWord: ClaimedWord = {
        id: nextWordId(),
        word,
        tileIds,
        ownerId: action.playerId,
      };

      const playerName = state.players.find(p => p.id === action.playerId)?.name ?? 'Someone';

      return {
        ...state,
        tilePool: newPool,
        claimedWords: [...state.claimedWords, claimedWord],
        log: addLog(state.log, `${playerName} claimed "${word}"`),
      };
    }

    case 'STEAL_WORD': {
      if (state.phase !== 'playing') return state;

      const newWord = action.newWord.toUpperCase();
      const targetWord = state.claimedWords.find(w => w.id === action.wordId);
      if (!targetWord) return state;

      const faceUp = getFaceUpTiles(state.tilePool);
      const result = validateSteal(targetWord, newWord, faceUp);

      if (!result.valid) return state;

      // Pick face-up tiles for extra letters
      const extraTileIds = pickTilesForLetters(faceUp, result.requiredFaceUpLetters);

      const newPool = state.tilePool.map(t =>
        extraTileIds.includes(t.id) ? { ...t, state: 'claimed' as const } : t,
      );

      // New word gets old tiles + extra tiles
      const newClaimedWord: ClaimedWord = {
        id: nextWordId(),
        word: newWord,
        tileIds: [...targetWord.tileIds, ...extraTileIds],
        ownerId: action.playerId,
      };

      // Remove old word, add new one
      const newClaimedWords = state.claimedWords
        .filter(w => w.id !== action.wordId)
        .concat(newClaimedWord);

      const stealer = state.players.find(p => p.id === action.playerId)?.name ?? 'Someone';
      const victim = state.players.find(p => p.id === targetWord.ownerId)?.name ?? 'someone';

      return {
        ...state,
        tilePool: newPool,
        claimedWords: newClaimedWords,
        log: addLog(
          state.log,
          `${stealer} stole "${targetWord.word}" from ${victim} → "${newWord}"`,
        ),
      };
    }

    default:
      return state;
  }
};
