import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TmdbItem } from '../../core/models/tmdb.model';
import { WatchlistService } from '../../core/services/watchlist.service';
import { Footer } from '../../shared/components/footer/footer';
import { MovieCard } from '../../shared/components/movie-card/movie-card';

type WatchlistTab = 'all' | 'movie' | 'tv';

@Component({
  imports: [Footer, MovieCard, RouterLink],
  selector: 'app-watchlist',
  styleUrl: './watchlist.css',
  templateUrl: './watchlist.html',
})
export class Watchlist {
  readonly watchlistService = inject(WatchlistService);
  readonly selectedTab = signal<WatchlistTab>('all');
  readonly visibleItems = computed(() => {
    const selectedTab = this.selectedTab();
    const items = this.watchlistService.items();
    return selectedTab === 'all' ? items : items.filter((item) => item.mediaType === selectedTab);
  });
  readonly movieCount = computed(
    () => this.watchlistService.items().filter((item) => item.mediaType === 'movie').length,
  );
  readonly tvShowCount = computed(
    () => this.watchlistService.items().filter((item) => item.mediaType === 'tv').length,
  );

  selectTab(tab: WatchlistTab): void {
    this.selectedTab.set(tab);
  }

  remove(item: TmdbItem): void {
    this.watchlistService.remove(item);
  }
}
