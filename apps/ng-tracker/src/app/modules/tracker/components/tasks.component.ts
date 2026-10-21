import { Component, computed, signal } from '@angular/core';
import { TaskService } from '../../../shared/services/task.service';
import { Task } from '@shared';
import { formatDatabaseError } from '@shared';
import { TaskItemComponent } from './task-item.component';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { debounceTime, Subject } from 'rxjs';

@Component({
  selector: 'app-tasks',
  imports: [TaskItemComponent, FormsModule, RouterLink],
  template: `
    <div class="px-1 md:px-2 lg:px-3">
      <div
        class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between py-4"
      >
        <h2 class="text-xl font-semibold text-gray-800 dark:text-slate-100">
          Your Tasks
        </h2>
        <div class="flex items-center gap-2 w-full md:w-auto">
          <div class="relative flex-1 md:flex-none">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              [(ngModel)]="searchQuery"
              (ngModelChange)="onSearchChange($event)"
              placeholder="Search tasks..."
              class="tracker-input pl-9 w-full md:w-64"
            />
          </div>
          <a [routerLink]="['/add-task']" class="tracker-btn tracker-btn-success">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            <span>Add Task</span>
          </a>
        </div>
      </div>

      @if (loading()) {
        <div class="flex justify-center items-center py-12">
          <div
            class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400"
          ></div>
        </div>
      }
      @if (error()) {
        <div
          class="bg-red-50 dark:bg-red-950 border border-red-300 dark:border-red-700 text-red-800 dark:text-red-300 px-4 py-3 rounded-lg mb-4"
          role="alert"
        >
          <strong class="font-bold">Error:</strong>
          <span class="block sm:inline ml-2">{{ error() }}</span>
        </div>
      }
      @if (!loading() && !error() && tasks().length === 0) {
        <div class="text-center py-12">
          <p class="text-gray-500 dark:text-slate-400 text-lg">
            No tasks found.
            {{
              searchQuery
                ? 'Try a different search.'
                : 'Add one to get started!'
            }}
          </p>
        </div>
      }
      <div class="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
        @for (task of tasks(); track task.id) {
          <app-task-item
            [task]="task"
            (taskChanged)="refreshTasks()"
          ></app-task-item>
        }
      </div>

      @if (!loading() && totalRecords() > 0) {
        <div class="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 py-3 border-t border-gray-200 dark:border-slate-800">
          <div class="text-sm text-gray-600 dark:text-slate-400">
            Showing {{ startRecord() }} to {{ endRecord() }} of {{ totalRecords() }} tasks
          </div>
          <div class="tracker-pagination">
            <button
              type="button"
              class="tracker-pagination-btn"
              [disabled]="currentPage() <= 1"
              (click)="goToPage(currentPage() - 1)"
              aria-label="Previous page"
            >
              &laquo;
            </button>
            @for (p of pages(); track p) {
              <button
                type="button"
                [class]="'tracker-pagination-btn ' + (p === currentPage() ? 'active' : '')"
                (click)="goToPage(p)"
              >
                {{ p }}
              </button>
            }
            <button
              type="button"
              class="tracker-pagination-btn"
              [disabled]="currentPage() >= totalPages()"
              (click)="goToPage(currentPage() + 1)"
              aria-label="Next page"
            >
              &raquo;
            </button>
          </div>
        </div>
      }
    </div>
  `,
})
export class TasksComponent {
  // State signals
  tasks = signal<Task[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  // Pagination state
  first = signal(0);
  rows = signal(10);
  totalRecords = signal(0);
  currentPage = signal(1);

  totalPages = computed(() =>
    Math.max(1, Math.ceil(this.totalRecords() / this.rows())),
  );
  startRecord = computed(() =>
    this.totalRecords() === 0 ? 0 : this.first() + 1,
  );
  endRecord = computed(() =>
    Math.min(this.first() + this.rows(), this.totalRecords()),
  );
  pages = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const maxVisible = 5;
    const result: number[] = [];
    let start = Math.max(1, current - Math.floor(maxVisible / 2));
    let end = Math.min(total, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    for (let i = start; i <= end; i++) {
      result.push(i);
    }
    return result;
  });

  // Search state
  searchQuery = '';
  private readonly searchSubject = new Subject<string>();

  constructor(private readonly taskService: TaskService) {
    this.searchSubject.pipe(debounceTime(300)).subscribe(() => {
      this.currentPage.set(1);
      this.first.set(0);
      this.loadTasks();
    });

    this.loadTasks();
  }

  onSearchChange(query: string): void {
    this.searchSubject.next(query);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.currentPage()) {
      return;
    }
    this.currentPage.set(page);
    this.first.set((page - 1) * this.rows());
    this.loadTasks();
  }

  private loadTasks(): void {
    this.loading.set(true);
    this.error.set(null);

    const params = {
      page: this.currentPage(),
      limit: this.rows(),
      search: this.searchQuery.trim() || undefined,
    };

    this.taskService.getTasks(params).subscribe({
      next: (response) => {
        this.tasks.set(response.data);
        this.totalRecords.set(response.total);
        this.loading.set(false);
      },
      error: (err) => {
        const errorMessage = formatDatabaseError(err);
        this.error.set(errorMessage);
        this.loading.set(false);
      },
    });
  }

  refreshTasks(): void {
    this.loadTasks();
  }
}
