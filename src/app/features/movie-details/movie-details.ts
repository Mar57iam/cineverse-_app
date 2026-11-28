import { DecimalPipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideArrowLeft, LucideCheck, LucidePlus, LucideStar } from '@lucide/angular';
import { catchError, finalize, of, switchMap } from 'rxjs';
import { MovieDetail, TmdbItem } from '../../core/models/tmdb.model';
import { MovieCatalogService } from '../../core/services/movie-catalog.service';
import { TmdbService } from '../../core/services/tmdb.service';
import { WatchlistService } from '../../core/services/watchlist.service';

@Component({
  imports: [DecimalPipe, LucideArrowLeft, LucideCheck, LucidePlus, LucideStar, RouterLink],
  selector: 'app-movie-details',
  styleUrl: '../../shared/styles/details-page.css',
  templateUrl: './movie-details.html',
})
export class MovieDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly movieCatalogService = inject(MovieCatalogService);
  private readonly tmdbService = inject(TmdbService);
  private readonly watchlistService = inject(WatchlistService);
  private readonly destroyRef = inject(DestroyRef);

  readonly movie = signal<MovieDetail | null>(null);
  readonly isLoading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly formattedRuntime = computed(() => {
    const runtime = this.movie()?.runtime;
    if (!runtime) {
      return null;
    }

    const hours = Math.floor(runtime / 60);
    const minutes = runtime % 60;
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  });
  readonly movieItem = computed<TmdbItem | null>(() => {
    const movie = this.movie();
    if (!movie) {
      return null;
    }

    return {
      id: movie.id,
      title: movie.title,
      overview: movie.overview,
      posterPath: movie.poster_path,
      backdropPath: movie.backdrop_path,
      voteAverage: movie.vote_average,
      releaseDate: movie.release_date ?? '',
      mediaType: 'movie',
    };
  });
  readonly isSaved = computed(() => {
    const item = this.movieItem();
    return item ? this.watchlistService.has(item) : false;
  });

  constructor() {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const id = params.get('id');
          if (!id) {
            this.errorMessage.set('This movie could not be found.');
            this.isLoading.set(false);
            return of(null);
          }

          this.isLoading.set(true);
          this.errorMessage.set(null);
          return this.movieCatalogService.getDetails(id).pipe(
            catchError(() => {
              this.errorMessage.set('We couldn’t load this movie. Please try again.');
              return of(null);
            }),
            finalize(() => this.isLoading.set(false)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((movie) => this.movie.set(movie));
  }

  getImageUrl(path: string | null): string | null {
    return this.tmdbService.getImageUrl(path, 'original');
  }

  toggleWatchlist(): void {
    const item = this.movieItem();
    if (item) {
      this.watchlistService.toggle(item);
    }
  }
}
