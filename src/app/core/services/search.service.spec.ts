import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { CatalogPage } from '../models/tmdb.model';
import { SearchService } from './search.service';

describe('SearchService', () => {
  let service: SearchService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SearchService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('searches multi endpoint and filters out non-media results', () => {
    let response: CatalogPage | undefined;
    service.searchMulti('dune', 2).subscribe((data) => (response = data));

    const request = httpTestingController.expectOne(
      (candidate) => candidate.url === `${environment.baseUrl}/search/multi`,
    );
    expect(request.request.params.get('query')).toBe('dune');
    expect(request.request.params.get('page')).toBe('2');

    request.flush({
      page: 2,
      total_pages: 5,
      total_results: 40,
      results: [
        {
          id: 1,
          title: 'Dune',
          overview: 'Desert planet.',
          poster_path: '/dune.jpg',
          backdrop_path: null,
          vote_average: 8.1,
          release_date: '2021-10-22',
          media_type: 'movie',
        },
        {
          id: 2,
          name: 'Dune: Prophecy',
          overview: 'Sisterhood.',
          poster_path: '/prophecy.jpg',
          backdrop_path: null,
          vote_average: 7.4,
          first_air_date: '2024-11-17',
          media_type: 'tv',
        },
        {
          id: 3,
          name: 'Some Actor',
          poster_path: null,
          backdrop_path: null,
          vote_average: 0,
          media_type: 'person',
        },
      ],
    });

    expect(response?.results.map((item) => `${item.mediaType}:${item.id}`)).toEqual(['movie:1', 'tv:2']);
    expect(response?.totalPages).toBe(5);
    expect(response?.totalResults).toBe(40);
  });
});
