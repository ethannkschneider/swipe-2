import type { Server, Socket } from 'socket.io';
import type { ClientToServerEvents, ServerToClientEvents } from '@swipe/shared';
import {
  createRoom,
  joinRoom,
  getRoomBySocketId,
  disconnectPlayer,
  type Room,
} from './roomManager.js';
import {
  startGame,
  flipTile,
  claimWord,
  stealWord,
  toClientState,
} from './gameEngine.js';

type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents>;
type TypedServer = Server<ClientToServerEvents, ServerToClientEvents>;

const broadcastState = (io: TypedServer, room: Room): void => {
  const clientState = toClientState(room.state);
  io.to(room.id).emit('gameState', clientState);
};

export const registerSocketHandlers = (io: TypedServer): void => {
  io.on('connection', (socket: TypedSocket) => {
    console.log(`Connected: ${socket.id}`);

    socket.on('createRoom', (playerName: string) => {
      const { room, playerId } = createRoom(playerName, socket.id);
      socket.join(room.id);
      socket.emit('roomJoined', room.id, playerId);
      broadcastState(io, room);
      console.log(`Room ${room.id} created by ${playerName}`);
    });

    socket.on('joinRoom', (roomId: string, playerName: string) => {
      const result = joinRoom(roomId, playerName, socket.id);
      if ('error' in result) {
        socket.emit('error', result.error);
        return;
      }
      const { room, playerId } = result;
      socket.join(room.id);
      socket.emit('roomJoined', room.id, playerId);
      broadcastState(io, room);
      console.log(`${playerName} joined room ${room.id}`);
    });

    socket.on('startGame', () => {
      const found = getRoomBySocketId(socket.id);
      if (!found) return;

      const { room } = found;
      const result = startGame(room.state);
      if (!result.ok) {
        socket.emit('error', result.error);
        return;
      }
      room.state = result.state;
      broadcastState(io, room);
    });

    socket.on('flipTile', () => {
      const found = getRoomBySocketId(socket.id);
      if (!found) return;

      const { room, playerId } = found;
      const result = flipTile(room.state, playerId);
      if (!result.ok) {
        socket.emit('error', result.error);
        return;
      }
      room.state = result.state;
      broadcastState(io, room);
    });

    socket.on('claimWord', (word: string) => {
      const found = getRoomBySocketId(socket.id);
      if (!found) return;

      const { room, playerId } = found;
      const result = claimWord(room.state, playerId, word);
      if (!result.ok) {
        socket.emit('error', result.error);
        return;
      }
      room.state = result.state;
      broadcastState(io, room);
    });

    socket.on('stealWord', (wordId: string, newWord: string) => {
      const found = getRoomBySocketId(socket.id);
      if (!found) return;

      const { room, playerId } = found;
      const result = stealWord(room.state, playerId, wordId, newWord);
      if (!result.ok) {
        socket.emit('error', result.error);
        return;
      }
      room.state = result.state;
      broadcastState(io, room);
    });

    socket.on('leaveRoom', () => {
      const found = disconnectPlayer(socket.id);
      if (found) {
        socket.leave(found.room.id);
        broadcastState(io, found.room);
      }
    });

    socket.on('disconnect', () => {
      const found = disconnectPlayer(socket.id);
      if (found) {
        broadcastState(io, found.room);
      }
      console.log(`Disconnected: ${socket.id}`);
    });
  });
};
