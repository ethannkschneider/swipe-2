import { useSocket } from './hooks/useSocket';
import { useGame } from './hooks/useGame';
import LobbyPage from './pages/LobbyPage';
import MultiplayerGamePage from './pages/MultiplayerGamePage';
import ResultsPage from './pages/ResultsPage';

const App = () => {
  const { socket, connected } = useSocket();
  const game = useGame(socket);

  // No room joined yet — show lobby
  if (!game.roomId || !game.playerId || !game.gameState) {
    return (
      <LobbyPage
        onCreateRoom={game.createRoom}
        onJoinRoom={game.joinRoom}
        error={game.error}
        connected={connected}
      />
    );
  }

  // Game finished — show results
  if (game.gameState.phase === 'finished') {
    return (
      <ResultsPage
        gameState={game.gameState}
        playerId={game.playerId}
        onLeaveRoom={game.leaveRoom}
      />
    );
  }

  // In a room (waiting or playing)
  return (
    <MultiplayerGamePage
      gameState={game.gameState}
      playerId={game.playerId}
      roomId={game.roomId}
      onFlipTile={game.flipTile}
      onClaimWord={game.claimWord}
      onStealWord={game.stealWord}
      onStartGame={game.startGame}
      onLeaveRoom={game.leaveRoom}
      error={game.error}
    />
  );
};

export default App;
