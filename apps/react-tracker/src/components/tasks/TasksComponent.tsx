import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { taskService } from '../../services/task.service';
import { TaskItem } from './TaskItem';
import type { Task } from '@shared';

export const TasksComponent = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pagination state
  const [first, setFirst] = useState(0);
  const [rows] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  const currentPage = Math.floor(first / rows) + 1;
  const totalPages = Math.max(1, Math.ceil(totalRecords / rows));

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = {
        page: Math.floor(first / rows) + 1,
        limit: rows,
        search: searchQuery.trim() || undefined,
      };

      const response = await taskService.getTasks(params);
      setTasks(response.data);
      setTotalRecords(response.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [first, rows, searchQuery]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      loadTasks();
    }, 300);

    return () => clearTimeout(timeout);
  }, [loadTasks]);

  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    setFirst((page - 1) * rows);
  };

  const pages = useMemo(() => {
    const maxVisible = 5;
    const result: number[] = [];
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    for (let i = start; i <= end; i++) {
      result.push(i);
    }
    return result;
  }, [currentPage, totalPages]);

  const startRecord = totalRecords === 0 ? 0 : first + 1;
  const endRecord = Math.min(first + rows, totalRecords);

  const refreshTasks = () => {
    loadTasks();
  };

  return (
    <div className="px-1 md:px-2 lg:px-3">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between py-4">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-slate-100">
          Your Tasks
        </h2>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setFirst(0);
              }}
              placeholder="Search tasks..."
              className="tracker-input pl-9 w-full md:w-64"
            />
          </div>
          <Link to="/add-task" className="tracker-btn tracker-btn-success">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            <span>Add Task</span>
          </Link>
        </div>
      </div>

      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400"></div>
        </div>
      )}

      {error && (
        <div
          className="bg-red-50 dark:bg-red-950 border border-red-300 dark:border-red-700 text-red-800 dark:text-red-300 px-4 py-3 rounded-lg mb-4"
          role="alert"
        >
          <strong className="font-bold">Error:</strong>
          <span className="block sm:inline ml-2">{error}</span>
        </div>
      )}

      {!loading && !error && tasks.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-slate-400 text-lg">
            {searchQuery
              ? 'No tasks found. Try a different search.'
              : 'No tasks found. Add one to get started!'}
          </p>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
        {tasks.map((task) => (
          <TaskItem key={task.id} task={task} onTaskChanged={refreshTasks} />
        ))}
      </div>

      {!loading && totalRecords > 0 && (
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 py-3 border-t border-gray-200 dark:border-slate-800">
          <div className="text-sm text-gray-600 dark:text-slate-400">
            Showing {startRecord} to {endRecord} of {totalRecords} tasks
          </div>
          <div className="tracker-pagination">
            <button
              type="button"
              className="tracker-pagination-btn"
              disabled={currentPage <= 1}
              onClick={() => goToPage(currentPage - 1)}
              aria-label="Previous page"
            >
              &laquo;
            </button>
            {pages.map((p) => (
              <button
                key={p}
                type="button"
                className={`tracker-pagination-btn ${p === currentPage ? 'active' : ''}`}
                onClick={() => goToPage(p)}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              className="tracker-pagination-btn"
              disabled={currentPage >= totalPages}
              onClick={() => goToPage(currentPage + 1)}
              aria-label="Next page"
            >
              &raquo;
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
