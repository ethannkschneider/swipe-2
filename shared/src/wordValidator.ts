import { MIN_WORD_LENGTH } from './constants.js';

let dictionary: Set<string> | null = null;

export const loadDictionary = (words: string[]): void => {
  dictionary = new Set(words.map(w => w.trim().toUpperCase()).filter(w => w.length > 0));
};

export const isDictionaryLoaded = (): boolean => dictionary !== null;

export const isValidWord = (word: string): boolean => {
  if (!dictionary) throw new Error('Dictionary not loaded');
  const upper = word.toUpperCase();
  return upper.length >= MIN_WORD_LENGTH && dictionary.has(upper);
};
