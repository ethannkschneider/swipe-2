import {
  type GameState,
  type Tile,
  type ClaimedWord,
  type ClientGameState,
  type ClientTile,
  validateClaim,
  validateSteal,
} from '@swipe/shared';

let wordIdCounter = 0;
const nextWordId = (): string => `w-${++wordIdCounter}`;

// Hide face-down tile letters from clients
export const toClientState = (state: GameState): ClientGameState => ({
  ...state,
  tilePool: state.tilePool.map((t): ClientTile =>
    t.state === 'pool'
      ? { id: t.id, letter: null, points: t.points, state: t.state }
      : { id: t.id, letter: t.letter, points: t.points, state: t.state }
  ),
});

const getFaceUpTiles = (pool: Tile[]): Tile[] =>
  pool.filter(t => t.state === 'faceUp');

const pickTilesForLetters = (tiles: Tile[], letterCounts: Map<string, number>): number[] => {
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

export type EngineResult =
  | { ok: true; state: GameState }
  | { ok: false; error: string };

export const startGame = (state: GameState): EngineResult => {
  if (state.phase !== 'waiting') {
    return { ok: false, error: 'Game already started' };
  }
  if (state.players.length < 1) {
    return { ok: false, error: 'Need at least 1 player' };
  }

  const turnOrder = state.players.map(p => p.id);
  return {
    ok: true,
    state: {
      ...state,
      phase: 'playing',
      turnOrder,
      currentTurnPlayerId: turnOrder[0],
      log: [...state.log, { timestamp: Date.now(), message: 'Game started!' }],
    },
  };
};

export const flipTile = (state: GameState, playerId: string): EngineResult => {
  if (state.phase !== 'playing') {
    return { ok: false, error: 'Game is not in progress' };
  }
  if (state.currentTurnPlayerId !== playerId) {
    return { ok: false, error: 'Not your turn to flip' };
  }

  const nextFaceDown = state.tilePool.find(t => t.state === 'pool');
  if (!nextFaceDown) {
    return {
      ok: true,
      state: {
        ...state,
        phase: 'finished',
        log: [...state.log, { timestamp: Date.now(), message: 'All tiles flipped — game over!' }],
      },
    };
  }

  const newPool = state.tilePool.map(t =>
    t.id === nextFaceDown.id ? { ...t, state: 'faceUp' as const } : t,
  );

  const currentIdx = state.turnOrder.indexOf(playerId);
  const nextIdx = (currentIdx + 1) % state.turnOrder.length;

  return {
    ok: true,
    state: {
      ...state,
      tilePool: newPool,
      currentTurnPlayerId: state.turnOrder[nextIdx],
      log: [...state.log, { timestamp: Date.now(), message: `Flipped: ${nextFaceDown.letter}` }],
    },
  };
};

export const claimWord = (state: GameState, playerId: string, word: string): EngineResult => {
  if (state.phase !== 'playing') {
    return { ok: false, error: 'Game is not in progress' };
  }

  const w = word.toUpperCase();
  const faceUp = getFaceUpTiles(state.tilePool);
  const result = validateClaim(w, faceUp);

  if (!result.valid) {
    return { ok: false, error: result.reason };
  }

  const tileIds = pickTilesForLetters(faceUp, result.requiredTiles);
  const newPool = state.tilePool.map(t =>
    tileIds.includes(t.id) ? { ...t, state: 'claimed' as const } : t,
  );

  const claimedWord: ClaimedWord = {
    id: nextWordId(),
    word: w,
    tileIds,
    ownerId: playerId,
  };

  const playerName = state.players.find(p => p.id === playerId)?.name ?? 'Someone';

  return {
    ok: true,
    state: {
      ...state,
      tilePool: newPool,
      claimedWords: [...state.claimedWords, claimedWord],
      currentTurnPlayerId: playerId,
      log: [...state.log, { timestamp: Date.now(), message: `${playerName} claimed "${w}"` }],
    },
  };
};

export const stealWord = (
  state: GameState,
  playerId: string,
  wordId: string,
  newWord: string,
): EngineResult => {
  if (state.phase !== 'playing') {
    return { ok: false, error: 'Game is not in progress' };
  }

  const nw = newWord.toUpperCase();
  const targetWord = state.claimedWords.find(w => w.id === wordId);
  if (!targetWord) {
    return { ok: false, error: 'Word not found' };
  }

  const faceUp = getFaceUpTiles(state.tilePool);
  const result = validateSteal(targetWord, nw, faceUp);

  if (!result.valid) {
    return { ok: false, error: result.reason };
  }

  const extraTileIds = pickTilesForLetters(faceUp, result.requiredFaceUpLetters);
  const newPool = state.tilePool.map(t =>
    extraTileIds.includes(t.id) ? { ...t, state: 'claimed' as const } : t,
  );

  const newClaimedWord: ClaimedWord = {
    id: nextWordId(),
    word: nw,
    tileIds: [...targetWord.tileIds, ...extraTileIds],
    ownerId: playerId,
  };

  const newClaimedWords = state.claimedWords
    .filter(w => w.id !== wordId)
    .concat(newClaimedWord);

  const stealer = state.players.find(p => p.id === playerId)?.name ?? 'Someone';
  const victim = state.players.find(p => p.id === targetWord.ownerId)?.name ?? 'someone';

  return {
    ok: true,
    state: {
      ...state,
      tilePool: newPool,
      claimedWords: newClaimedWords,
      currentTurnPlayerId: playerId,
      log: [
        ...state.log,
        { timestamp: Date.now(), message: `${stealer} stole "${targetWord.word}" from ${victim} → "${nw}"` },
      ],
    },
  };
};
