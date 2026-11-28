import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { TmdbItem } from '../models/tmdb.model';

@Injectable({
  providedIn: 'root',
})
export class WatchlistService {
  private readonly storageKey = 'cineverse.watchlist.v1';
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly itemsState = signal<TmdbItem[]>([]);

  readonly items = this.itemsState.asReadonly();
  readonly errorMessage = signal<string | null>(null);

  constructor() {
    this.loadFromStorage();
  }

  has(item: TmdbItem): boolean {
    return this.itemsState().some(
      (savedItem) => savedItem.mediaType === item.mediaType && savedItem.id === item.id,
    );
  }

  toggle(item: TmdbItem): boolean {
    const nextItems = this.has(item)
      ? this.itemsState().filter(
          (savedItem) => savedItem.mediaType !== item.mediaType || savedItem.id !== item.id,
        )
      : [...this.itemsState(), item];
    return this.save(nextItems);
  }

  remove(item: TmdbItem): boolean {
    const nextItems = this.itemsState().filter(
      (savedItem) => savedItem.mediaType !== item.mediaType || savedItem.id !== item.id,
    );
    return this.save(nextItems);
  }

  private loadFromStorage(): void {
    if (!this.isBrowser) {
      return;
    }

    let storedValue: string | null;
    try {
      storedValue = globalThis.localStorage.getItem(this.storageKey);
    } catch {
      this.errorMessage.set('Your watchlist could not be read from this browser.');
      return;
    }

    if (storedValue === null) {
      return;
    }

    let parsedValue: unknown;
    try {
      parsedValue = JSON.parse(storedValue);
    } catch {
      this.errorMessage.set('Your saved watchlist data is invalid and could not be loaded.');
      return;
    }

    if (!Array.isArray(parsedValue) || !parsedValue.every((item) => this.isTmdbItem(item))) {
      this.errorMessage.set('Your saved watchlist data is invalid and could not be loaded.');
      return;
    }

    this.itemsState.set(this.removeDuplicates(parsedValue));
  }

  private save(items: TmdbItem[]): boolean {
    if (this.isBrowser) {
      try {
        globalThis.localStorage.setItem(this.storageKey, JSON.stringify(items));
      } catch {
        this.errorMessage.set('Your watchlist could not be saved in this browser.');
        return false;
      }
    }

    this.itemsState.set(items);
    this.errorMessage.set(null);
    return true;
  }

  private removeDuplicates(items: TmdbItem[]): TmdbItem[] {
    const seen = new Set<string>();
    return items.filter((item) => {
      const key = `${item.mediaType}:${item.id}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  private isTmdbItem(value: unknown): value is TmdbItem {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const item = value as Record<string, unknown>;
    return (
      typeof item['id'] === 'number' &&
      typeof item['title'] === 'string' &&
      typeof item['overview'] === 'string' &&
      (typeof item['posterPath'] === 'string' || item['posterPath'] === null) &&
      (typeof item['backdropPath'] === 'string' || item['backdropPath'] === null) &&
      typeof item['voteAverage'] === 'number' &&
      typeof item['releaseDate'] === 'string' &&
      (item['mediaType'] === 'movie' || item['mediaType'] === 'tv')
    );
  }
}
