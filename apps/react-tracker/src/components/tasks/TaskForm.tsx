import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { taskService } from '../../services/task.service';
import type { Task } from '@shared';

export const TaskForm = () => {
  const navigate = useNavigate();

  const [taskText, setTaskText] = useState('');
  const [taskDate, setTaskDate] = useState(() =>
    new Date().toISOString().substring(0, 10),
  );
  const [taskReminder, setTaskReminder] = useState(false);

  const cancelAddTask = () => {
    navigate('/');
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!taskText || !taskDate) {
      alert('Please fill all fields');
      return;
    }

    const newTask: Task = {
      id: uuidv4(),
      text: taskText,
      day: new Date(taskDate).toISOString(),
      reminder: taskReminder,
    };

    try {
      await taskService.addTask(newTask);
      navigate('/');
    } catch (error) {
      console.error('Failed to add task:', error);
      alert('Failed to add task. Please try again.');
    }
  };

  return (
    <div className="px-6 py-8">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-slate-100 mb-6">
        Add New Task
      </h2>
      <form
        onSubmit={onSubmit}
        data-test-id="add-task-form"
        className="space-y-6 bg-white dark:bg-slate-900 p-6 rounded-lg shadow-md"
      >
        <div className="form-field">
          <label
            htmlFor="text"
            data-testid="label-task"
            className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2"
          >
            Task Description
          </label>
          <input
            id="text"
            value={taskText}
            onChange={(e) => setTaskText(e.target.value)}
            type="text"
            placeholder="Enter task description"
            data-test-id="input-task"
            className="tracker-input w-full"
          />
        </div>

        <div className="form-field">
          <label
            htmlFor="date"
            data-test-id="label-date"
            className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2"
          >
            Due Date
          </label>
          <input
            id="date"
            type="date"
            value={taskDate}
            onChange={(e) => setTaskDate(e.target.value)}
            data-test-id="input-date"
            className="tracker-input w-full"
          />
        </div>

        <div className="form-field flex items-center gap-3 p-4 bg-gray-50 dark:bg-slate-800 rounded-lg">
          <input
            type="checkbox"
            id="reminder"
            checked={taskReminder}
            onChange={(e) => setTaskReminder(e.target.checked)}
            data-test-id="input-reminder"
            className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
          />
          <label
            htmlFor="reminder"
            data-test-id="label-reminder"
            className="text-sm font-medium text-gray-700 dark:text-slate-300 cursor-pointer"
          >
            Set Reminder
          </label>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="button"
            className="tracker-btn tracker-btn-secondary flex-1"
            data-test-id="input-cancel-task"
            id="cancelButton"
            onClick={cancelAddTask}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="tracker-btn tracker-btn-success flex-1"
            data-test-id="input-save-task"
            id="submitButton"
          >
            <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
            Save Task
          </button>
        </div>
      </form>
    </div>
  );
};
