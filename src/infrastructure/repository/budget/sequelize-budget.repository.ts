import { Op, WhereOptions } from 'sequelize';
import {
    BudgetEntity,
    BudgetItemEntity,
    BudgetUpdateInput,
    ConvertBudgetToWorkInput,
    ConvertBudgetToWorkResult,
} from '../../../domain/budget/budget.entity';
import { BudgetFilter, BudgetRepository } from '../../../domain/budget/budget.repository';
import { PaginatedResult, PaginationOptions } from '../../../domain/shared/pagination.types';
import { resolveUuid } from '../../../domain/shared/uuid.helper';
import { sequelize } from '../../db/sequelize';
import { SequelizeAddress } from '../../model/address/address.model';
import { SequelizeBudgetItem } from '../../model/budget-item/budget-item.model';
import { SequelizeBudget } from '../../model/budget/budget.model';
import { SequelizeWork } from '../../model/work/work.model';
import { DbErrorHandler } from '../../utils/db-error-handler';
import { logger } from '../../utils/logger';
import { buildSafeOrder } from '../../utils/safe-order';

const ALLOWED_ORDER_COLUMNS = [
    'bud_number',
    'bud_type',
    'bud_status',
    'bud_title',
    'bud_date',
    'bud_customername',
    'bud_total',
    'bud_balance',
    'bud_createdat',
    'bud_updatedat',
] as const;

function toPlainItem(item: SequelizeBudgetItem): BudgetItemEntity {
    const plain = item.get({ plain: true }) as BudgetItemEntity;
    return {
        ...plain,
        budi_quantity: Number(plain.budi_quantity ?? 0),
        budi_billingfactor: Number(plain.budi_billingfactor ?? 1),
        budi_unitprice: Number(plain.budi_unitprice ?? 0),
        budi_subtotal: Number(plain.budi_subtotal ?? 0),
        budi_order: Number(plain.budi_order ?? 0),
    };
}

function toPlain(instance: SequelizeBudget): BudgetEntity {
    const plain = instance.get({ plain: true }) as BudgetEntity & {
        items?: SequelizeBudgetItem[];
    };
    return {
        ...plain,
        bud_total: Number(plain.bud_total ?? 0),
        bud_deposit: Number(plain.bud_deposit ?? 0),
        bud_balance: Number(plain.bud_balance ?? 0),
        items: Array.isArray(plain.items)
            ? plain.items.map((item) =>
                  'get' in item && typeof item.get === 'function'
                      ? toPlainItem(item as SequelizeBudgetItem)
                      : {
                            ...(item as BudgetItemEntity),
                            budi_quantity: Number((item as BudgetItemEntity).budi_quantity ?? 0),
                            budi_billingfactor: Number(
                                (item as BudgetItemEntity).budi_billingfactor ?? 1
                            ),
                            budi_unitprice: Number((item as BudgetItemEntity).budi_unitprice ?? 0),
                            budi_subtotal: Number((item as BudgetItemEntity).budi_subtotal ?? 0),
                            budi_order: Number((item as BudgetItemEntity).budi_order ?? 0),
                        }
              )
            : undefined,
    };
}

