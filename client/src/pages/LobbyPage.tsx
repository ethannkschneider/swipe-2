import { useState, type FormEvent } from 'react';
import './LobbyPage.css';

type Props = {
  onCreateRoom: (playerName: string) => void;
  onJoinRoom: (roomId: string, playerName: string) => void;
  error: string | null;
  connected: boolean;
};

const LobbyPage = ({ onCreateRoom, onJoinRoom, error, connected }: Props) => {
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [mode, setMode] = useState<'choose' | 'create' | 'join'>('choose');

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (playerName.trim()) onCreateRoom(playerName.trim());
  };

  const handleJoin = (e: FormEvent) => {
    e.preventDefault();
    if (playerName.trim() && roomCode.trim()) {
      onJoinRoom(roomCode.trim().toUpperCase(), playerName.trim());
    }
  };

  if (!connected) {
    return (
      <div className="lobby">
        <h1 className="lobby__title">Swipe</h1>
        <p className="lobby__subtitle">Connecting to server...</p>
      </div>
    );
  }

  return (
    <div className="lobby">
      <h1 className="lobby__title">Swipe</h1>
      <p className="lobby__subtitle">Real-time multiplayer word game</p>

      {error && <p className="lobby__error">{error}</p>}

      {mode === 'choose' && (
        <div className="lobby__choices">
          <button className="btn-primary lobby__btn" onClick={() => setMode('create')}>
            Create Room
          </button>
          <button className="btn-secondary lobby__btn" onClick={() => setMode('join')}>
            Join Room
          </button>
        </div>
      )}

      {mode === 'create' && (
        <form className="lobby__form" onSubmit={handleCreate}>
          <input
            type="text"
            value={playerName}
            onChange={e => setPlayerName(e.target.value)}
            placeholder="Your name"
            maxLength={20}
            autoFocus
          />
          <button type="submit" className="btn-primary" disabled={!playerName.trim()}>
            Create
          </button>
          <button type="button" className="btn-secondary" onClick={() => setMode('choose')}>
            Back
          </button>
        </form>
      )}

      {mode === 'join' && (
        <form className="lobby__form" onSubmit={handleJoin}>
          <input
            type="text"
            value={playerName}
            onChange={e => setPlayerName(e.target.value)}
            placeholder="Your name"
            maxLength={20}
            autoFocus
          />
          <input
            type="text"
            value={roomCode}
            onChange={e => setRoomCode(e.target.value.toUpperCase())}
            placeholder="Room code"
            maxLength={4}
            className="lobby__room-code"
          />
          <button
            type="submit"
            className="btn-primary"
            disabled={!playerName.trim() || roomCode.trim().length !== 4}
          >
            Join
          </button>
          <button type="button" className="btn-secondary" onClick={() => setMode('choose')}>
            Back
          </button>
        </form>
      )}
    </div>
  );
};

export default LobbyPage;
