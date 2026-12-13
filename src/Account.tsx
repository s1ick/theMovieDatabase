import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { collection, deleteDoc, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import Auth from './components/Auth';
import UserProfile from './components/UserProfile';
import App from './App';
import type { Movie } from './types/movie';

export default function Account() {
  const [user, loading, error] = useAuthState(auth);
  if (loading) return <p role="status">Loading…</p>;
  if (error) return <p role="alert">Could not check your account. Please refresh.</p>;
  return user ? <Library key={user.uid} uid={user.uid} /> : <Auth />;
}

function Library({ uid }: { uid: string }) {
  const [favorites, setFavorites] = useState<Movie[]>([]);
  const [error, setError] = useState('');
  useEffect(
    () =>
      onSnapshot(
        collection(db, 'users', uid, 'favorites'),
        (snapshot) => {
          setFavorites(
            snapshot.docs.map((item) => {
              const row = item.data();
              return {
                imdbID: item.id,
                Title: row.Title || row.title,
                Year: row.Year || row.year,
                Poster: row.Poster || row.poster,
                Type: row.Type || row.type,
                Genre: row.Genre || row.genre,
                Director: row.Director || row.director,
                Actors: row.Actors || row.actors,
                Plot: row.Plot || row.plot,
                imdbRating: row.imdbRating,
                addedAt: row.addedAt,
              };
            }),
          );
          setError('');
        },
        () => setError('Favorites could not be loaded.'),
      ),
    [uid],
  );

  async function save(id: string, movie?: Movie) {
    const ref = doc(db, 'users', uid, 'favorites', id);
    try {
      if (!movie) await deleteDoc(ref);
      else
        await setDoc(ref, {
          imdbID: id,
          Title: movie.Title,
          Year: movie.Year,
          Poster: movie.Poster || 'N/A',
          Genre: movie.Genre || '',
          Type: movie.Type || 'movie',
          Director: movie.Director || '',
          Actors: movie.Actors || '',
          Plot: movie.Plot || '',
          imdbRating: movie.imdbRating || '',
          addedAt: new Date().toISOString(),
        });
      setError('');
    } catch {
      setError('Could not update favorites. Please retry.');
    }
  }

  return (
    <>
      {error && <p role="alert">{error}</p>}
      <App account={{ favorites, save, profile: <UserProfile /> }} />
    </>
  );
}
