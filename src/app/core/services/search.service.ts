import { HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, of } from 'rxjs';
import { CatalogPage, TmdbResponse, TmdbResult } from '../models/tmdb.model';
import { TmdbService } from './tmdb.service';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  private readonly tmdbService = inject(TmdbService);

  searchMulti(query: string, page = 1): Observable<CatalogPage> {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      return of({ results: [], page: 1, totalPages: 1, totalResults: 0 });
    }

    const params = new HttpParams().set('query', trimmedQuery).set('page', String(page));
    return this.tmdbService.get<TmdbResponse<TmdbResult>>('/search/multi', params).pipe(
      map((response) => {
        const results = response.results
          .filter(
            (result): result is TmdbResult & { media_type: 'movie' | 'tv' } =>
              result.media_type === 'movie' || result.media_type === 'tv',
          )
          .map((result) => this.tmdbService.toMediaItem(result, result.media_type));

        return {
          results,
          page: response.page ?? page,
          totalPages: response.total_pages ?? 1,
          totalResults: response.total_results ?? results.length,
        };
      }),
    );
  }
}
