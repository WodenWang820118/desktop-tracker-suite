import { Component, computed, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmService } from '../services/confirm.service';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (visible()) {
      <div
        class="tracker-modal-backdrop animate-fadeIn"
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="'confirm-dialog-title'"
        (click)="onBackdropClick($event)"
      >
        <div
          class="tracker-modal-panel space-y-4"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-slate-800">
            <h3
              id="confirm-dialog-title"
              class="text-lg font-semibold text-gray-900 dark:text-slate-100"
            >
              {{ opts().title }}
            </h3>
            <button
              type="button"
              class="text-gray-400 hover:text-gray-500 dark:hover:text-slate-300 transition-colors"
              aria-label="Close"
              (click)="confirm.reject()"
            >
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div class="py-2">
            <p class="text-sm text-gray-700 dark:text-slate-300 leading-relaxed">
              {{ opts().message }}
            </p>
          </div>

          <div class="flex items-center justify-end gap-3 pt-3 border-t border-gray-100 dark:border-slate-800">
            <button
              type="button"
              data-test-id="confirm-dialog-cancel-btn"
              class="tracker-btn tracker-btn-secondary"
              (click)="confirm.reject()"
            >
              {{ opts().rejectLabel }}
            </button>
            <button
              type="button"
              data-test-id="confirm-dialog-accept-btn"
              [class]="
                'tracker-btn ' +
                (acceptSeverity() === 'danger'
                  ? 'tracker-btn-danger'
                  : 'tracker-btn-primary')
              "
              (click)="confirm.accept()"
            >
              {{ opts().acceptLabel }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmDialogComponent {
  readonly confirm = inject(ConfirmService);
  visible = computed(() => this.confirm.visible());
  opts = computed(() => this.confirm.options());

  @HostListener('window:keydown.escape')
  onEscape(): void {
    if (this.visible()) {
      this.confirm.reject();
    }
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.confirm.reject();
    }
  }

  acceptSeverity(): 'primary' | 'danger' {
    const s = this.opts().severity;
    return s === 'danger' ? 'danger' : 'primary';
  }
}
