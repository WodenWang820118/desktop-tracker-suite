import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { catchError, Observable } from 'rxjs';
import {
  Task,
  PaginatedResponse,
  PaginationQuery,
  formatDatabaseError,
} from '@shared';
import { environment } from '../../../environments/environment';

function resolveTaskApiUrl(): string {
  // Desktop Tracker Suite passes desktop overrides via query string: index.html?taskApiUrl=http://localhost:5000/tasks
  try {
    const search = (globalThis as any)?.location?.search;
    if (typeof search === 'string' && search) {
      const value = new URLSearchParams(search).get('taskApiUrl');
      if (value) return value;
    }
  } catch {
    // ignore
  }

  return environment.taskApiUrl;
}

const TASK_API_URL = resolveTaskApiUrl();

const httpOptions = {
  headers: new HttpHeaders({
    'Content-Type': 'application/json',
  }),
};

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private apiUrl = TASK_API_URL;

  constructor(private http: HttpClient) {}

  getTasks(
    query?: PaginationQuery,
  ): Observable<PaginatedResponse<Task>> {
    let params = new HttpParams();

    if (query?.page !== undefined) {
      params = params.set('page', query.page.toString());
    }
    if (query?.limit !== undefined) {
      params = params.set('limit', query.limit.toString());
    }
    if (query?.search) {
      params = params.set('search', query.search);
    }

    return this.http.get<PaginatedResponse<Task>>(this.apiUrl, { params });
  }

  deleteTask(task: Task): Observable<Task> {
    const url = `${this.apiUrl}/${task.id}`;
    return this.http.delete<Task>(url).pipe(
      catchError((error) => {
        console.error('Task API Error:', formatDatabaseError(error));
        throw error;
      }),
    );
  }

  updateTaskReminder(task: Task): Observable<Task> {
    const url = `${this.apiUrl}/${task.id}`;
    return this.http.put<Task>(url, task, httpOptions).pipe(
      catchError((error) => {
        console.error('Task API Error:', formatDatabaseError(error));
        throw error;
      }),
    );
  }

  addTask(task: Task): Observable<Task> {
    return this.http.post<Task>(`${this.apiUrl}/create`, task, httpOptions).pipe(
      catchError((error) => {
        console.error('Task API Error:', formatDatabaseError(error));
        throw error;
      }),
    );
  }
}
