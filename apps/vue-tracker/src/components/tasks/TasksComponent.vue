<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { taskService } from '../../services/task.service';
import TaskItem from './TaskItem.vue';
import type { Task } from '@shared';

const tasks = ref<Task[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

// Pagination state
const first = ref(0);
const rows = ref(10);
const totalRecords = ref(0);
const currentPage = computed(() => Math.floor(first.value / rows.value) + 1);
const totalPages = computed(() =>
  Math.max(1, Math.ceil(totalRecords.value / rows.value)),
);

const startRecord = computed(() =>
  totalRecords.value === 0 ? 0 : first.value + 1,
);
const endRecord = computed(() =>
  Math.min(first.value + rows.value, totalRecords.value),
);

const pages = computed(() => {
  const total = totalPages.value;
  const current = currentPage.value;
  const maxVisible = 5;
  const result: number[] = [];
  let start = Math.max(1, current - Math.floor(maxVisible / 2));
  const end = Math.min(total, start + maxVisible - 1);
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }
  for (let i = start; i <= end; i++) {
    result.push(i);
  }
  return result;
});

// Search state
const searchQuery = ref('');
let searchTimeout: ReturnType<typeof setTimeout>;

const loadTasks = async () => {
  loading.value = true;
  error.value = null;

  try {
    const params = {
      page: currentPage.value,
      limit: rows.value,
      search: searchQuery.value.trim() || undefined,
    };

    const response = await taskService.getTasks(params);
    tasks.value = response.data;
    totalRecords.value = response.total;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'An error occurred';
  } finally {
    loading.value = false;
  }
};

const onSearchChange = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    first.value = 0;
    loadTasks();
  }, 300);
};

const goToPage = (page: number) => {
  if (page < 1 || page > totalPages.value || page === currentPage.value) return;
  first.value = (page - 1) * rows.value;
  loadTasks();
};

const refreshTasks = () => {
  loadTasks();
};

onMounted(() => {
  loadTasks();
});

watch(searchQuery, onSearchChange);
</script>

<template>
  <div class="px-1 md:px-2 lg:px-3">
    <div
      class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between py-4"
    >
      <h2 class="text-xl font-semibold text-gray-800 dark:text-slate-100">
        Your Tasks
      </h2>
      <div class="flex items-center gap-2 w-full md:w-auto">
        <div class="relative flex-1 md:flex-none">
          <div
            class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400"
          >
            <svg
              class="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <input
            v-model="searchQuery"
            placeholder="Search tasks..."
            class="tracker-input pl-9 w-full md:w-64"
          />
        </div>
        <RouterLink to="/add-task" class="tracker-btn tracker-btn-success">
          <svg
            class="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 4v16m8-8H4"
            />
          </svg>
          <span>Add Task</span>
        </RouterLink>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center items-center py-12">
      <div
        class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400"
      ></div>
    </div>

    <div
      v-if="error"
      class="bg-red-50 dark:bg-red-950 border border-red-300 dark:border-red-700 text-red-800 dark:text-red-300 px-4 py-3 rounded-lg mb-4"
      role="alert"
    >
      <strong class="font-bold">Error:</strong>
      <span class="block sm:inline ml-2">{{ error }}</span>
    </div>

    <div
      v-if="!loading && !error && tasks.length === 0"
      class="text-center py-12"
    >
      <p class="text-gray-500 dark:text-slate-400 text-lg">
        {{
          searchQuery
            ? 'No tasks found. Try a different search.'
            : 'No tasks found. Add one to get started!'
        }}
      </p>
    </div>

    <div class="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
      <TaskItem
        v-for="task in tasks"
        :key="task.id"
        :task="task"
        @task-changed="refreshTasks"
      />
    </div>

    <div
      v-if="!loading && totalRecords > 0"
      class="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 py-3 border-t border-gray-200 dark:border-slate-800"
    >
      <div class="text-sm text-gray-600 dark:text-slate-400">
        Showing {{ startRecord }} to {{ endRecord }} of {{ totalRecords }} tasks
      </div>
      <div class="tracker-pagination">
        <button
          type="button"
          class="tracker-pagination-btn"
          :disabled="currentPage <= 1"
          @click="goToPage(currentPage - 1)"
          aria-label="Previous page"
        >
          &laquo;
        </button>
        <button
          v-for="p in pages"
          :key="p"
          type="button"
          :class="[
            'tracker-pagination-btn',
            p === currentPage ? 'active' : '',
          ]"
          @click="goToPage(p)"
        >
          {{ p }}
        </button>
        <button
          type="button"
          class="tracker-pagination-btn"
          :disabled="currentPage >= totalPages"
          @click="goToPage(currentPage + 1)"
          aria-label="Next page"
        >
          &raquo;
        </button>
      </div>
    </div>
  </div>
</template>
