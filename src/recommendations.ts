import type { Movie } from './types/movie';

function genres(movie: Movie): string[] {
  return (movie.Genre || '')
    .split(',')
    .map((value) => value.trim())
    .filter((value) => value && value !== 'N/A');
}

export function recommend(
  favorites: readonly Movie[],
  allMovies: readonly Movie[],
  year = new Date().getFullYear(),
): Movie[] {
  if (!favorites.length || !allMovies.length) return [];

  const excluded = new Set(favorites.map((movie) => movie.imdbID));
  const weights = new Map<string, number>();
  for (const movie of favorites) {
    for (const genre of genres(movie)) {
      weights.set(genre, (weights.get(genre) ?? 0) + 1);
    }
  }

  const cutoff = year - 10;
  const ranked: { movie: Movie; score: number }[] = [];
  for (const movie of allMovies) {
    if (excluded.has(movie.imdbID)) continue;
    excluded.add(movie.imdbID);
    const bonus = parseInt(movie.Year, 10) >= cutoff ? 1 : 0;
    const score = genres(movie).reduce((sum, genre) => sum + (weights.get(genre) ?? 0), bonus);
    ranked.push({ movie, score });
  }

  // Stable sort preserves search order when scores match.
  return ranked
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map((entry) => entry.movie);
}
