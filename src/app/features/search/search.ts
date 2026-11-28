import { DecimalPipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideArrowLeft, LucideArrowRight, LucideSearch } from '@lucide/angular';
import { catchError, debounceTime, distinctUntilChanged, finalize, map, of, switchMap, tap } from 'rxjs';
import { CatalogPage, TmdbItem } from '../../core/models/tmdb.model';
import { SearchService } from '../../core/services/search.service';
import { WatchlistService } from '../../core/services/watchlist.service';
import { Footer } from '../../shared/components/footer/footer';
import { MovieCard } from '../../shared/components/movie-card/movie-card';

type SearchTab = 'all' | 'movie' | 'tv';

@Component({
  imports: [
    DecimalPipe,
    Footer,
    LucideArrowLeft,
    LucideArrowRight,
    LucideSearch,
    MovieCard,
    ReactiveFormsModule,
    RouterLink,
  ],
  selector: 'app-search',
  styleUrls: ['../../shared/styles/catalog-page.css', './search.css'],
  templateUrl: './search.html',
})
export class Search {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly searchService = inject(SearchService);
  private readonly watchlistService = inject(WatchlistService);
  private readonly destroyRef = inject(DestroyRef);

  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly query = signal('');
  readonly results = signal<TmdbItem[]>([]);
  readonly selectedTab = signal<SearchTab>('all');
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly totalResults = signal(0);
  readonly currentPage = signal(1);
  readonly totalPages = signal(1);
  readonly reloadCounter = signal(0);

  readonly visibleResults = computed(() => {
    const tab = this.selectedTab();
    const items = this.results();
    return tab === 'all' ? items : items.filter((item) => item.mediaType === tab);
  });
  readonly movieCount = computed(() => this.results().filter((item) => item.mediaType === 'movie').length);
  readonly tvShowCount = computed(() => this.results().filter((item) => item.mediaType === 'tv').length);
  readonly pageNumbers = computed(() => {
    const lastPage = this.totalPages();
    const firstPage = Math.max(1, Math.min(this.currentPage() - 2, lastPage - 4));
    return Array.from({ length: Math.min(5, lastPage) }, (_, index) => firstPage + index);
  });

  constructor() {
    this.route.queryParamMap
      .pipe(
        map((params) => ({
          query: (params.get('q') ?? '').trim(),
          page: Math.max(1, Number(params.get('page')) || 1),
        })),
        tap(({ query, page }) => {
          this.query.set(query);
          this.currentPage.set(page);
          if (this.searchControl.value.trim() !== query) {
            this.searchControl.setValue(query, { emitEvent: false });
          }
        }),
        switchMap(({ query, page }) => {
          if (!query) {
            this.results.set([]);
            this.totalResults.set(0);
            this.totalPages.set(1);
            this.errorMessage.set(null);
            this.isLoading.set(false);
            return of(null);
          }

          this.isLoading.set(true);
          this.errorMessage.set(null);
          return this.searchService.searchMulti(query, page).pipe(
            catchError(() => {
              this.errorMessage.set('We couldn’t complete your search right now. Please try again.');
              return of(null);
            }),
            finalize(() => this.isLoading.set(false)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response: CatalogPage | null) => {
        if (response) {
          this.results.set(response.results);
          this.totalResults.set(response.totalResults);
          this.totalPages.set(Math.min(response.totalPages, 500));
          this.selectedTab.set('all');
        }
      });

    this.searchControl.valueChanges
      .pipe(
        map((value) => value.trim()),
        debounceTime(350),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((value) => {
        if (value !== this.query()) {
          this.navigateWithQuery(value, 1);
        }
      });
  }

  submitSearch(): void {
    this.navigateWithQuery(this.searchControl.value.trim(), 1);
  }

  loadPage(page: number): void {
    this.navigateWithQuery(this.query(), page);
  }

  clearSearch(): void {
    this.searchControl.setValue('', { emitEvent: false });
    this.navigateWithQuery('', 1);
  }

  selectTab(tab: SearchTab): void {
    this.selectedTab.set(tab);
  }

  toggleWatchlist(item: TmdbItem): void {
    this.watchlistService.toggle(item);
  }

  isSaved(item: TmdbItem): boolean {
    return this.watchlistService.has(item);
  }

  retry(): void {
    const query = this.query();
    if (!query) {
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.searchService
      .searchMulti(query, this.currentPage())
      .pipe(
        catchError(() => {
          this.errorMessage.set('We couldn’t complete your search right now. Please try again.');
          return of(null);
        }),
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response) => {
        if (response) {
          this.results.set(response.results);
          this.totalResults.set(response.totalResults);
          this.totalPages.set(Math.min(response.totalPages, 500));
        }
      });
  }

  private navigateWithQuery(query: string, page: number): void {
    const queryParams: Record<string, string | number> = {};
    if (query) {
      queryParams['q'] = query;
      if (page > 1) {
        queryParams['page'] = page;
      }
    }
    this.router.navigate(['/search'], { queryParams });
  }
}
