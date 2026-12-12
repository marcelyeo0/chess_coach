import { useEffect, useState } from 'react';
import { loadOpeningBook, type OpeningBook } from './book';

export function useOpeningBook(): OpeningBook | null {
  const [book, setBook] = useState<OpeningBook | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadOpeningBook()
      .then((loaded) => {
        if (!cancelled) setBook(loaded);
      })
      .catch((error: unknown) => console.error('Livre d’ouvertures indisponible', error));
    return () => {
      cancelled = true;
    };
  }, []);
  return book;
}
