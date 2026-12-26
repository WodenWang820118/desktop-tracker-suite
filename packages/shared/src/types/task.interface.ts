// ---------------------------------------------------------------------------
// Pure data shapes – framework-agnostic.
// Suitable for Angular, React, Vue frontends and backends.
// ---------------------------------------------------------------------------

/** Core task data model */
export interface Task {
  id: string;
  text: string;
  day: string;
  reminder: boolean;
}

/** Payload for creating a new task */
export interface CreateTaskDto {
  id: string;
  text: string;
  day: string;
  reminder: boolean;
}

/** Payload for updating an existing task */
export interface UpdateTaskDto {
  text?: string;
  day?: string;
  reminder?: boolean;
}

/** Standard paginated API response envelope */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Query parameters for paginated task listing */
export interface PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
}

/** Filter criteria for tasks */
export interface TaskFilter {
  search?: string;
  reminder?: boolean;
}

