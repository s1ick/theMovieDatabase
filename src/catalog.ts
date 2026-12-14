import type { Movie } from './types/movie';
import { apiKey, demo } from './config';
import { sample } from './sample';

async function request<T>(params: Record<string, string>, signal: AbortSignal): Promise<T> {
  const query = new URLSearchParams({ ...params, apikey: apiKey || '' });
  const response = await fetch('https://www.omdbapi.com/?' + query, { signal });
  if (!response.ok) throw new Error('Movie service unavailable');
  return response.json();
}

export async function search(title: string, signal: AbortSignal): Promise<Movie[]> {
  if (demo)
    return sample.filter((movie) => movie.Title.toLowerCase().includes(title.toLowerCase()));
  if (!title) return [];
  const data = await request<{ Search?: Movie[]; Response: string; Error?: string }>(
    { s: title },
    signal,
  );
  if (data.Response === 'False' && data.Error !== 'Movie not found!')
    throw new Error('Search failed');
  return data.Search ?? [];
}

export async function details(id: string, signal: AbortSignal): Promise<Movie | null> {
  if (demo) return sample.find((movie) => movie.imdbID === id) ?? null;
  const movie = await request<Movie>({ i: id, plot: 'full' }, signal);
  return movie.Response === 'True' && movie.imdbID === id ? movie : null;
}
