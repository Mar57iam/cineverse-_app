import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TmdbItem } from '../../core/models/tmdb.model';
import { WatchlistService } from '../../core/services/watchlist.service';
import { Watchlist } from './watchlist';

describe('Watchlist', () => {
  const storageKey = 'cineverse.watchlist.v1';
  const movie: TmdbItem = {
    id: 101,
    title: 'Inception',
    overview: 'Dream within a dream.',
    posterPath: '/inception.jpg',
    backdropPath: null,
    voteAverage: 8.8,
    releaseDate: '2010-07-16',
    mediaType: 'movie',
  };
  const tvShow: TmdbItem = {
    id: 202,
    title: 'Severance',
    overview: 'Work-life separation.',
    posterPath: '/severance.jpg',
    backdropPath: null,
    voteAverage: 8.7,
    releaseDate: '2022-02-18',
    mediaType: 'tv',
  };

  beforeEach(async () => {
    globalThis.localStorage.removeItem(storageKey);
    await TestBed.configureTestingModule({
      imports: [Watchlist],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    globalThis.localStorage.removeItem(storageKey);
  });

  it('shows the header and empty state with Explore Movies button when nothing is saved', () => {
    const fixture = TestBed.createComponent(Watchlist);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent).toContain('My Watchlist');
    expect(element.textContent).toContain('Your personal collection of movies and shows.');
    const exploreLink = element.querySelector('a.explore-button');
    expect(exploreLink?.textContent?.trim()).toBe('Explore Movies');
    expect(exploreLink?.getAttribute('href')).toBe('/movies');
  });

  it('displays items added via WatchlistService and filters between All, Movies, and TV Shows', () => {
    const watchlistService = TestBed.inject(WatchlistService);
    watchlistService.toggle(movie);
    watchlistService.toggle(tvShow);

    const fixture = TestBed.createComponent(Watchlist);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('app-movie-card').length).toBe(2);

    const tabButtons = Array.from(element.querySelectorAll('.watchlist-tabs button')) as HTMLButtonElement[];
    const moviesTab = tabButtons.find((button) => button.textContent?.includes('Movies'));
    const tvShowsTab = tabButtons.find((button) => button.textContent?.includes('TV Shows'));

    moviesTab?.click();
    fixture.detectChanges();
    expect(element.querySelectorAll('app-movie-card').length).toBe(1);
    expect(element.textContent).toContain('Inception');
    expect(element.textContent).not.toContain('Severance');

    tvShowsTab?.click();
    fixture.detectChanges();
    expect(element.querySelectorAll('app-movie-card').length).toBe(1);
    expect(element.textContent).toContain('Severance');
    expect(element.textContent).not.toContain('Inception');
  });

  it('removes an item from the watchlist and localStorage when toggled off', () => {
    const watchlistService = TestBed.inject(WatchlistService);
    watchlistService.toggle(movie);
    watchlistService.toggle(tvShow);

    const fixture = TestBed.createComponent(Watchlist);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const removeButtons = element.querySelectorAll('app-movie-card .save-button');
    (removeButtons[0] as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(element.querySelectorAll('app-movie-card').length).toBe(1);
    expect(watchlistService.items()).toEqual([tvShow]);
    expect(JSON.parse(globalThis.localStorage.getItem(storageKey) ?? '[]')).toEqual([tvShow]);
  });
});
