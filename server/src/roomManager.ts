import {
  type GameState,
  type Player,
  createShuffledPool,
} from '@swipe/shared';

export type Room = {
  id: string;
  state: GameState;
  playerSocketMap: Map<string, string>; // playerId -> socketId
};

const rooms = new Map<string, Room>();

const generateRoomCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I or O to avoid confusion
  let code: string;
  do {
    code = Array.from({ length: 4 }, () =>
      chars[Math.floor(Math.random() * chars.length)]
    ).join('');
  } while (rooms.has(code));
  return code;
};

const generatePlayerId = (): string =>
  `p-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const createRoom = (playerName: string, socketId: string): { room: Room; playerId: string } => {
  const roomId = generateRoomCode();
  const playerId = generatePlayerId();

  const player: Player = {
    id: playerId,
    name: playerName,
    connected: true,
  };

  const room: Room = {
    id: roomId,
    state: {
      roomId,
      phase: 'waiting',
      players: [player],
      tilePool: createShuffledPool(),
      claimedWords: [],
      currentTurnPlayerId: null,
      turnOrder: [],
      log: [{ timestamp: Date.now(), message: `Room ${roomId} created. Waiting for players...` }],
    },
    playerSocketMap: new Map([[playerId, socketId]]),
  };

  rooms.set(roomId, room);
  return { room, playerId };
};

export const joinRoom = (
  roomId: string,
  playerName: string,
  socketId: string,
  existingPlayerId?: string,
): { room: Room; playerId: string } | { error: string } => {
  const room = rooms.get(roomId.toUpperCase());
  if (!room) return { error: `Room "${roomId}" not found` };

  // Reconnecting player
  if (existingPlayerId) {
    const existing = room.state.players.find(p => p.id === existingPlayerId);
    if (existing) {
      existing.connected = true;
      room.playerSocketMap.set(existingPlayerId, socketId);
      room.state.log.push({
        timestamp: Date.now(),
        message: `${existing.name} reconnected`,
      });
      return { room, playerId: existingPlayerId };
    }
  }

  if (room.state.phase !== 'waiting') {
    return { error: 'Game already in progress' };
  }

  if (room.state.players.length >= 6) {
    return { error: 'Room is full (max 6 players)' };
  }

  const playerId = generatePlayerId();
  const player: Player = {
    id: playerId,
    name: playerName,
    connected: true,
  };

  room.state.players.push(player);
  room.playerSocketMap.set(playerId, socketId);
  room.state.log.push({
    timestamp: Date.now(),
    message: `${playerName} joined the room`,
  });

  return { room, playerId };
};

export const getRoom = (roomId: string): Room | undefined =>
  rooms.get(roomId.toUpperCase());

export const getRoomBySocketId = (socketId: string): { room: Room; playerId: string } | undefined => {
  for (const room of rooms.values()) {
    for (const [playerId, sid] of room.playerSocketMap) {
      if (sid === socketId) return { room, playerId };
    }
  }
  return undefined;
};

export const disconnectPlayer = (socketId: string): { room: Room; playerId: string } | undefined => {
  const found = getRoomBySocketId(socketId);
  if (!found) return undefined;

  const { room, playerId } = found;
  const player = room.state.players.find(p => p.id === playerId);
  if (player) {
    player.connected = false;
    room.state.log.push({
      timestamp: Date.now(),
      message: `${player.name} disconnected`,
    });
  }

  // Clean up empty rooms
  const allDisconnected = room.state.players.every(p => !p.connected);
  if (allDisconnected) {
    rooms.delete(room.id);
  }

  return found;
};

export const removeRoom = (roomId: string): void => {
  rooms.delete(roomId);
};
