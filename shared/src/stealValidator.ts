import { Tile, ClaimedWord } from './types.js';
import { BLOCKED_AFFIXES } from './constants.js';
import { isValidWord } from './wordValidator.js';

// Count letter frequencies in a string
const letterCounts = (str: string): Map<string, number> => {
  const counts = new Map<string, number>();
  for (const ch of str.toUpperCase()) {
    counts.set(ch, (counts.get(ch) ?? 0) + 1);
  }
  return counts;
};

// Check if `sub` letter counts are a subset of `sup`
const isSubsetOf = (sub: Map<string, number>, sup: Map<string, number>): boolean => {
  for (const [letter, count] of sub) {
    if ((sup.get(letter) ?? 0) < count) return false;
  }
  return true;
};

// Subtract letter counts: sup - sub (assumes sub is subset)
const subtractCounts = (sup: Map<string, number>, sub: Map<string, number>): Map<string, number> => {
  const result = new Map(sup);
  for (const [letter, count] of sub) {
    const remaining = (result.get(letter) ?? 0) - count;
    if (remaining <= 0) result.delete(letter);
    else result.set(letter, remaining);
  }
  return result;
};

// Check if new word is just old word + blocked affix
const isBlockedAffix = (oldWord: string, newWord: string): boolean => {
  const old = oldWord.toUpperCase();
  const nw = newWord.toUpperCase();

  for (const suffix of BLOCKED_AFFIXES.suffixes) {
    if (nw === old + suffix) return true;
  }
  for (const prefix of BLOCKED_AFFIXES.prefixes) {
    if (nw === prefix + old) return true;
  }
  return false;
};

// Check if old word appears as contiguous substring in new word
const isContiguousSubstring = (oldWord: string, newWord: string): boolean => {
  return newWord.toUpperCase().includes(oldWord.toUpperCase());
};

export type StealResult =
  | { valid: true; requiredFaceUpLetters: Map<string, number> }
  | { valid: false; reason: string };

// Validate a steal attempt
export const validateSteal = (
  oldClaimedWord: ClaimedWord,
  newWord: string,
  faceUpTiles: Tile[],
): StealResult => {
  const nw = newWord.toUpperCase();
  const oldWord = oldClaimedWord.word.toUpperCase();

  if (nw === oldWord) {
    return { valid: false, reason: 'New word must be different from the stolen word' };
  }

  if (!isValidWord(nw)) {
    return { valid: false, reason: `"${nw}" is not a valid word` };
  }

  if (nw.length <= oldWord.length) {
    return { valid: false, reason: 'New word must be longer than the stolen word' };
  }

  // New word must use all letters from old word
  const oldCounts = letterCounts(oldWord);
  const newCounts = letterCounts(nw);

  if (!isSubsetOf(oldCounts, newCounts)) {
    return { valid: false, reason: 'New word must use all letters from the stolen word' };
  }

  // Extra letters needed from face-up pool
  const extraNeeded = subtractCounts(newCounts, oldCounts);

  if (extraNeeded.size === 0) {
    return { valid: false, reason: 'Must use at least one face-up tile from the pool' };
  }

  // Check face-up tiles have the needed letters
  const faceUpCounts = new Map<string, number>();
  for (const tile of faceUpTiles) {
    faceUpCounts.set(tile.letter, (faceUpCounts.get(tile.letter) ?? 0) + 1);
  }

  if (!isSubsetOf(extraNeeded, faceUpCounts)) {
    return { valid: false, reason: 'Not enough face-up tiles to complete this word' };
  }

  // Root-change checks
  if (isContiguousSubstring(oldWord, nw)) {
    return { valid: false, reason: 'Must rearrange letters — cannot just extend the word' };
  }

  if (isBlockedAffix(oldWord, nw)) {
    return { valid: false, reason: 'Cannot steal by just adding a common prefix/suffix' };
  }

  return { valid: true, requiredFaceUpLetters: extraNeeded };
};

export type ClaimResult =
  | { valid: true; requiredTiles: Map<string, number> }
  | { valid: false; reason: string };

// Validate claiming a new word from face-up tiles
export const validateClaim = (
  word: string,
  faceUpTiles: Tile[],
): ClaimResult => {
  const w = word.toUpperCase();

  if (!isValidWord(w)) {
    return { valid: false, reason: `"${w}" is not a valid word` };
  }

  const needed = letterCounts(w);
  const available = new Map<string, number>();
  for (const tile of faceUpTiles) {
    available.set(tile.letter, (available.get(tile.letter) ?? 0) + 1);
  }

  if (!isSubsetOf(needed, available)) {
    return { valid: false, reason: 'Not enough face-up tiles to spell this word' };
  }

  return { valid: true, requiredTiles: needed };
};
