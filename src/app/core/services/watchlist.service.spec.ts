import { TestBed } from '@angular/core/testing';
import { WatchlistService } from './watchlist.service';
import { TmdbItem } from '../models/tmdb.model';

describe('WatchlistService', () => {
  const storageKey = 'cineverse.watchlist.v1';
  const movie: TmdbItem = {
    id: 11,
    title: 'Saved film',
    overview: 'A plot.',
    posterPath: '/movie.jpg',
    backdropPath: null,
    voteAverage: 8,
    releaseDate: '2024-01-02',
    mediaType: 'movie',
  };
  const show: TmdbItem = {
    ...movie,
    id: 22,
    title: 'Saved series',
    releaseDate: '2023-02-03',
    mediaType: 'tv',
  };

  beforeEach(() => {
    globalThis.localStorage.removeItem(storageKey);
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    globalThis.localStorage.removeItem(storageKey);
  });

  it('persists movies and TV shows and restores them in a new service instance', () => {
    const service = TestBed.inject(WatchlistService);
    expect(service.toggle(movie)).toBe(true);
    expect(service.toggle(show)).toBe(true);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const restoredService = TestBed.inject(WatchlistService);

    expect(restoredService.items()).toEqual([movie, show]);
    expect(restoredService.has(movie)).toBe(true);
  });

  it('removes a saved item from local storage', () => {
    globalThis.localStorage.setItem(storageKey, JSON.stringify([movie, show]));
    const service = TestBed.inject(WatchlistService);

    expect(service.remove(movie)).toBe(true);
    expect(service.items()).toEqual([show]);
    expect(JSON.parse(globalThis.localStorage.getItem(storageKey) ?? '[]')).toEqual([show]);
  });

  it('reports corrupt stored data without throwing', () => {
    globalThis.localStorage.setItem(storageKey, 'not-json');
    const service = TestBed.inject(WatchlistService);

    expect(service.items()).toEqual([]);
    expect(service.errorMessage()).toContain('invalid');
  });
});
