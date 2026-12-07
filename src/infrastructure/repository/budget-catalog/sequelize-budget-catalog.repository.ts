import { Op, WhereOptions } from 'sequelize';
import {
    BudgetCatalogItemEntity,
    BudgetCatalogItemUpdateData,
} from '../../../domain/budget-catalog/budget-catalog.entity';
import {
    BudgetCatalogFilter,
    BudgetCatalogRepository,
} from '../../../domain/budget-catalog/budget-catalog.repository';
import { PaginatedResult, PaginationOptions } from '../../../domain/shared/pagination.types';
import { SequelizeBudgetCatalogItem } from '../../model/budget-catalog/budget-catalog.model';
import { DbErrorHandler } from '../../utils/db-error-handler';
import { logger } from '../../utils/logger';
import { buildSafeOrder } from '../../utils/safe-order';

const ALLOWED_ORDER_COLUMNS = [
    'bcat_cod',
    'bcat_name',
    'bcat_category',
    'bcat_unit',
    'bcat_unitprice',
    'bcat_calculatorkey',
    'bcat_active',
    'bcat_createdat',
    'bcat_updatedat',
] as const;

function toPlain(instance: SequelizeBudgetCatalogItem): BudgetCatalogItemEntity {
    const plain = instance.get({ plain: true }) as BudgetCatalogItemEntity;
    return {
        ...plain,
        bcat_billingfactor: Number(plain.bcat_billingfactor ?? 1),
        bcat_unitprice: Number(plain.bcat_unitprice ?? 0),
    };
}

export class SequelizeBudgetCatalogRepository implements BudgetCatalogRepository {
    async getCatalogItems(
        cmp_uuid: string,
        filter?: BudgetCatalogFilter,
        pagination?: PaginationOptions
    ): Promise<PaginatedResult<BudgetCatalogItemEntity> | BudgetCatalogItemEntity[]> {
        try {
            const where: WhereOptions = {
                cmp_uuid,
            };

            if (filter?.calculator_key) {
                where.bcat_calculatorkey = filter.calculator_key;
            }
            if (filter?.category) {
                where.bcat_category = filter.category;
            }
            if (typeof filter?.active === 'boolean') {
                where.bcat_active = filter.active;
            }
            if (filter?.filter && filter.filter.trim() !== '') {
                const term = `%${filter.filter.trim()}%`;
                (where as Record<symbol, unknown>)[Op.or] = [
                    { bcat_cod: { [Op.iLike]: term } },
                    { bcat_name: { [Op.iLike]: term } },
                    { bcat_detail: { [Op.iLike]: term } },
                ];
            }

            const order = [
                buildSafeOrder(
                    filter?.field_order,
                    filter?.order,
                    ALLOWED_ORDER_COLUMNS,
                    'bcat_name',
                    'ASC'
                ),
            ];

            if (pagination) {
                const { rows, count } = await SequelizeBudgetCatalogItem.findAndCountAll({
                    where,
                    order,
                    limit: pagination.limit,
                    offset: pagination.offset,
                });
                return {
                    rows: rows.map(toPlain),
                    total: count,
                };
            }

            const rows = await SequelizeBudgetCatalogItem.findAll({
                where,
                order,
            });
            return rows.map(toPlain);
        } catch (error: any) {
            logger.error('Error en getCatalogItems:', error.message);
            throw error;
        }
    }

    async findCatalogItemById(
        cmp_uuid: string,
        bcat_uuid: string
    ): Promise<BudgetCatalogItemEntity | null> {
        try {
            const item = await SequelizeBudgetCatalogItem.findOne({
                where: {
                    cmp_uuid,
                    bcat_uuid,
                },
            });
            return item ? toPlain(item) : null;
        } catch (error: any) {
            logger.error('Error en findCatalogItemById:', error.message);
            throw error;
        }
    }

    async createCatalogItem(
        item: BudgetCatalogItemEntity
    ): Promise<BudgetCatalogItemEntity | null> {
        try {
            const created = await SequelizeBudgetCatalogItem.create(item);
            return created ? toPlain(created) : null;
        } catch (error: any) {
            logger.error('Error en createCatalogItem:', error.message);
            throw new Error(DbErrorHandler.handle(error));
        }
    }

    async updateCatalogItem(
        cmp_uuid: string,
        bcat_uuid: string,
        data: BudgetCatalogItemUpdateData
    ): Promise<BudgetCatalogItemEntity | null> {
        try {
            const [updatedCount, updatedRows] = await SequelizeBudgetCatalogItem.update(
                data,
                {
                    where: {
                        cmp_uuid,
                        bcat_uuid,
                    },
                    returning: true,
                }
            );
            if (updatedCount === 0 || !updatedRows?.[0]) {
                return null;
            }
            return toPlain(updatedRows[0]);
        } catch (error: any) {
            logger.error('Error en updateCatalogItem:', error.message);
            throw new Error(DbErrorHandler.handle(error));
        }
    }

    async deleteCatalogItem(
        cmp_uuid: string,
        bcat_uuid: string
    ): Promise<BudgetCatalogItemEntity | null> {
        try {
            const existing = await this.findCatalogItemById(cmp_uuid, bcat_uuid);
            if (!existing) {
                return null;
            }
            const deletedCount = await SequelizeBudgetCatalogItem.destroy({
                where: {
                    cmp_uuid,
                    bcat_uuid,
                },
            });
            if (!deletedCount) {
                return null;
            }
            return existing;
        } catch (error: any) {
            logger.error('Error en deleteCatalogItem:', error.message);
            throw new Error(DbErrorHandler.handle(error));
        }
    }
}
