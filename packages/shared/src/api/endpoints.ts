import type { PaginationQuery } from '../types/task.interface';

/**
 * Shared API endpoint paths for the Task Tracker suite.
 */
export const TASK_ENDPOINTS = {
  LIST: '/tasks',
  SEARCH: '/tasks/search',
  CREATE: '/tasks/create',
  GET_BY_ID: (id: string) => `/tasks/${encodeURIComponent(id)}`,
  UPDATE: (id: string) => `/tasks/${encodeURIComponent(id)}`,
  DELETE: (id: string) => `/tasks/${encodeURIComponent(id)}`,
} as const;

/**
 * Builds URL search params for pagination and filtering queries.
 */
export function buildTaskQueryParams(query?: PaginationQuery): string {
  if (!query) return '';
  const params = new URLSearchParams();
  if (query.page !== undefined) params.set('page', query.page.toString());
  if (query.limit !== undefined) params.set('limit', query.limit.toString());
  if (query.search) params.set('search', query.search);
  const queryStr = params.toString();
  return queryStr ? `?${queryStr}` : '';
}

