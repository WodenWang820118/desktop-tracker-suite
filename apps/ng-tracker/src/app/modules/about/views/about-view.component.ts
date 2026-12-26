import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_VERSION } from '@shared';

@Component({
  selector: 'app-about-view',
  imports: [RouterLink],
  template: `
    <div
      class="flex flex-col items-center justify-center min-h-[600px] px-6 py-12"
    >
      <div
        class="max-w-2xl w-full text-center space-y-6 bg-white dark:bg-slate-900 p-8 rounded-lg shadow-lg"
      >
        <div class="mb-6">
          <div
            class="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full mx-auto flex items-center justify-center mb-4"
          >
            <svg class="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h4 class="text-lg text-gray-600 dark:text-slate-300 font-medium">
            Version {{ version }}
          </h4>
        </div>

        <div
          class="py-6 border-t border-b border-gray-200 dark:border-slate-700"
        >
          <p class="text-gray-700 dark:text-slate-300 leading-relaxed">
            A powerful and intuitive task management application built with
            Angular and NestJS, styled with Tailwind CSS. Keep track of your
            tasks, set reminders, and stay organized.
          </p>
        </div>

        <div class="pt-4">
          <a
            data-test-id="home-page-link"
            [routerLink]="['/']"
            class="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Back to Home
          </a>
        </div>

        <div class="pt-6 text-sm text-gray-500 dark:text-slate-400">
          <p>&copy; 2026 Task Tracker. All rights reserved.</p>
        </div>
      </div>
    </div>
  `,
})
export class AboutViewComponent {
  readonly version = APP_VERSION;
}
