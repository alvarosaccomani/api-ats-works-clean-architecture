export interface PaginationOptions {
  limit: number;
  offset: number;
}

export interface PaginatedResult<T> {
  rows: T[];
  total: number;
}
