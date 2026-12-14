import test from 'node:test';
import assert from 'node:assert/strict';
import { recommend } from '../src/recommendations.ts';
import { toCSV } from '../src/csv.ts';

function movie(imdbID, Genre = 'Drama', Year = '2000') {
  return { imdbID, Genre, Year, Title: 'A', Poster: '' };
}

test('recommendations exclude favorites and repeated IDs and preserve ties', () => {
  const first = movie('1');
  const second = movie('2');
  const third = movie('3');
  const recent = movie('4', 'Drama', '2024');
  const input = Object.freeze([first, second, third, second, recent]);
  assert.deepEqual(recommend([first], input, 2026), [recent, second, third]);
});

test('recommendations require favorites and return at most ten films', () => {
  const input = Array.from({ length: 15 }, (_, i) => movie(String(i)));
  assert.deepEqual(recommend([], input), []);
  assert.equal(recommend([input[0]], input).length, 10);
});

test('CSV quotes commas, embedded quotes, line breaks and formula-like text', () => {
  const csv = toCSV([{ ...movie('1'), Title: ' =1+1', Plot: 'Talk, "then"\nlisten' }]);
  assert.ok(csv.includes(`"' =1+1"`));
  assert.ok(csv.includes('"Talk, ""then""\nlisten"'));
  assert.equal(toCSV([]).split('\r\n').length, 1);
});
