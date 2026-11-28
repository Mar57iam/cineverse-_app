import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { TvShowDetails } from '../../core/models/tmdb.model';
import { TvCatalogService } from '../../core/services/tv-catalog.service';
import { WatchlistService } from '../../core/services/watchlist.service';
import { TvDetails } from './tv-details';

describe('TvDetails', () => {
  const storageKey = 'cineverse.watchlist.v1';
  const showDetails: TvShowDetails = {
    id: 333,
    name: 'Andor',
    overview: 'A rebellion begins.',
    backdrop_path: '/andor-bg.jpg',
    poster_path: '/andor.jpg',
    vote_average: 8.5,
    first_air_date: '2022-09-21',
    genres: [{ id: 18, name: 'Drama' }],
    number_of_seasons: 2,
    number_of_episodes: 24,
    status: 'Returning Series',
    tagline: 'One way out.',
  };

  beforeEach(async () => {
    globalThis.localStorage.removeItem(storageKey);
    await TestBed.configureTestingModule({
      imports: [TvDetails],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ id: '333' })) },
        },
        {
          provide: TvCatalogService,
          useValue: {
            getDetails: () => of(showDetails),
          },
        },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    globalThis.localStorage.removeItem(storageKey);
  });

  it('adds and removes the TV show from WatchlistService', () => {
    const watchlistService = TestBed.inject(WatchlistService);
    const fixture = TestBed.createComponent(TvDetails);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const button = element.querySelector('.watchlist-button') as HTMLButtonElement;
    expect(button.textContent).toContain('Add to watchlist');
    expect(button.getAttribute('aria-pressed')).toBe('false');

    button.click();
    fixture.detectChanges();

    expect(button.textContent).toContain('Added to watchlist');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(watchlistService.items()).toEqual([
      {
        id: 333,
        title: 'Andor',
        overview: 'A rebellion begins.',
        posterPath: '/andor.jpg',
        backdropPath: '/andor-bg.jpg',
        voteAverage: 8.5,
        releaseDate: '2022-09-21',
        mediaType: 'tv',
      },
    ]);

    button.click();
    fixture.detectChanges();
    expect(watchlistService.items()).toEqual([]);
  });
});
