export interface DatabaseError {
  timestamp: string;
  status: number;
  error: string;
  path: string;
  method: string;
  exception: string;
  message: string;
  errorCode?: string;
  operation?: string;
  databasePath?: string;
  rootCause?: string;
  rootMessage?: string;
  trace?: string;
}

export function formatDatabaseError(error: any): string {
  if (!error || typeof error !== 'object') {
    return 'An unknown error occurred';
  }

  // Handle HttpErrorResponse or axios/fetch error structure
  let dbError: DatabaseError | null = null;

  if (error.error && typeof error.error === 'object') {
    dbError = error.error as DatabaseError;
  } else if (error.response?.data && typeof error.response.data === 'object') {
    dbError = error.response.data as DatabaseError;
  }

  if (!dbError || !dbError.errorCode) {
    if (error.status === 0 || error.code === 'ERR_NETWORK') {
      return 'Cannot connect to server. Please check if the backend is running.';
    }
    if (error.statusText) {
      return `Server error: ${error.statusText}`;
    }
    return error.message || 'An error occurred';
  }

  const errorCode = dbError.errorCode;
  const operation = dbError.operation;
  const databasePath = dbError.databasePath;

  switch (errorCode) {
    case 'DB_NOT_FOUND':
      return `Database file not found: ${databasePath || 'Unknown path'}`;
    case 'DB_READ_ERROR':
      return `Failed to read database during ${operation || 'operation'}: ${dbError.message}`;
    case 'DB_WRITE_ERROR':
      return `Failed to save changes during ${operation || 'operation'}: ${dbError.message}`;
    case 'DB_PERMISSION_ERROR':
      return `Permission denied accessing database at ${databasePath || 'Unknown path'}`;
    case 'DB_CORRUPTED':
      return `Database file is corrupted. Please restart the application.`;
    default:
      return dbError.message || `Database error (${errorCode})`;
  }
}

