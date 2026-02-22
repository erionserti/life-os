'use client';

import { useEffect } from 'react';
import { useInspirationStore } from '@/stores/useInspirationStore';
import { fetchRandomQuote } from '@/lib/quotes';

export default function InspirationWidget() {
  const { currentQuote, setCurrentQuote, addFavorite, removeFavorite, isFavorite } = useInspirationStore();

  useEffect(() => {
    if (!currentQuote) {
      fetchRandomQuote().then(setCurrentQuote);
    }
  }, []);

  const handleNewQuote = async () => {
    const quote = await fetchRandomQuote();
    setCurrentQuote(quote);
  };

  const handleToggleFavorite = () => {
    if (!currentQuote) return;
    if (isFavorite(currentQuote.text)) {
      removeFavorite(currentQuote.text);
    } else {
      addFavorite(currentQuote);
    }
  };

  if (!currentQuote) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-text-muted">Loading inspiration...</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
      <p className="text-sm italic leading-relaxed text-text-secondary">
        &ldquo;{currentQuote.text}&rdquo;
      </p>
      <p className="text-xs text-text-muted">— {currentQuote.author}</p>
      <div className="flex gap-2">
        <button
          onClick={handleNewQuote}
          className="rounded-md px-2 py-0.5 text-xs text-text-muted hover:bg-surface-hover hover:text-text-primary"
        >
          New Quote
        </button>
        <button
          onClick={handleToggleFavorite}
          className={`rounded-md px-2 py-0.5 text-xs ${
            isFavorite(currentQuote.text) ? 'text-danger' : 'text-text-muted hover:text-danger'
          }`}
        >
          {isFavorite(currentQuote.text) ? '♥' : '♡'}
        </button>
      </div>
    </div>
  );
}
