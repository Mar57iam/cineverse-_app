# 🎬 CineVerse

A movie and TV show discovery web application built with **Angular**, **TypeScript**, **Tailwind CSS**, and the **TMDB API**.

## Features

- **Home Showcase**: Hero spotlight and carousels for Trending, Popular Movies, Top Rated, Upcoming, and Popular TV Shows.
- **Explore Movies & TV Shows**: Search by title and filter by genre, release year, minimum rating, and sort order with pagination.
- **Global Search (`/search`)**: Unified movie & TV search from the navbar (`/` keyboard shortcut) with media-type filter tabs.
- **Details Pages**: Dedicated Movie & TV Show detail views with ratings, runtime/seasons, genres, overview, and watchlist toggle.
- **Persistent Watchlist**: Shared signal-based `WatchlistService` backed by `localStorage`, synced across all pages with `All`, `Movies`, and `TV Shows` tabs.
- **HTTP Loading Interceptor**: Functional `HttpInterceptorFn` + `LoadingService` displaying a global loading bar during active requests.

## Tech Stack

- **Framework**: Angular 22 (Standalone Components, Signals, Reactive Forms, Lazy-loaded Routes)
- **Styling**: Tailwind CSS v4 & Custom CSS
- **Icons**: Lucide Angular
- **API**: TMDB REST API
- **Testing**: Vitest & JSDOM

## Getting Started

```bash
npm install
npm start
```

Open `http://localhost:4200/` in your browser.

### Scripts

- `npm start` — Run the development server
- `npm test` — Run unit tests with Vitest
- `npm run build` — Build the project for production
