import { Component, DestroyRef, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideBookmark,
  LucideClapperboard,
  LucideHouse,
  LucideMenu,
  LucideSearch,
  LucideTv,
  LucideX,
} from '@lucide/angular';
import { filter } from 'rxjs';
import { WatchlistService } from '../../../core/services/watchlist.service';

@Component({
  host: {
    '(window:keydown)': 'handleShortcut($event)',
  },
  imports: [
    LucideBookmark,
    LucideClapperboard,
    LucideHouse,
    LucideMenu,
    LucideSearch,
    LucideTv,
    LucideX,
    RouterLink,
    RouterLinkActive,
  ],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly watchlistService = inject(WatchlistService);

  readonly desktopSearchInput = viewChild<ElementRef<HTMLInputElement>>('desktopSearch');
  readonly menuOpen = signal(false);
  readonly searchOpen = signal(false);
  readonly searchQuery = signal('');
  readonly watchlistCount = computed(() => this.watchlistService.items().length);

  constructor() {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        if (this.router.url.startsWith('/search')) {
          this.searchQuery.set(params.get('q') ?? '');
        }
      });

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) => {
        if (!event.urlAfterRedirects.startsWith('/search')) {
          this.searchQuery.set('');
        }
      });
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
    if (this.menuOpen()) {
      this.searchOpen.set(false);
    }
  }

  toggleSearch(): void {
    this.searchOpen.update((open) => !open);
    if (this.searchOpen()) {
      this.menuOpen.set(false);
    }
  }

  closePanels(): void {
    this.menuOpen.set(false);
    this.searchOpen.set(false);
  }

  onSearchInput(value: string): void {
    this.searchQuery.set(value);
  }

  clearSearch(): void {
    this.searchQuery.set('');
    if (this.router.url.startsWith('/search')) {
      this.router.navigate(['/search']);
    }
    this.desktopSearchInput()?.nativeElement.focus();
  }

  navigateToSearch(query = this.searchQuery()): void {
    const searchTerm = query.trim();
    this.searchQuery.set(searchTerm);
    this.closePanels();
    this.router.navigate(['/search'], {
      queryParams: searchTerm ? { q: searchTerm } : {},
    });
  }

  handleShortcut(event: KeyboardEvent): void {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    const target = event.target as HTMLElement | null;
    const tagName = target?.tagName;
    if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT' || target?.isContentEditable) {
      return;
    }

    const input = this.desktopSearchInput()?.nativeElement;
    if (input && input.offsetParent !== null) {
      event.preventDefault();
      input.focus();
    }
  }
}
