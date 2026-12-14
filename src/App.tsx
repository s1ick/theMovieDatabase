import { useState, ReactNode } from 'react';
import { Movie } from './types/movie';
import Favorites from './components/Favorites';
import MovieDetails from './components/MovieDetails';
import Home from './pages/Home';
import Recommendations from './components/Recommendations';
import { useRecommendations } from './hooks/useRecommendations';
import { downloadCSV } from './csv';
import { sample } from './sample';

interface Account {
  favorites: Movie[];
  profile: ReactNode;
  save: (id: string, movie?: Movie) => Promise<void>;
}

export default function App({ account }: { account?: Account }) {
  const [local, setLocal] = useState<Movie[]>([]);
  const [catalog, setCatalog] = useState<Movie[]>(account ? [] : sample);
  const [selected, select] = useState<string | null>(null);
  const [tab, setTab] = useState<'search' | 'favorites' | 'recommendations'>('search');
  const favorites = account?.favorites ?? local;
  const recommendations = useRecommendations(favorites, catalog);

  function save(id: string, movie?: Movie) {
    if (account) {
      void account.save(id, movie);
      return;
    }
    setLocal((previous) => {
      const others = previous.filter((item) => item.imdbID !== id);
      return movie ? [...others, movie] : others;
    });
  }

  function remember(results: Movie[]) {
    setCatalog((previous) => {
      const movies = new Map(previous.map((item) => [item.imdbID, item]));
      for (const movie of results) movies.set(movie.imdbID, movie);
      return Array.from(movies.values());
    });
  }

  const isFavorite = favorites.some((movie) => movie.imdbID === selected);
  const tabs = {
    search: 'Search Movies',
    favorites: 'Favorites (' + favorites.length + ')',
    recommendations: 'Recommendations',
  };
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto p-4 flex flex-wrap gap-2 justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800">Movie Finder</h1>
          {account?.profile ?? (
            <p className="text-sm text-gray-600">Demo · 4 films · Favorites last until reload</p>
          )}
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-6">
        <nav className="flex flex-wrap border-b mb-6">
          {(['search', 'favorites', 'recommendations'] as const).map((key) => (
            <button
              key={key}
              aria-pressed={tab === key}
              onClick={() => setTab(key)}
              className={
                'p-3 text-sm font-medium ' +
                (tab === key
                  ? 'border-b-2 border-blue-500 text-blue-700 bg-blue-50'
                  : 'text-gray-600')
              }
            >
              {tabs[key]}
            </button>
          ))}
        </nav>
        {tab === 'search' && <Home onSearch={remember} onSelectMovie={select} />}
        {tab === 'favorites' && (
          <Favorites
            favorites={favorites}
            onSelect={select}
            onRemove={(id) => save(id)}
            onExport={() => downloadCSV(favorites)}
          />
        )}
        {tab === 'recommendations' && (
          <Recommendations
            recommendations={recommendations}
            onAddFavorite={(movie) => save(movie.imdbID, movie)}
            onSelectMovie={select}
          />
        )}
        {selected && (
          <MovieDetails
            key={selected}
            imdbID={selected}
            onClose={() => select(null)}
            isFavorite={isFavorite}
            onToggleFavorite={(movie) => save(selected, isFavorite ? undefined : movie)}
          />
        )}
      </main>
    </div>
  );
}
