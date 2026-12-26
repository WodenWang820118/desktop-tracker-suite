<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import { useConfirmState } from '../../composables/useConfirm';

const { activeConfirm, accept, reject } = useConfirmState();

const visible = computed(() => activeConfirm.value !== null);
const options = computed(() => activeConfirm.value?.options);

const title = computed(() => options.value?.title || 'Confirmation');
const message = computed(() => options.value?.message || '');
const acceptLabel = computed(() => options.value?.acceptLabel || 'Confirm');
const rejectLabel = computed(() => options.value?.rejectLabel || 'Cancel');
const isDanger = computed(
  () =>
    options.value?.severity === 'danger' ||
    title.value.toLowerCase().includes('delete'),
);

const handleKeyDown = (e: KeyboardEvent) => {
  if (visible.value && e.key === 'Escape') {
    e.preventDefault();
    reject();
  }
};

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown);
});
</script>

<template>
  <div
    v-if="visible"
    class="tracker-modal-backdrop animate-fadeIn"
    role="dialog"
    aria-modal="true"
    @click="reject"
  >
    <div class="tracker-modal-panel space-y-4" @click.stop>
      <div
        class="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-slate-800"
      >
        <h3 class="text-lg font-semibold text-gray-900 dark:text-slate-100">
          {{ title }}
        </h3>
        <button
          type="button"
          class="text-gray-400 hover:text-gray-500 dark:hover:text-slate-300 transition-colors"
          aria-label="Close"
          @click="reject"
        >
          <svg
            class="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      <div class="py-2">
        <p class="text-sm text-gray-700 dark:text-slate-300 leading-relaxed">
          {{ message }}
        </p>
      </div>

      <div
        class="flex items-center justify-end gap-3 pt-3 border-t border-gray-100 dark:border-slate-800"
      >
        <button
          type="button"
          data-test-id="confirm-dialog-cancel-btn"
          class="tracker-btn tracker-btn-secondary"
          @click="reject"
        >
          {{ rejectLabel }}
        </button>
        <button
          type="button"
          data-test-id="confirm-dialog-accept-btn"
          :class="[
            'tracker-btn',
            isDanger ? 'tracker-btn-danger' : 'tracker-btn-primary',
          ]"
          @click="accept"
        >
          {{ acceptLabel }}
        </button>
      </div>
    </div>
  </div>
</template>

