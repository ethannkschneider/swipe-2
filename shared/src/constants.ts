// Standard Scrabble tile distribution (98 tiles, no blanks)
// Each entry: [letter, count, points]
export const TILE_DISTRIBUTION: readonly [string, number, number][] = [
  ['A', 9, 1],
  ['B', 2, 3],
  ['C', 2, 3],
  ['D', 4, 2],
  ['E', 12, 1],
  ['F', 2, 4],
  ['G', 3, 2],
  ['H', 2, 4],
  ['I', 9, 1],
  ['J', 1, 8],
  ['K', 1, 5],
  ['L', 4, 1],
  ['M', 2, 3],
  ['N', 6, 1],
  ['O', 8, 1],
  ['P', 2, 3],
  ['Q', 1, 10],
  ['R', 6, 1],
  ['S', 4, 1],
  ['T', 6, 1],
  ['U', 4, 1],
  ['V', 2, 4],
  ['W', 2, 4],
  ['X', 1, 8],
  ['Y', 2, 4],
  ['Z', 1, 10],
] as const;

export const TOTAL_TILES = 98;
export const MIN_WORD_LENGTH = 4;

// Affixes that don't count as a meaningful rearrangement when stealing
export const BLOCKED_AFFIXES = {
  suffixes: ['S', 'ED', 'ER', 'ING', 'LY', 'EST', 'EN', 'ERS', 'INGS'],
  prefixes: ['RE', 'UN', 'PRE', 'OUT', 'OVER'],
} as const;
