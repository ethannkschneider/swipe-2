import { useState, type FormEvent } from 'react';
import './WordClaimInput.css';

type Props = {
  onClaim: (word: string) => void;
  disabled: boolean;
  error: string | null;
};

const WordClaimInput = ({ onClaim, disabled, error }: Props) => {
  const [word, setWord] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = word.trim();
    if (trimmed.length > 0) {
      onClaim(trimmed);
      setWord('');
    }
  };

  return (
    <form className="word-claim" onSubmit={handleSubmit}>
      <input
        type="text"
        value={word}
        onChange={e => setWord(e.target.value.toUpperCase())}
        placeholder="Claim a word..."
        disabled={disabled}
        className="word-claim__input"
        autoComplete="off"
      />
      <button type="submit" className="btn-primary" disabled={disabled || word.trim().length < 4}>
        Claim
      </button>
      <p className="word-claim__error">{error ?? '\u00A0'}</p>
    </form>
  );
};

export default WordClaimInput;
