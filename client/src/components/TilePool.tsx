import type { Tile as TileType } from '@swipe/shared';
import Tile from './Tile';
import './TilePool.css';

type Props = {
  tiles: TileType[];
  onFlip: () => void;
  canFlip: boolean;
  remainingCount: number;
};

const TilePool = ({ tiles, onFlip, canFlip, remainingCount }: Props) => {
  const faceUpTiles = tiles.filter(t => t.state === 'faceUp');

  return (
    <div className="tile-pool">
      <div className="tile-pool__header">
        <button className="btn-primary" onClick={onFlip} disabled={!canFlip}>
          Flip Tile
        </button>
        <span className="tile-pool__remaining">{remainingCount} remaining</span>
      </div>
      <div className="tile-pool__tiles">
        {faceUpTiles.length === 0 ? (
          <p className="tile-pool__empty">No tiles flipped yet</p>
        ) : (
          faceUpTiles.map(tile => <Tile key={tile.id} tile={tile} />)
        )}
      </div>
    </div>
  );
};

export default TilePool;
