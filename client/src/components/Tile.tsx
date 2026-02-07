import type { Tile as TileType, ClientTile } from '@swipe/shared';
import './Tile.css';

type Props = {
  tile: TileType | ClientTile;
};

const Tile = ({ tile }: Props) => {
  const isFaceDown = tile.state === 'pool';
  const letter = isFaceDown ? null : tile.letter;

  return (
    <div className={`tile ${isFaceDown ? 'tile--facedown' : 'tile--faceup'}`}>
      {letter && (
        <>
          <span className="tile__letter">{letter}</span>
          <span className="tile__points">{tile.points}</span>
        </>
      )}
    </div>
  );
};

export default Tile;
