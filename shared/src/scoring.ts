import { ClaimedWord } from './types.js';

export const scoreWord = (word: ClaimedWord): number => word.word.length;

export const scorePlayer = (playerId: string, words: ClaimedWord[]): number =>
  words
    .filter(w => w.ownerId === playerId)
    .reduce((sum, w) => sum + scoreWord(w), 0);
