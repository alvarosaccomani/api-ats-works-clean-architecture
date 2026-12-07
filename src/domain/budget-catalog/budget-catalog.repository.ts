import { PaginatedResult, PaginationOptions } from '../shared/pagination.types';
import {
    BudgetCatalogItemEntity,
    BudgetCatalogItemUpdateData,
} from './budget-catalog.entity';

export interface BudgetCatalogFilter {
    calculator_key?: string;
    filter?: string;
    category?: string;
    active?: boolean;
    field_order?: string;
    order?: string;
}

export interface BudgetCatalogRepository {
    getCatalogItems(
        cmp_uuid: string,
        filter?: BudgetCatalogFilter,
        pagination?: PaginationOptions
    ): Promise<PaginatedResult<BudgetCatalogItemEntity> | BudgetCatalogItemEntity[]>;
    findCatalogItemById(
        cmp_uuid: string,
        bcat_uuid: string
    ): Promise<BudgetCatalogItemEntity | null>;
    createCatalogItem(
        item: BudgetCatalogItemEntity
    ): Promise<BudgetCatalogItemEntity | null>;
    updateCatalogItem(
        cmp_uuid: string,
        bcat_uuid: string,
        data: BudgetCatalogItemUpdateData
    ): Promise<BudgetCatalogItemEntity | null>;
    deleteCatalogItem(
        cmp_uuid: string,
        bcat_uuid: string
    ): Promise<BudgetCatalogItemEntity | null>;
}
