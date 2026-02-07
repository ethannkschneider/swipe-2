import { useEffect, useRef } from 'react';
import type { LogEntry } from '@swipe/shared';
import './GameLog.css';

type Props = {
  entries: LogEntry[];
};

const GameLog = ({ entries }: Props) => {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [entries.length]);

  return (
    <div className="game-log">
      <h3 className="game-log__title">Log</h3>
      <div className="game-log__entries">
        {entries.map((entry, i) => (
          <div key={i} className="game-log__entry">
            {entry.message}
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
};

export default GameLog;
