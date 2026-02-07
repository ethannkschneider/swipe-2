import { ClaimedWord, Tile } from './types.js';

export const scoreWord = (word: ClaimedWord, tiles: Tile[]): number => {
  const tileMap = new Map(tiles.map(t => [t.id, t]));
  return word.tileIds.reduce((sum, id) => sum + (tileMap.get(id)?.points ?? 0), 0);
};

export const scorePlayer = (playerId: string, words: ClaimedWord[], tiles: Tile[]): number =>
  words
    .filter(w => w.ownerId === playerId)
    .reduce((sum, w) => sum + scoreWord(w, tiles), 0);

export const getScores = (
  playerIds: string[],
  words: ClaimedWord[],
  tiles: Tile[],
): Map<string, number> => {
  const scores = new Map<string, number>();
  for (const id of playerIds) {
    scores.set(id, scorePlayer(id, words, tiles));
  }
  return scores;
};
