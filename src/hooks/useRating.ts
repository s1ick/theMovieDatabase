import { useState, useEffect } from 'react';
import { doc, getDoc, runTransaction } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { useAuthState } from 'react-firebase-hooks/auth';

const initial = { userRating: null as number | null, averageRating: 0, ratingsCount: 0 };

export const useRating = (movieId: string) => {
  const [user] = useAuthState(auth);
  const [ratings, setRatings] = useState(initial);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let current = true;
    setLoading(true);
    setRatings(initial);
    setError('');
    const film = doc(db, 'movies', movieId);
    const vote = user ? getDoc(doc(film, 'ratings', user.uid)) : undefined;
    Promise.all([getDoc(film), vote])
      .then(([summary, mine]) => {
        if (current)
          setRatings({
            userRating: mine?.data()?.value ?? null,
            averageRating: summary.data()?.averageRating ?? 0,
            ratingsCount: summary.data()?.ratingsCount ?? 0,
          });
      })
      .catch(() => {
        if (current) setError('Could not load ratings.');
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [movieId, user]);

  async function rateMovie(value: number) {
    if (!user || isLoading || !Number.isInteger(value) || value < 1 || value > 5) return;
    const film = doc(db, 'movies', movieId);
    const vote = doc(film, 'ratings', user.uid);
    setLoading(true);
    setError('');
    try {
      // Read the previous vote and aggregate in the same transaction so simultaneous votes cannot overwrite each other.
      const result = await runTransaction(db, async (tx) => {
        const [summary, mine] = await Promise.all([tx.get(film), tx.get(vote)]);
        const count = summary.data()?.ratingsCount ?? 0;
        const total = (summary.data()?.averageRating ?? 0) * count;
        const previous = count > 0 ? mine.data()?.value : undefined;
        const ratingsCount = count + (previous == null ? 1 : 0);
        const averageRating = (total - (previous ?? 0) + value) / ratingsCount;
        tx.set(film, { ratingsCount, averageRating }, { merge: true });
        tx.set(vote, { value });
        return { userRating: value, averageRating, ratingsCount };
      });
      setRatings(result);
    } catch {
      setError('Could not save your rating. Please retry.');
    } finally {
      setLoading(false);
    }
  }

  return { ...ratings, isLoading, error, rateMovie };
};
