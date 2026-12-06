import { PaginatedResult, PaginationOptions } from "../../domain/shared/pagination.types";

export { PaginatedResult, PaginationOptions };

export const MAX_PER_PAGE = 100;

export interface PaginationParams extends PaginationOptions {
  page: number;
  perPage: number;
}

export interface PaginatedResponse<T> {
  page: number;
  item: number;
  itemOf: number;
  perPage: number;
  prePage: number | null;
  nextPage: number | null;
  total: number;
  totalPages: number;
  data: Array<T & { index: number }>;
}

function isEmptyPaginationValue(value: unknown): boolean {
  if (value === undefined || value === null) {
    return true;
  }
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    return normalized === "" || normalized === "null" || normalized === "undefined";
  }
  return false;
}

function parseIntParam(value: unknown): number | null {
  if (isEmptyPaginationValue(value)) {
    return null;
  }
  const num = typeof value === "number" ? value : Number(String(value).trim());
  if (!Number.isFinite(num)) {
    return null;
  }
  return Math.trunc(num);
}

/**
 * Parses pagination parameters (`page`, `perPage`) from query or path inputs.
 * Returns `null` when pagination was not requested so unpaginated callers continue to work.
 * Normalizes `page >= 1` and `1 <= perPage <= MAX_PER_PAGE`.
 */
export function parsePagination(page?: unknown, perPage?: unknown): PaginationParams | null {
  if (isEmptyPaginationValue(page) || isEmptyPaginationValue(perPage)) {
    return null;
  }

  const parsedPage = parseIntParam(page);
  const parsedPerPage = parseIntParam(perPage);

  if (parsedPage === null || parsedPerPage === null) {
    return null;
  }

  const normalizedPage = Math.max(1, parsedPage);
  const normalizedPerPage = Math.max(1, Math.min(parsedPerPage, MAX_PER_PAGE));

  return {
    page: normalizedPage,
    perPage: normalizedPerPage,
    limit: normalizedPerPage,
    offset: (normalizedPage - 1) * normalizedPerPage,
  };
}

/**
 * Builds the exact paginated payload shape expected by existing API consumers
 * (matching `paginator.service.ts`).
 */
export function buildPaginatedResponse<T>(
  rows: T[],
  total: number,
  page: number,
  perPage: number
): PaginatedResponse<T> {
  const normalizedPage = Math.max(1, Math.trunc(page) || 1);
  const normalizedPerPage = Math.max(1, Math.min(Math.trunc(perPage) || 10, MAX_PER_PAGE));
  const safeTotal = Math.max(0, Math.trunc(total) || 0);
  const offset = (normalizedPage - 1) * normalizedPerPage;

  const data = rows.map((row, idx) => ({
    ...(row as Record<string, unknown>),
    index: offset + idx + 1,
  })) as Array<T & { index: number }>;

  const totalPages = Math.ceil(safeTotal / normalizedPerPage);

  return {
    page: normalizedPage,
    item: data.length > 0 ? data[0].index : 0,
    itemOf: data.length > 0 ? data[data.length - 1].index : 0,
    perPage: normalizedPerPage,
    prePage: normalizedPage > 1 ? normalizedPage - 1 : null,
    nextPage: normalizedPage < totalPages ? normalizedPage + 1 : null,
    total: safeTotal,
    totalPages,
    data,
  };
}
