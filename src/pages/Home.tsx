import { useEffect, useRef, useState } from 'react';
import { Movie } from '../types/movie';
import MovieCard from '../components/MovieCard';
import { search } from '../catalog';
import { demo } from '../config';
import { sample } from '../sample';
import SearchBar from '../components/SearchBar';

interface HomeProps {
  onSearch: (results: Movie[]) => void;
  onSelectMovie: (id: string) => void;
}

const Home = ({ onSearch, onSelectMovie }: HomeProps) => {
  const [error, setError] = useState<string | null>(null);
  const [localMovies, setLocalMovies] = useState<Movie[]>(demo ? sample : []);

  const activeRequest = useRef<AbortController | null>(null);
  useEffect(() => () => activeRequest.current?.abort(), []);

  const handleSearch = async (query: string) => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    setError(null);
    try {
      const results = await search(query.trim(), controller.signal);
      if (controller.signal.aborted) return;
      setLocalMovies(results);
      onSearch(results);
      if (!results.length && query.trim()) setError('No movies found');
    } catch {
      if (controller.signal.aborted) return;
      setError('Failed to search movies. Please try again.');
      setLocalMovies([]);
      onSearch([]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-lg shadow">
        <SearchBar onSearch={handleSearch} />
      </div>

      {error && (
        <div role="alert" className="bg-red-50 border-l-4 border-red-500 p-4">
          <div className="flex">
            <div className="text-red-500">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {localMovies.map((movie: Movie) => (
          <MovieCard key={movie.imdbID} movie={movie} onClick={() => onSelectMovie(movie.imdbID)} />
        ))}
      </div>
    </div>
  );
};

export default Home;
