<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { v4 as uuidv4 } from 'uuid';
import { taskService } from '../../services/task.service';
import type { CreateTaskDto } from '@shared';

const router = useRouter();

const taskText = ref('');
const taskDate = ref(new Date().toISOString().substring(0, 10));
const taskReminder = ref(false);

const cancelAddTask = () => {
  router.push('/');
};

const onSubmit = async () => {
  if (!taskText.value || !taskDate.value) {
    alert('Please fill all fields');
    return;
  }

  const newTask: CreateTaskDto = {
    id: uuidv4(),
    text: taskText.value,
    day: new Date(taskDate.value).toISOString(),
    reminder: taskReminder.value,
  };

  try {
    await taskService.addTask(newTask);
    router.push('/');
  } catch (error: any) {
    console.error('Failed to add task:', error);
    alert('Failed to add task. Please try again.');
  }
};
</script>

<template>
  <div class="px-6 py-8">
    <h2 class="text-2xl font-bold text-gray-800 dark:text-slate-100 mb-6">
      Add New Task
    </h2>
    <form
      @submit.prevent="onSubmit"
      data-test-id="add-task-form"
      class="space-y-6 bg-white dark:bg-slate-900 p-6 rounded-lg shadow-md"
    >
      <div class="form-field">
        <label
          for="text"
          data-testid="label-task"
          class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2"
        >
          Task Description
        </label>
        <input
          id="text"
          v-model="taskText"
          type="text"
          placeholder="Enter task description"
          data-test-id="input-task"
          class="tracker-input w-full"
        />
      </div>

      <div class="form-field">
        <label
          for="date"
          data-test-id="label-date"
          class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2"
        >
          Due Date
        </label>
        <input
          id="date"
          v-model="taskDate"
          type="date"
          data-test-id="input-date"
          class="tracker-input w-full"
        />
      </div>

      <div
        class="form-field flex items-center gap-3 p-4 bg-gray-50 dark:bg-slate-800 rounded-lg"
      >
        <input
          id="reminder"
          type="checkbox"
          v-model="taskReminder"
          data-test-id="input-reminder"
          class="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
        />
        <label
          for="reminder"
          data-test-id="label-reminder"
          class="text-sm font-medium text-gray-700 dark:text-slate-300 cursor-pointer"
        >
          Set Reminder
        </label>
      </div>

      <div class="flex gap-4 pt-4">
        <button
          type="button"
          class="tracker-btn tracker-btn-secondary flex-1"
          data-test-id="input-cancel-task"
          id="cancelButton"
          @click="cancelAddTask"
        >
          Cancel
        </button>
        <button
          type="submit"
          class="tracker-btn tracker-btn-success flex-1"
          data-test-id="input-save-task"
          id="submitButton"
        >
          <svg
            class="w-4 h-4 mr-1 inline-block"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M5 13l4 4L19 7"
            />
          </svg>
          Save Task
        </button>
      </div>
    </form>
  </div>
</template>
