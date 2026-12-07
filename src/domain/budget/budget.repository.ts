import { PaginatedResult, PaginationOptions } from '../shared/pagination.types';
import {
    BudgetEntity,
    BudgetStatus,
    BudgetType,
    BudgetUpdateInput,
    ConvertBudgetToWorkInput,
    ConvertBudgetToWorkResult,
} from './budget.entity';

export interface BudgetFilter {
    filter?: string;
    status?: BudgetStatus;
    type?: BudgetType;
    cus_uuid?: string;
    calculator_key?: string;
    field_order?: string;
    order?: string;
}

export interface BudgetRepository {
    getBudgets(
        cmp_uuid: string,
        filter?: BudgetFilter,
        pagination?: PaginationOptions
    ): Promise<PaginatedResult<BudgetEntity> | BudgetEntity[]>;
    findBudgetById(cmp_uuid: string, bud_uuid: string): Promise<BudgetEntity | null>;
    getNextBudgetNumber(cmp_uuid: string): Promise<string>;
    createBudget(budget: BudgetEntity): Promise<BudgetEntity | null>;
    updateBudget(
        cmp_uuid: string,
        bud_uuid: string,
        data: BudgetUpdateInput & {
            bud_total?: number;
            bud_balance?: number;
            bud_metadata?: BudgetEntity['bud_metadata'];
            items?: BudgetEntity['items'];
        }
    ): Promise<BudgetEntity | null>;
    deleteBudget(cmp_uuid: string, bud_uuid: string): Promise<BudgetEntity | null>;
    convertToWork(
        cmp_uuid: string,
        bud_uuid: string,
        options?: ConvertBudgetToWorkInput
    ): Promise<ConvertBudgetToWorkResult | null>;
}
