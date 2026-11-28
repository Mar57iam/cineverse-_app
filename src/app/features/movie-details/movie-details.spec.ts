import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { MovieDetail } from '../../core/models/tmdb.model';
import { MovieCatalogService } from '../../core/services/movie-catalog.service';
import { WatchlistService } from '../../core/services/watchlist.service';
import { MovieDetails } from './movie-details';

describe('MovieDetails', () => {
  const storageKey = 'cineverse.watchlist.v1';
  const movieDetails: MovieDetail = {
    id: 555,
    title: 'Interstellar',
    overview: 'A journey beyond the stars.',
    backdrop_path: '/interstellar-bg.jpg',
    poster_path: '/interstellar.jpg',
    vote_average: 8.7,
    release_date: '2014-11-05',
    runtime: 169,
    genres: [{ id: 878, name: 'Science Fiction' }],
    status: 'Released',
    tagline: 'Mankind was born on Earth.',
  };

  beforeEach(async () => {
    globalThis.localStorage.removeItem(storageKey);
    await TestBed.configureTestingModule({
      imports: [MovieDetails],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ id: '555' })) },
        },
        {
          provide: MovieCatalogService,
          useValue: {
            getDetails: () => of(movieDetails),
          },
        },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    globalThis.localStorage.removeItem(storageKey);
  });

  it('renders movie details and toggles watchlist state', () => {
    const watchlistService = TestBed.inject(WatchlistService);
    const fixture = TestBed.createComponent(MovieDetails);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent).toContain('Interstellar');
    expect(element.textContent).toContain('2h 49m');

    const button = element.querySelector('.watchlist-button') as HTMLButtonElement;
    expect(button.textContent).toContain('Add to watchlist');

    button.click();
    fixture.detectChanges();

    expect(button.textContent).toContain('Added to watchlist');
    expect(watchlistService.items()).toEqual([
      {
        id: 555,
        title: 'Interstellar',
        overview: 'A journey beyond the stars.',
        posterPath: '/interstellar.jpg',
        backdropPath: '/interstellar-bg.jpg',
        voteAverage: 8.7,
        releaseDate: '2014-11-05',
        mediaType: 'movie',
      },
    ]);
  });
});
