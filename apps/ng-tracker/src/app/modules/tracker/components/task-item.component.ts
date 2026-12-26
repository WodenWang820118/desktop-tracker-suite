import { Component, computed, input, output, inject } from '@angular/core';
import { Task } from '@shared';
import { DatePipe, NgClass } from '@angular/common';
import { TaskService } from '../../../shared/services/task.service';
import { take } from 'rxjs';
import { ConfirmService } from '../../../shared/services/confirm.service';

@Component({
  selector: 'app-task-item',
  imports: [NgClass, DatePipe],
  template: `
    <div
      data-test-id="task-card"
      [ngClass]="{
        'border-l-4 border-l-amber-500': task().reminder,
        'border-l-4 border-l-transparent': !task().reminder,
        'hover:shadow-lg': true,
        'transition-all': true,
        'duration-200': true,
        'cursor-pointer': true,
      }"
      title="Tip: Double-click to toggle reminder"
      (dblclick)="toggleReminder(taskSignal())"
      class="tracker-card h-full"
    >
      <div class="flex justify-between items-start gap-4">
        <div class="flex-1 min-w-0">
          <h3
            class="text-lg font-semibold text-gray-800 dark:text-slate-100 mb-2 break-words"
          >
            {{ task().text }}
          </h3>
          <p
            class="text-sm text-gray-600 dark:text-slate-300 flex items-center gap-2"
          >
            <svg class="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {{ task().day | date: 'medium' }}
          </p>
          @if (task().reminder) {
            <div class="mt-2 flex items-center gap-2">
              <svg class="w-4 h-4 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
              </svg>
              <span
                class="text-xs text-amber-600 dark:text-amber-400 font-medium"
                >Reminder Set</span
              >
            </div>
          }
        </div>
        <button
          type="button"
          data-test-id="delete-task"
          (click)="requestDelete(taskSignal())"
          title="Delete task"
          aria-label="Delete task"
          class="flex-shrink-0 p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded-full hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  `,
})
export class TaskItemComponent {
  task = input.required<Task>();
  taskChanged = output<void>();
  taskSignal = computed(() => this.task());
  private readonly confirm = inject(ConfirmService);

  constructor(private readonly taskService: TaskService) {}

  requestDelete(task: Task): void {
    this.confirm
      .confirm({
        title: 'Confirm deletion',
        message: `Delete task "${task.text}"? This action cannot be undone.`,
        acceptLabel: 'Delete',
        rejectLabel: 'Cancel',
        severity: 'danger',
      })
      .then((ok) => {
        if (!ok) return;
        this.taskService
          .deleteTask(task)
          .pipe(take(1))
          .subscribe(() => {
            this.taskChanged.emit();
          });
      });
  }

  toggleReminder(task: Task): void {
    task.reminder = !task.reminder;
    const updatedTask = { ...task, reminder: task.reminder };
    this.taskService.updateTaskReminder(updatedTask).pipe(take(1)).subscribe();
  }
}