export class SequelizeBudgetRepository implements BudgetRepository {
    async getBudgets(
        cmp_uuid: string,
        filter?: BudgetFilter,
        pagination?: PaginationOptions
    ): Promise<PaginatedResult<BudgetEntity> | BudgetEntity[]> {
        try {
            const where: WhereOptions = { cmp_uuid };

            if (filter?.status) {
                where.bud_status = filter.status;
            }
            if (filter?.type) {
                where.bud_type = filter.type;
            }
            if (filter?.cus_uuid) {
                where.cus_uuid = filter.cus_uuid;
            }
            if (filter?.calculator_key) {
                where.bud_calculatorkey = filter.calculator_key;
            }
            if (filter?.filter && filter.filter.trim() !== '') {
                const term = `%${filter.filter.trim()}%`;
                (where as Record<symbol, unknown>)[Op.or] = [
                    { bud_number: { [Op.iLike]: term } },
                    { bud_title: { [Op.iLike]: term } },
                    { bud_customername: { [Op.iLike]: term } },
                ];
            }

            const order = [
                buildSafeOrder(
                    filter?.field_order,
                    filter?.order,
                    ALLOWED_ORDER_COLUMNS,
                    'bud_createdat',
                    'DESC'
                ),
            ];

            if (pagination) {
                const { rows, count } = await SequelizeBudget.findAndCountAll({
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

            const rows = await SequelizeBudget.findAll({
                where,
                order,
            });
            return rows.map(toPlain);
        } catch (error: any) {
            logger.error('Error en getBudgets:', error.message);
            throw error;
        }
    }

    async findBudgetById(
        cmp_uuid: string,
        bud_uuid: string
    ): Promise<BudgetEntity | null> {
        try {
            const budget = await SequelizeBudget.findOne({
                where: { cmp_uuid, bud_uuid },
                include: [
                    {
                        model: SequelizeBudgetItem,
                        as: 'items',
                        separate: true,
                        order: [['budi_order', 'ASC']],
                    },
                ],
            });
            return budget ? toPlain(budget) : null;
        } catch (error: any) {
            logger.error('Error en findBudgetById:', error.message);
            throw error;
        }
    }

    async getNextBudgetNumber(cmp_uuid: string): Promise<string> {
        try {
            const count = await SequelizeBudget.count({
                where: { cmp_uuid },
            });
            const nextSeq = String(count + 1).padStart(8, '0');
            return `0001-${nextSeq}`;
        } catch (error: any) {
            logger.error('Error en getNextBudgetNumber:', error.message);
            throw error;
        }
    }

    async createBudget(budget: BudgetEntity): Promise<BudgetEntity | null> {
        const transaction = await sequelize.transaction();
        try {
            const { items = [], ...budgetData } = budget;
            await SequelizeBudget.create(budgetData, { transaction });

            if (items.length > 0) {
                await SequelizeBudgetItem.bulkCreate(items, { transaction });
            }

            await transaction.commit();
            return this.findBudgetById(budget.cmp_uuid, budget.bud_uuid);
        } catch (error: any) {
            await transaction.rollback();
            logger.error('Error en createBudget:', error.message);
            throw new Error(DbErrorHandler.handle(error));
        }
    }

    async updateBudget(
        cmp_uuid: string,
        bud_uuid: string,
        data: BudgetUpdateInput & {
            bud_total?: number;
            bud_balance?: number;
            bud_metadata?: BudgetEntity['bud_metadata'];
            items?: BudgetEntity['items'];
        }
    ): Promise<BudgetEntity | null> {
        const transaction = await sequelize.transaction();
        try {
            const { items, ...budgetFields } = data;

            const [updatedCount] = await SequelizeBudget.update(budgetFields, {
                where: { cmp_uuid, bud_uuid },
                transaction,
            });

            if (updatedCount === 0) {
                await transaction.rollback();
                return null;
            }

            if (Array.isArray(items)) {
                await SequelizeBudgetItem.destroy({
                    where: { cmp_uuid, bud_uuid },
                    transaction,
                });
                if (items.length > 0) {
                    await SequelizeBudgetItem.bulkCreate(items, { transaction });
                }
            }

            await transaction.commit();
            return this.findBudgetById(cmp_uuid, bud_uuid);
        } catch (error: any) {
            await transaction.rollback();
            logger.error('Error en updateBudget:', error.message);
            throw new Error(DbErrorHandler.handle(error));
        }
    }

    async deleteBudget(
        cmp_uuid: string,
        bud_uuid: string
    ): Promise<BudgetEntity | null> {
        const transaction = await sequelize.transaction();
        try {
            const existing = await this.findBudgetById(cmp_uuid, bud_uuid);
            if (!existing) {
                await transaction.rollback();
                return null;
            }

            await SequelizeBudgetItem.destroy({
                where: { cmp_uuid, bud_uuid },
                transaction,
            });
            await SequelizeBudget.destroy({
                where: { cmp_uuid, bud_uuid },
                transaction,
            });

            await transaction.commit();
            return existing;
        } catch (error: any) {
            await transaction.rollback();
            logger.error('Error en deleteBudget:', error.message);
            throw new Error(DbErrorHandler.handle(error));
        }
    }

    async convertToWork(
        cmp_uuid: string,
        bud_uuid: string,
        options?: ConvertBudgetToWorkInput
    ): Promise<ConvertBudgetToWorkResult | null> {
        const transaction = await sequelize.transaction();
        try {
            const budgetModel = await SequelizeBudget.findOne({
                where: { cmp_uuid, bud_uuid },
                transaction,
            });

            if (!budgetModel) {
                await transaction.rollback();
                return null;
            }

            const budget = toPlain(budgetModel);
            const wrk_uuid = resolveUuid();
            const now = new Date();

            let addressText = '';
            let lat = 0;
            let lng = 0;
            if (budget.adr_uuid) {
                const address = await SequelizeAddress.findOne({
                    where: { cmp_uuid, adr_uuid: budget.adr_uuid },
                    transaction,
                });
                if (address) {
                    const plainAddr = address.get({ plain: true }) as {
                        adr_address?: string;
                        adr_lat?: number;
                        adr_lng?: number;
                    };
                    addressText = plainAddr.adr_address ?? '';
                    lat = Number(plainAddr.adr_lat ?? 0);
                    lng = Number(plainAddr.adr_lng ?? 0);
                }
            }

            const description =
                options?.wrk_description ||
                budget.bud_title ||
                budget.bud_notes ||
                `Trabajo generado desde presupuesto ${budget.bud_number}`;

            await SequelizeWork.create(
                {
                    cmp_uuid,
                    wrk_uuid,
                    adr_uuid: budget.adr_uuid ?? '',
                    wrk_description: description,
                    wrk_workdate: options?.wrk_workdate
                        ? new Date(options.wrk_workdate)
                        : now,
                    wrk_workdateinit: now,
                    wrk_workdatefinish: now,
                    wrks_uuid: options?.wrks_uuid ?? '',
                    wrk_user_uuid: options?.wrk_user_uuid ?? budget.usr_uuid ?? '',
                    wrk_operator_uuid1: '',
                    wrk_operator_uuid2: '',
                    wrk_operator_uuid3: '',
                    wrk_operator_uuid4: '',
                    wrk_customer: budget.bud_customername ?? '',
                    wrk_address: addressText,
                    wrk_phone: budget.bud_customercontact ?? '',
                    wrk_lat: lat,
                    wrk_lng: lng,
                    twrk_uuid: options?.twrk_uuid ?? '',
                    wrk_route: '',
                    itm_uuid: '',
                    cmpitm_uuid: '',
                    mitm_uuid: '',
                    wrk_order: 0,
                    wrk_defaultroute: '',
                    wrk_createdat: now,
                    wrk_updatedat: now,
                },
                { transaction }
            );

            await SequelizeBudget.update(
                {
                    wrk_uuid,
                    bud_status: 'APPROVED',
                },
                {
                    where: { cmp_uuid, bud_uuid },
                    transaction,
                }
            );

            await transaction.commit();

            const updatedBudget = await this.findBudgetById(cmp_uuid, bud_uuid);
            if (!updatedBudget) {
                return null;
            }

            return {
                budget: updatedBudget,
                wrk_uuid,
            };
        } catch (error: any) {
            await transaction.rollback();
            logger.error('Error en convertToWork:', error.message);
            throw new Error(DbErrorHandler.handle(error));
        }
    }
}
