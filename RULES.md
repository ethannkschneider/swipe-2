# Swipe — Game Rules

Swipe is a real-time word game based on the tile game "Anagrams" (played with Scrabble tiles).

## Setup

- 98 Scrabble tiles are placed face-down in the center (no blank tiles).
- 2–6 players sit around the pool.

## Gameplay

### Flipping Tiles

- Players take turns flipping one tile at a time from the face-down pool.
- Flipped tiles are placed face-up in the communal pool where all players can see them.
- Turns rotate clockwise — but claiming and stealing can happen at ANY time.

### Claiming Words

- Any player can claim a word at any time by calling it out.
- To claim a word, you must spell it using only face-up tiles from the communal pool.
- Words must be **at least 4 letters** long.
- Words must be in the SOWPODS dictionary (international Scrabble word list).
- The tiles used are moved from the pool to the claiming player's area.

### Stealing Words

- Any player can steal another player's word (or their own) at any time.
- To steal, you must:
  1. Use **ALL** letters from the target word.
  2. Add **at least one** face-up tile from the communal pool.
  3. Form a **new valid word** (4+ letters, in SOWPODS).
  4. **Rearrange the letters** — you cannot just add a suffix (like S, ED, ING) or prefix (like RE, UN).
  5. The old word cannot appear as a contiguous substring in the new word.

### Concurrency

- If two players try to claim/steal the same tiles simultaneously, the first valid claim processed by the server wins.

## Scoring

- Each tile has a point value (standard Scrabble values: common letters = 1pt, rare letters up to 10pts).
- A player's score is the sum of all tile points in their claimed words.
- If a word is stolen from you, you lose those points.

## Game End

- The game ends when all tiles have been flipped and no more claims or steals are being made.
- The player with the highest score wins.

## Tile Distribution (98 tiles)

| Letter | Count | Points |
|--------|-------|--------|
| A | 9 | 1 |
| B | 2 | 3 |
| C | 2 | 3 |
| D | 4 | 2 |
| E | 12 | 1 |
| F | 2 | 4 |
| G | 3 | 2 |
| H | 2 | 4 |
| I | 9 | 1 |
| J | 1 | 8 |
| K | 1 | 5 |
| L | 4 | 1 |
| M | 2 | 3 |
| N | 6 | 1 |
| O | 8 | 1 |
| P | 2 | 3 |
| Q | 1 | 10 |
| R | 6 | 1 |
| S | 4 | 1 |
| T | 6 | 1 |
| U | 4 | 1 |
| V | 2 | 4 |
| W | 2 | 4 |
| X | 1 | 8 |
| Y | 2 | 4 |
| Z | 1 | 10 |
