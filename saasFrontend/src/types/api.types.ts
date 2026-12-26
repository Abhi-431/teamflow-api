export interface ApiResponse<T> {
  statusCode: number;
  data: T;
  message: string;
  success: boolean;
}

export interface Pagination {
  page: number;
  total: number;
  totalPages: number;
  limit: number;
}

export interface ApiErrorBody {
  statusCode?: number;
  message: string;
  success?: boolean;
  errors?: unknown[];
}