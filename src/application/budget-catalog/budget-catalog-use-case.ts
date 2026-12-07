import {
    BudgetCatalogItemCreateData,
    BudgetCatalogItemEntity,
    BudgetCatalogItemUpdateData,
} from '../../domain/budget-catalog/budget-catalog.entity';
import {
    BudgetCatalogFilter,
    BudgetCatalogRepository,
} from '../../domain/budget-catalog/budget-catalog.repository';
import { BudgetCatalogItemValue } from '../../domain/budget-catalog/budget-catalog.value';
import { DateConverterPort } from '../../domain/shared/date-converter.port';
import { PaginationOptions } from '../../domain/shared/pagination.types';

export class BudgetCatalogUseCase {
    constructor(
        private readonly budgetCatalogRepository: BudgetCatalogRepository,
        private readonly dateConverter: DateConverterPort = {
            toIsoStringInTimezone: (date: Date) => (date ? date.toISOString() : null),
        }
    ) {
        this.getCatalogItems = this.getCatalogItems.bind(this);
        this.getCatalogItemById = this.getCatalogItemById.bind(this);
        this.createCatalogItem = this.createCatalogItem.bind(this);
        this.updateCatalogItem = this.updateCatalogItem.bind(this);
        this.deleteCatalogItem = this.deleteCatalogItem.bind(this);
    }

    private formatItem(item: BudgetCatalogItemEntity) {
        return {
            ...item,
            bcat_billingfactor: Number(item.bcat_billingfactor ?? 1),
            bcat_unitprice: Number(item.bcat_unitprice ?? 0),
            bcat_createdat: this.dateConverter.toIsoStringInTimezone(
                item.bcat_createdat,
                'America/Buenos_Aires'
            ),
            bcat_updatedat: this.dateConverter.toIsoStringInTimezone(
                item.bcat_updatedat,
                'America/Buenos_Aires'
            ),
        };
    }

    public async getCatalogItems(
        cmp_uuid: string,
        calculator_key?: string,
        filter?: BudgetCatalogFilter,
        pagination?: PaginationOptions
    ) {
        const mergedFilter: BudgetCatalogFilter = {
            ...filter,
            ...(calculator_key ? { calculator_key } : {}),
        };
        const result = await this.budgetCatalogRepository.getCatalogItems(
            cmp_uuid,
            mergedFilter,
            pagination
        );

        if (Array.isArray(result)) {
            return result.map((item) => this.formatItem(item));
        }

        return {
            rows: result.rows.map((item) => this.formatItem(item)),
            total: result.total,
        };
    }

    public async getCatalogItemById(cmp_uuid: string, bcat_uuid: string) {
        const item = await this.budgetCatalogRepository.findCatalogItemById(
            cmp_uuid,
            bcat_uuid
        );
        if (!item) {
            throw new Error(`No existe el ítem de catálogo con Id: ${bcat_uuid}`);
        }
        return this.formatItem(item);
    }

    public async createCatalogItem(data: BudgetCatalogItemCreateData) {
        const value = new BudgetCatalogItemValue(data);
        const created = await this.budgetCatalogRepository.createCatalogItem(value);
        if (!created) {
            throw new Error('No se pudo crear el ítem de catálogo.');
        }
        return this.formatItem(created);
    }

    public async updateCatalogItem(
        cmp_uuid: string,
        bcat_uuid: string,
        data: BudgetCatalogItemUpdateData
    ) {
        const updated = await this.budgetCatalogRepository.updateCatalogItem(
            cmp_uuid,
            bcat_uuid,
            data
        );
        if (!updated) {
            throw new Error(`No se pudo actualizar el ítem de catálogo con Id: ${bcat_uuid}`);
        }
        return this.formatItem(updated);
    }

    public async deleteCatalogItem(cmp_uuid: string, bcat_uuid: string) {
        const deleted = await this.budgetCatalogRepository.deleteCatalogItem(
            cmp_uuid,
            bcat_uuid
        );
        if (!deleted) {
            throw new Error(`No se pudo eliminar el ítem de catálogo con Id: ${bcat_uuid}`);
        }
        return this.formatItem(deleted);
    }
}
