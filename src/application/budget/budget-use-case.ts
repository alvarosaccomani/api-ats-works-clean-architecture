import {
    BudgetCreateInput,
    BudgetEntity,
    BudgetItemEntity,
    BudgetUpdateInput,
    ConvertBudgetToWorkInput,
} from '../../domain/budget/budget.entity';
import { BudgetFilter, BudgetRepository } from '../../domain/budget/budget.repository';
import { BudgetItemValue, BudgetValue, roundCents } from '../../domain/budget/budget.value';
import { DateConverterPort } from '../../domain/shared/date-converter.port';
import { PaginationOptions } from '../../domain/shared/pagination.types';

export class BudgetUseCase {
    constructor(
        private readonly budgetRepository: BudgetRepository,
        private readonly dateConverter: DateConverterPort = {
            toIsoStringInTimezone: (date: Date) => (date ? date.toISOString() : null),
        }
    ) {
        this.getBudgets = this.getBudgets.bind(this);
        this.getBudgetById = this.getBudgetById.bind(this);
        this.createBudget = this.createBudget.bind(this);
        this.updateBudget = this.updateBudget.bind(this);
        this.deleteBudget = this.deleteBudget.bind(this);
        this.convertBudgetToWork = this.convertBudgetToWork.bind(this);
    }

    private formatItem(item: BudgetItemEntity) {
        return {
            ...item,
            budi_quantity: Number(item.budi_quantity ?? 0),
            budi_billingfactor: Number(item.budi_billingfactor ?? 1),
            budi_unitprice: Number(item.budi_unitprice ?? 0),
            budi_subtotal: Number(item.budi_subtotal ?? 0),
            budi_order: Number(item.budi_order ?? 0),
            budi_createdat: this.dateConverter.toIsoStringInTimezone(
                item.budi_createdat,
                'America/Buenos_Aires'
            ),
            budi_updatedat: this.dateConverter.toIsoStringInTimezone(
                item.budi_updatedat,
                'America/Buenos_Aires'
            ),
        };
    }

    private formatBudget(budget: BudgetEntity) {
        return {
            ...budget,
            bud_total: Number(budget.bud_total ?? 0),
            bud_deposit: Number(budget.bud_deposit ?? 0),
            bud_balance: Number(budget.bud_balance ?? 0),
            bud_date: this.dateConverter.toIsoStringInTimezone(
                budget.bud_date,
                'America/Buenos_Aires'
            ),
            bud_validuntil: budget.bud_validuntil
                ? this.dateConverter.toIsoStringInTimezone(
                      budget.bud_validuntil,
                      'America/Buenos_Aires'
                  )
                : null,
            bud_createdat: this.dateConverter.toIsoStringInTimezone(
                budget.bud_createdat,
                'America/Buenos_Aires'
            ),
            bud_updatedat: this.dateConverter.toIsoStringInTimezone(
                budget.bud_updatedat,
                'America/Buenos_Aires'
            ),
            items: Array.isArray(budget.items)
                ? budget.items.map((item) => this.formatItem(item))
                : undefined,
        };
    }

    public async getBudgets(
        cmp_uuid: string,
        filter?: BudgetFilter,
        pagination?: PaginationOptions
    ) {
        const result = await this.budgetRepository.getBudgets(
            cmp_uuid,
            filter,
            pagination
        );

        if (Array.isArray(result)) {
            return result.map((b) => this.formatBudget(b));
        }

        return {
            rows: result.rows.map((b) => this.formatBudget(b)),
            total: result.total,
        };
    }

    public async getBudgetById(cmp_uuid: string, bud_uuid: string) {
        const budget = await this.budgetRepository.findBudgetById(cmp_uuid, bud_uuid);
        if (!budget) {
            throw new Error(`No existe el presupuesto con Id: ${bud_uuid}`);
        }
        return this.formatBudget(budget);
    }

    public async createBudget(input: BudgetCreateInput) {
        const budgetValue = new BudgetValue(input);
        if (!budgetValue.bud_number) {
            budgetValue.bud_number = await this.budgetRepository.getNextBudgetNumber(
                input.cmp_uuid
            );
        }

        const created = await this.budgetRepository.createBudget(budgetValue);
        if (!created) {
            throw new Error('No se pudo crear el presupuesto.');
        }
        return this.formatBudget(created);
    }

    public async updateBudget(
        cmp_uuid: string,
        bud_uuid: string,
        input: BudgetUpdateInput
    ) {
        const existing = await this.budgetRepository.findBudgetById(cmp_uuid, bud_uuid);
        if (!existing) {
            throw new Error(`No existe el presupuesto con Id: ${bud_uuid}`);
        }

        const items: BudgetItemEntity[] = Array.isArray(input.items)
            ? input.items.map(
                  (item, idx) => new BudgetItemValue(cmp_uuid, bud_uuid, item, idx)
              )
            : existing.items ?? [];

        const bud_total = roundCents(
            items.reduce((acc, item) => acc + Number(item.budi_subtotal ?? 0), 0)
        );
        const bud_deposit = roundCents(
            Number(input.bud_deposit ?? existing.bud_deposit ?? 0)
        );
        const bud_balance = roundCents(Math.max(0, bud_total - bud_deposit));

        const rawMetadata =
            input.bud_metadata && typeof input.bud_metadata === 'object'
                ? input.bud_metadata
                : existing.bud_metadata ?? {};
        const bud_metadata = {
            ...rawMetadata,
            schemaVersion:
                typeof rawMetadata.schemaVersion === 'number'
                    ? rawMetadata.schemaVersion
                    : 1,
        };

        const updated = await this.budgetRepository.updateBudget(cmp_uuid, bud_uuid, {
            ...input,
            bud_total,
            bud_deposit,
            bud_balance,
            bud_metadata,
            items: Array.isArray(input.items) ? items : undefined,
        });

        if (!updated) {
            throw new Error(`No se pudo actualizar el presupuesto con Id: ${bud_uuid}`);
        }

        return this.formatBudget(updated);
    }

    public async deleteBudget(cmp_uuid: string, bud_uuid: string) {
        const deleted = await this.budgetRepository.deleteBudget(cmp_uuid, bud_uuid);
        if (!deleted) {
            throw new Error(`No se pudo eliminar el presupuesto con Id: ${bud_uuid}`);
        }
        return this.formatBudget(deleted);
    }

    public async convertBudgetToWork(
        cmp_uuid: string,
        bud_uuid: string,
        options?: ConvertBudgetToWorkInput
    ) {
        const result = await this.budgetRepository.convertToWork(
            cmp_uuid,
            bud_uuid,
            options
        );
        if (!result) {
            throw new Error(
                `No se pudo convertir el presupuesto ${bud_uuid} en trabajo.`
            );
        }
        return {
            budget: this.formatBudget(result.budget),
            wrk_uuid: result.wrk_uuid,
        };
    }
}
