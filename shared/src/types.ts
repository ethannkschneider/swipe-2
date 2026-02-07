export type TileState = 'pool' | 'faceUp' | 'claimed';

export type Tile = {
  id: number;
  letter: string;
  points: number;
  state: TileState;
};

export type ClaimedWord = {
  id: string;
  word: string;
  tileIds: number[];
  ownerId: string;
};

export type Player = {
  id: string;
  name: string;
  connected: boolean;
};

export type GamePhase = 'waiting' | 'playing' | 'finished';

export type LogEntry = {
  timestamp: number;
  message: string;
};

export type GameState = {
  roomId: string;
  phase: GamePhase;
  players: Player[];
  tilePool: Tile[];
  claimedWords: ClaimedWord[];
  currentTurnPlayerId: string | null;
  turnOrder: string[];
  log: LogEntry[];
};

// What the client sees — face-down tiles have letters hidden
export type ClientTile = {
  id: number;
  letter: string | null; // null when face-down
  points: number;
  state: TileState;
};

export type ClientGameState = Omit<GameState, 'tilePool'> & {
  tilePool: ClientTile[];
};

// Socket events
export type ServerToClientEvents = {
  gameState: (state: ClientGameState) => void;
  error: (message: string) => void;
  roomJoined: (roomId: string, playerId: string) => void;
};

export type ClientToServerEvents = {
  createRoom: (playerName: string) => void;
  joinRoom: (roomId: string, playerName: string) => void;
  startGame: () => void;
  flipTile: () => void;
  claimWord: (word: string) => void;
  stealWord: (wordId: string, newWord: string) => void;
  leaveRoom: () => void;
};
