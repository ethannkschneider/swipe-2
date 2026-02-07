import { useEffect, useState, useCallback } from 'react';
import type { ClientGameState } from '@swipe/shared';
import type { TypedSocket } from './useSocket';

const PLAYER_ID_KEY = 'swipe_player_id';
const ROOM_ID_KEY = 'swipe_room_id';

export const persistSession = (roomId: string, playerId: string): void => {
  sessionStorage.setItem(PLAYER_ID_KEY, playerId);
  sessionStorage.setItem(ROOM_ID_KEY, roomId);
};

export const getPersistedSession = (): { roomId: string; playerId: string } | null => {
  const roomId = sessionStorage.getItem(ROOM_ID_KEY);
  const playerId = sessionStorage.getItem(PLAYER_ID_KEY);
  if (roomId && playerId) return { roomId, playerId };
  return null;
};

export const clearSession = (): void => {
  sessionStorage.removeItem(PLAYER_ID_KEY);
  sessionStorage.removeItem(ROOM_ID_KEY);
};

export const useGame = (socket: TypedSocket | null) => {
  const [gameState, setGameState] = useState<ClientGameState | null>(null);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!socket) return;

    const onGameState = (state: ClientGameState) => {
      setGameState(state);
    };

    const onRoomJoined = (newRoomId: string, newPlayerId: string) => {
      setRoomId(newRoomId);
      setPlayerId(newPlayerId);
      persistSession(newRoomId, newPlayerId);
      setError(null);
    };

    const onError = (message: string) => {
      setError(message);
    };

    socket.on('gameState', onGameState);
    socket.on('roomJoined', onRoomJoined);
    socket.on('error', onError);

    return () => {
      socket.off('gameState', onGameState);
      socket.off('roomJoined', onRoomJoined);
      socket.off('error', onError);
    };
  }, [socket]);

  const createRoom = useCallback((playerName: string) => {
    socket?.emit('createRoom', playerName);
  }, [socket]);

  const joinRoom = useCallback((joinRoomId: string, playerName: string) => {
    socket?.emit('joinRoom', joinRoomId, playerName);
  }, [socket]);

  const startGame = useCallback(() => {
    socket?.emit('startGame');
  }, [socket]);

  const flipTile = useCallback(() => {
    socket?.emit('flipTile');
  }, [socket]);

  const claimWord = useCallback((word: string) => {
    socket?.emit('claimWord', word);
  }, [socket]);

  const stealWord = useCallback((wordId: string, newWord: string) => {
    socket?.emit('stealWord', wordId, newWord);
  }, [socket]);

  const leaveRoom = useCallback(() => {
    socket?.emit('leaveRoom');
    setRoomId(null);
    setPlayerId(null);
    setGameState(null);
    clearSession();
  }, [socket]);

  return {
    gameState,
    roomId,
    playerId,
    error,
    createRoom,
    joinRoom,
    startGame,
    flipTile,
    claimWord,
    stealWord,
    leaveRoom,
  };
};
