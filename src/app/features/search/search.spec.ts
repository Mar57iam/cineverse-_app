import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { CatalogPage } from '../../core/models/tmdb.model';
import { SearchService } from '../../core/services/search.service';
import { Search } from './search';

describe('Search', () => {
  const queryParams$ = new BehaviorSubject(convertToParamMap({ q: 'dune' }));
  const searchPage: CatalogPage = {
    page: 1,
    totalPages: 1,
    totalResults: 2,
    results: [
      {
        id: 1,
        title: 'Dune',
        overview: 'Movie plot.',
        posterPath: '/dune.jpg',
        backdropPath: null,
        voteAverage: 8.1,
        releaseDate: '2021-10-22',
        mediaType: 'movie',
      },
      {
        id: 2,
        title: 'Dune: Prophecy',
        overview: 'Series plot.',
        posterPath: '/prophecy.jpg',
        backdropPath: null,
        voteAverage: 7.4,
        releaseDate: '2024-11-17',
        mediaType: 'tv',
      },
    ],
  };

  beforeEach(async () => {
    queryParams$.next(convertToParamMap({ q: 'dune' }));
    await TestBed.configureTestingModule({
      imports: [Search],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { queryParamMap: queryParams$.asObservable() },
        },
        {
          provide: SearchService,
          useValue: {
            searchMulti: () => of(searchPage),
          },
        },
      ],
    }).compileComponents();
  });

  it('loads search results from query params and filters by Movies and TV Shows', () => {
    const fixture = TestBed.createComponent(Search);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('app-movie-card').length).toBe(2);

    const tabs = Array.from(element.querySelectorAll('.search-tabs button')) as HTMLButtonElement[];
    tabs.find((tab) => tab.textContent?.includes('Movies'))?.click();
    fixture.detectChanges();

    expect(element.querySelectorAll('app-movie-card').length).toBe(1);
    expect(element.textContent).toContain('Dune');
    expect(element.textContent).not.toContain('Dune: Prophecy');
  });

  it('shows empty prompt when no query is provided', () => {
    queryParams$.next(convertToParamMap({}));
    const fixture = TestBed.createComponent(Search);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('What are you in the mood for?');
  });
});
