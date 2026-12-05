import { Sequelize } from 'sequelize';
import type { OrderItem } from 'sequelize';

export type SortDirection = 'ASC' | 'DESC';

export function sanitizeSortDirection(
  direction: string | undefined,
  defaultDirection: SortDirection = 'ASC'
): SortDirection {
  if (!direction) {
    return defaultDirection;
  }

  const normalized = direction.trim().toUpperCase();
  if (normalized === 'ASC' || normalized === 'DESC') {
    return normalized;
  }

  return defaultDirection;
}

export function buildSafeOrder(
  field: string | undefined,
  direction: string | undefined,
  allowedColumns: readonly string[],
  defaultColumn: string,
  defaultDirection: SortDirection = 'ASC',
  columnMap?: Readonly<Record<string, string>>
): OrderItem {
  const trimmedField = field?.trim();
  const safeField =
    trimmedField && allowedColumns.includes(trimmedField) ? trimmedField : defaultColumn;
  const resolvedColumn = columnMap?.[safeField] ?? safeField;
  const safeDirection = sanitizeSortDirection(direction, defaultDirection);

  return [Sequelize.col(resolvedColumn), safeDirection];
}
