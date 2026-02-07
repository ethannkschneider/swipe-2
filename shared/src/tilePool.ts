import { Tile } from './types.js';
import { TILE_DISTRIBUTION } from './constants.js';

export const createTilePool = (): Tile[] => {
  const tiles: Tile[] = [];
  let id = 0;

  for (const [letter, count, points] of TILE_DISTRIBUTION) {
    for (let i = 0; i < count; i++) {
      tiles.push({ id: id++, letter, points, state: 'pool' });
    }
  }

  return tiles;
};

// Fisher-Yates shuffle (returns new array)
export const shuffleTiles = (tiles: Tile[]): Tile[] => {
  const shuffled = [...tiles];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const createShuffledPool = (): Tile[] => shuffleTiles(createTilePool());
