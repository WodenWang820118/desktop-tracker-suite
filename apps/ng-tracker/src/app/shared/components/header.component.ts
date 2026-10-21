import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { ThemeService } from '../services/theme.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header
      class="sticky top-0 z-10 bg-white/95 dark:bg-slate-900/90 backdrop-blur border-b border-gray-200 dark:border-slate-700"
    >
      <div class="max-w-5xl mx-auto px-4 py-3 flex items-center gap-4">
        <a
          [routerLink]="['/']"
          class="flex items-center gap-2 font-semibold text-gray-800 dark:text-slate-100"
        >
          <svg class="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Task Tracker</span>
        </a>

        <nav class="flex items-center gap-2 ml-2 text-sm">
          <a
            [routerLink]="['/']"
            routerLinkActive="bg-gray-100 text-gray-900 dark:bg-slate-800 dark:text-slate-100"
            [routerLinkActiveOptions]="{ exact: true }"
            class="px-3 py-2 rounded-md text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-800 transition"
            >Home</a
          >
          <a
            [routerLink]="['/about']"
            routerLinkActive="bg-gray-100 text-gray-900 dark:bg-slate-800 dark:text-slate-100"
            class="px-3 py-2 rounded-md text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-800 transition"
            >About</a
          >
        </nav>

        <div class="flex-1"></div>

        <button
          type="button"
          class="tracker-btn tracker-btn-secondary ml-2"
          (click)="toggleTheme()"
        >
          @if (theme.mode() === 'dark') {
            <svg class="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          } @else {
            <svg class="w-4 h-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          }
          <span>{{ themeLabel() }}</span>
        </button>
      </div>
    </header>
  `,
})
export class HeaderComponent {
  readonly theme = inject(ThemeService);
  constructor(private readonly router: Router) {}

  hasRoute(route: string) {
    return this.router.url === route;
  }

  themeLabel = computed(() =>
    this.theme.mode() === 'dark' ? 'Light' : 'Dark',
  );

  toggleTheme() {
    this.theme.toggle();
  }
}
