import { taskService } from '../../services/task.service';
import { useConfirm } from '../../hooks/useConfirm';
import type { Task } from '@shared';

interface TaskItemProps {
  task: Task;
  onTaskChanged: () => void;
}

export const TaskItem = ({ task, onTaskChanged }: TaskItemProps) => {
  const { confirm } = useConfirm();

  const deleteTask = async () => {
    confirm({
      message: `Delete task "${task.text}"? This action cannot be undone.`,
      header: 'Confirm deletion',
      severity: 'danger',
      accept: async () => {
        try {
          await taskService.deleteTask(task);
          onTaskChanged();
        } catch (error) {
          console.error('Failed to delete task:', error);
        }
      },
    });
  };

  const toggleReminder = async () => {
    const updatedTask = { ...task, reminder: !task.reminder };
    try {
      await taskService.updateTaskReminder(updatedTask);
      onTaskChanged();
    } catch (error) {
      console.error('Failed to update reminder:', error);
    }
  };

  const formatDate = (date: string) => {
    if (!date) return '';
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const cardClass = `tracker-card ${
    task.reminder ? 'border-l-4 border-l-amber-500' : 'border-l-4 border-l-transparent'
  } hover:shadow-lg transition-all duration-200 cursor-pointer`;

  return (
    <div
      className={cardClass}
      onDoubleClick={toggleReminder}
      title="Tip: Double-click to toggle reminder"
    >
      <div className="flex justify-between items-start gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-100 mb-2 wrap-break-word">
            {task.text}
          </h3>
          <p className="text-sm text-gray-600 dark:text-slate-300 flex items-center gap-2">
            <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {formatDate(task.day)}
          </p>
          {task.reminder && (
            <div className="mt-2 flex items-center gap-2">
              <svg className="w-4 h-4 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
              </svg>
              <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                Reminder Set
              </span>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={deleteTask}
          title="Delete task"
          aria-label="Delete task"
          className="shrink-0 p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded-full hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};
