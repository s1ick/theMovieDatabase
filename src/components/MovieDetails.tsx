import { poster, missingPoster } from '../poster';
import { useEffect, useState, lazy, Suspense } from 'react';
import { Movie } from '../types/movie';
import { motion } from 'framer-motion';
import { details } from '../catalog';
import { demo } from '../config';
import { downloadCSV } from '../csv';

const Rating = lazy(() => import('./Rating'));

interface MovieDetailsProps {
  imdbID: string;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (movie: Movie) => void;
}

const MovieDetails = ({ imdbID, onClose, isFavorite, onToggleFavorite }: MovieDetailsProps) => {
  const [movie, setMovie] = useState<Movie | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setIsLoading(true);
    details(imdbID, signal)
      .then((result) => {
        if (!signal.aborted) setMovie(result);
      })
      .catch(() => {
        if (!signal.aborted) setMovie(null);
      })
      .finally(() => {
        if (!signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [imdbID]);

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-lg p-6"
        >
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </motion.div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-lg p-6 max-w-md w-full"
        >
          <p>Failed to load movie details</p>
          <button
            aria-label="Close"
            onClick={onClose}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            Close
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center p-4 overflow-y-auto">
      <motion.div
        className="bg-white rounded-lg p-6 max-w-2xl w-full my-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-2xl font-bold">
            {movie.Title} ({movie.Year})
          </h2>
          <button
            aria-label="Close"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          <motion.div className="flex-shrink-0" whileHover={{ scale: 1.02 }}>
            <img
              src={poster(movie.Poster)}
              onError={missingPoster}
              alt={movie.Title}
              className="w-full max-w-xs rounded-lg shadow-md"
            />
          </motion.div>

          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <motion.button
                aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                onClick={() => onToggleFavorite(movie)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="p-2 text-red-500 hover:text-red-700 transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill={isFavorite ? 'currentColor' : 'none'}
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
              </motion.button>

              <motion.button
                onClick={() => downloadCSV([movie], 'details.csv')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 mr-1"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
                Export
              </motion.button>
            </div>

            <div className="space-y-3">
              <p>
                <span className="font-semibold">Plot:</span> {movie.Plot}
              </p>
              <p>
                <span className="font-semibold">Director:</span> {movie.Director}
              </p>
              <p>
                <span className="font-semibold">Actors:</span> {movie.Actors}
              </p>
              <p>
                <span className="font-semibold">Genre:</span> {movie.Genre}
              </p>
              <p>
                <span className="font-semibold">Runtime:</span> {movie.Runtime}
              </p>
              <p>
                <span className="font-semibold">IMDb Rating:</span> {movie.imdbRating}/10
              </p>
            </div>

            {!demo && (
              <div className="pt-4 border-t">
                <h3 className="font-semibold mb-2">Your Rating:</h3>
                <Suspense fallback="Loading…">
                  <Rating movieId={imdbID} />
                </Suspense>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default MovieDetails;
