import { DecimalPipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideArrowLeft, LucideCheck, LucidePlus, LucideStar } from '@lucide/angular';
import { catchError, finalize, of, switchMap } from 'rxjs';
import { TmdbItem, TvShowDetails } from '../../core/models/tmdb.model';
import { TmdbService } from '../../core/services/tmdb.service';
import { TvCatalogService } from '../../core/services/tv-catalog.service';
import { WatchlistService } from '../../core/services/watchlist.service';

@Component({
  imports: [DecimalPipe, LucideArrowLeft, LucideCheck, LucidePlus, LucideStar, RouterLink],
  selector: 'app-tv-details',
  styleUrl: '../../shared/styles/details-page.css',
  templateUrl: './tv-details.html',
})
export class TvDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly tvCatalogService = inject(TvCatalogService);
  private readonly tmdbService = inject(TmdbService);
  private readonly watchlistService = inject(WatchlistService);
  private readonly destroyRef = inject(DestroyRef);

  readonly tvShow = signal<TvShowDetails | null>(null);
  readonly isLoading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly tvShowItem = computed<TmdbItem | null>(() => {
    const show = this.tvShow();
    if (!show) {
      return null;
    }

    return {
      id: show.id,
      title: show.name,
      overview: show.overview,
      posterPath: show.poster_path,
      backdropPath: show.backdrop_path,
      voteAverage: show.vote_average,
      releaseDate: show.first_air_date ?? '',
      mediaType: 'tv',
    };
  });
  readonly isSaved = computed(() => {
    const item = this.tvShowItem();
    return item ? this.watchlistService.has(item) : false;
  });

  constructor() {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const id = params.get('id');
          if (!id) {
            this.errorMessage.set('This TV show could not be found.');
            this.isLoading.set(false);
            return of(null);
          }

          this.isLoading.set(true);
          this.errorMessage.set(null);
          return this.tvCatalogService.getDetails(id).pipe(
            catchError(() => {
              this.errorMessage.set('We couldn’t load this TV show. Please try again.');
              return of(null);
            }),
            finalize(() => this.isLoading.set(false)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((show) => this.tvShow.set(show));
  }

  toggleWatchlist(): void {
    const item = this.tvShowItem();
    if (item) {
      this.watchlistService.toggle(item);
    }
  }
}
