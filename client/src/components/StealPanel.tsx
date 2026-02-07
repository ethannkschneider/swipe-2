import { useState, type FormEvent } from 'react';
import './StealPanel.css';

type Props = {
  targetWordId: string;
  targetWord: string;
  onSteal: (wordId: string, newWord: string) => void;
  onCancel: () => void;
  error: string | null;
};

const StealPanel = ({ targetWordId, targetWord, onSteal, onCancel, error }: Props) => {
  const [newWord, setNewWord] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newWord.trim();
    if (trimmed.length > 0) {
      onSteal(targetWordId, trimmed);
    }
  };

  return (
    <div className="steal-panel">
      <div className="steal-panel__header">
        <span>Stealing "<strong>{targetWord}</strong>" — enter new word:</span>
        <button className="btn-secondary" onClick={onCancel}>Cancel</button>
      </div>
      <form className="steal-panel__form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={newWord}
          onChange={e => setNewWord(e.target.value.toUpperCase())}
          placeholder="New word using all letters + more..."
          autoFocus
          autoComplete="off"
          className="steal-panel__input"
        />
        <button type="submit" className="btn-primary" disabled={newWord.trim().length < 4}>
          Steal
        </button>
      </form>
      {error && <p className="steal-panel__error">{error}</p>}
    </div>
  );
};

export default StealPanel;
