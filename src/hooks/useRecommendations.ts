import { useMemo } from 'react';
import type { Movie } from '../types/movie';
import { recommend } from '../recommendations';

export const useRecommendations = (favorites: Movie[], allMovies: Movie[]): Movie[] =>
  useMemo(() => recommend(favorites, allMovies), [favorites, allMovies]);
