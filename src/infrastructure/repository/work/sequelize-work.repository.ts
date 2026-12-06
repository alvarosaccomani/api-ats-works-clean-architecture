import { logger } from "../../utils/logger";
import { Sequelize, Op } from 'sequelize';
import type { OrderItem } from 'sequelize';
import { WorkEntity, WorkUpdateData } from "../../../domain/work/work.entity";
import { WorkRepository } from "../../../domain/work/work.repository";
import { PaginatedResult, PaginationOptions } from "../../../domain/shared/pagination.types";
import { SequelizeWork } from "../../model/work/work.model";
import { DbErrorHandler } from '../../utils/db-error-handler';
import { SequelizeAddress } from "../../model/address/address.model";
import { SequelizeCustomer } from '../../model/customer/customer.model';
import { SequelizeRoute } from '../../model/route/route.model';
import { SequelizeCustomerRoute } from '../../model/customer-route/customer-route.model';
import { SequelizeWorkState } from "../../model/work-state/work-state.model";
import { SequelizeUser } from "../../model/user/user.model";
import { SequelizeModelItem } from "../../model/model-item/model-item.model";
import { SequelizeDetailModelItem } from '../../model/detail-model-item/detail-model-item.model';
import { SequelizeWorkDetail } from "../../model/work-detail/work-detail.model";
import { SequelizeDataType } from "../../model/data-type/data-type.model";
import { SequelizeWorkAttachment } from '../../model/work-attachment/work-attachment.model';
import { SequelizeWorkHistory } from '../../model/work-history/work-history.model';
import { v4 as uuid } from 'uuid';
import { buildSafeOrder, sanitizeSortDirection } from '../../utils/safe-order';

const ALLOWED_WORK_BASE_ORDER_COLUMNS = [
    'wrk_uuid',
    'wrk_description',
    'wrk_workdate',
    'wrk_workdateinit',
    'wrk_workdatefinish',
    'wrks_uuid',
    'wrk_customer',
    'wrk_address',
    'wrk_phone',
    'wrk_route',
    'wrk_order',
    'wrk_defaultroute',
    'wrk_createdat',
    'wrk_updatedat',
    'wrks_name',
] as const;

const ALLOWED_WORK_WITH_RELATIONS_ORDER_COLUMNS = [
    ...ALLOWED_WORK_BASE_ORDER_COLUMNS,
    'rou_order',
    'cus_fullname',
] as const;

const WORK_BASE_ORDER_COLUMN_MAP: Readonly<Record<string, string>> = {
    wrk_uuid: 'SequelizeWork.wrk_uuid',
    wrk_description: 'SequelizeWork.wrk_description',
    wrk_workdate: 'SequelizeWork.wrk_workdate',
    wrk_workdateinit: 'SequelizeWork.wrk_workdateinit',
    wrk_workdatefinish: 'SequelizeWork.wrk_workdatefinish',
    wrks_uuid: 'SequelizeWork.wrks_uuid',
    wrk_customer: 'SequelizeWork.wrk_customer',
    wrk_address: 'SequelizeWork.wrk_address',
    wrk_phone: 'SequelizeWork.wrk_phone',
    wrk_route: 'SequelizeWork.wrk_route',
    wrk_order: 'SequelizeWork.wrk_order',
    wrk_defaultroute: 'SequelizeWork.wrk_defaultroute',
    wrk_createdat: 'SequelizeWork.wrk_createdat',
    wrk_updatedat: 'SequelizeWork.wrk_updatedat',
    wrks_name: 'wrks.wrks_name',
};

const WORK_WITH_RELATIONS_ORDER_COLUMN_MAP: Readonly<Record<string, string>> = {
    ...WORK_BASE_ORDER_COLUMN_MAP,
    cus_fullname: 'adr.cus.cus_fullname',
};

const WORK_ROUTE_ORDER_SQL = `(SELECT MIN("rou"."rou_order") FROM "cusrou_customerroutes" AS "cr" INNER JOIN "rou_routes" AS "rou" ON "rou"."cmp_uuid" = "cr"."cmp_uuid" AND "rou"."rou_uuid" = "cr"."rou_uuid" WHERE "cr"."cmp_uuid" = "SequelizeWork"."cmp_uuid" AND "cr"."cus_uuid" = "adr"."cus_uuid" AND "cr"."cusrou_active" = true)`;

const ACTIVE_CUSTOMER_OR_EVENTUAL_CONDITION = {
    [Op.or]: [
        { adr_uuid: { [Op.is]: null } },
        Sequelize.where(Sequelize.col('adr.cus.cus_active'), true)
    ]
};

export class SequelizeRepository implements WorkRepository {
    private buildRelationPrimaryOrder(
        field_order: string | undefined,
        wrk_orderby: string | undefined
    ): OrderItem {
        const trimmedField = field_order?.trim();
        if (trimmedField === 'rou_order') {
            return [
                Sequelize.literal(WORK_ROUTE_ORDER_SQL),
                sanitizeSortDirection(wrk_orderby, 'ASC')
            ];
        }
        return buildSafeOrder(
            trimmedField,
            wrk_orderby,
            ALLOWED_WORK_WITH_RELATIONS_ORDER_COLUMNS,
            'wrk_workdate',
            'ASC',
            WORK_WITH_RELATIONS_ORDER_COLUMN_MAP
        );
    }

    private async paginateWorkIdsAndHydrate(params: {
        cmp_uuid: string;
        where: any;
        filterInclude: any[];
        hydrateInclude: any[];
        field_order: string | undefined;
        wrk_orderby: string | undefined;
        pagination: PaginationOptions;
        hydrateOrder?: OrderItem[];
    }): Promise<PaginatedResult<WorkEntity>> {
        const {
            cmp_uuid,
            where,
            filterInclude,
            hydrateInclude,
            field_order,
            wrk_orderby,
            pagination,
            hydrateOrder
        } = params;

        const primaryOrder = this.buildRelationPrimaryOrder(field_order, wrk_orderby);

        const [total, idRows] = await Promise.all([
            SequelizeWork.count({
                where,
                include: filterInclude,
                distinct: true,
                col: 'wrk_uuid'
            }),
            SequelizeWork.findAll({
                attributes: ['wrk_uuid'],
                where,
                include: filterInclude,
                order: [
                    primaryOrder,
                    [Sequelize.col('SequelizeWork.wrk_uuid'), 'ASC']
                ],
                limit: pagination.limit,
                offset: pagination.offset,
                subQuery: false,
                raw: true
            })
        ]);

        const pageWorkUuids = idRows.map((row: any) => row.wrk_uuid);
        if (pageWorkUuids.length === 0) {
            return { rows: [], total };
        }

        const works = await SequelizeWork.findAll({
            where: {
                cmp_uuid: cmp_uuid ?? null,
                wrk_uuid: { [Op.in]: pageWorkUuids }
            },
            include: hydrateInclude,
            ...(hydrateOrder ? { order: hydrateOrder } : {})
        });

        const orderMap = new Map<string, number>();
        pageWorkUuids.forEach((id, idx) => orderMap.set(id, idx));

        const rows = [...works].sort(
            (a, b) => (orderMap.get(a.wrk_uuid) ?? 0) - (orderMap.get(b.wrk_uuid) ?? 0)
        );

        return { rows: this.toPlainWorks(rows), total };
    }

    private toPlainWork(work: any): WorkEntity {
        return work && typeof work.get === 'function' ? (work.get({ plain: true }) as WorkEntity) : work;
    }

    private toPlainWorks(works: any[]): WorkEntity[] {
        return works.map((work) => this.toPlainWork(work));
    }

    private buildWorksWhere(
        cmp_uuid: string,
        wrk_dateFrom: Date | undefined,
        wrk_dateTo: Date | undefined,
        wrk_fullname: string | undefined,
        wrks_uuid: string | undefined
    ): any {
        const where: any = {
            cmp_uuid: cmp_uuid ?? null
        };

        const andConditions: any[] = [ACTIVE_CUSTOMER_OR_EVENTUAL_CONDITION];

        if (wrks_uuid) {
            andConditions.push({ wrks_uuid: wrks_uuid });
        }

        if (wrk_dateFrom || wrk_dateTo) {
            const dateCondition: any = {};
            if (wrk_dateFrom) {
                const from = new Date(wrk_dateFrom);
                from.setUTCHours(0, 0, 0, 0);
                dateCondition[Op.gte] = from;
            }
            if (wrk_dateTo) {
                const to = new Date(wrk_dateTo);
                to.setUTCHours(23, 59, 59, 999);
                dateCondition[Op.lte] = to;
            }
            andConditions.push({ wrk_workdate: dateCondition });
        }

        if (wrk_fullname) {
            const search = `%${wrk_fullname.toLowerCase()}%`;
            andConditions.push({
                [Op.or]: [
                    Sequelize.where(
                        Sequelize.fn('LOWER', Sequelize.col('SequelizeWork.wrk_customer')),
                        'LIKE',
                        search
                    ),
                    Sequelize.where(
                        Sequelize.fn('LOWER', Sequelize.col('adr.cus.cus_fullname')),
                        'LIKE',
                        search
                    )
                ]
            });
        }

        if (andConditions.length > 0) {
            where[Op.and] = andConditions;
        }

        return where;
    }

    private buildStandardWorkIncludes(): any[] {
        return [
            {
                as: 'adr',
                model: SequelizeAddress,
                required: false,
                include: [
                    {
                        as: 'cus',
                        model: SequelizeCustomer,
                        required: false,
                        include: [
                            {
                                as: 'customerRoutes',
                                model: SequelizeCustomerRoute,
                                where: { cusrou_active: true },
                                required: false,
                                include: [
                                    {
                                        as: 'rou',
                                        model: SequelizeRoute
                                    }
                                ]
                            }
                        ]
                    }
                ]
            },
            {
                as: 'wrks',
                model: SequelizeWorkState
            },
            {
                as: 'wrk_user',
                model: SequelizeUser
            },
            {
                as: 'wrk_operator1',
                model: SequelizeUser
            },
            {
                as: 'wrk_operator2',
                model: SequelizeUser
            },
            {
                as: 'wrk_operator3',
                model: SequelizeUser
            },
            {
                as: 'wrk_operator4',
                model: SequelizeUser
            },
            {
                as: 'mitm',
                model: SequelizeModelItem
            }
        ];
    }

    private buildFilterIncludes(): any[] {
        return [
            {
                as: 'adr',
                model: SequelizeAddress,
                attributes: [],
                required: false,
                include: [
                    {
                        as: 'cus',
                        model: SequelizeCustomer,
                        attributes: [],
                        required: false
                    }
                ]
            },
            {
                as: 'wrks',
                model: SequelizeWorkState,
                attributes: [],
                required: false
            }
        ];
    }

    async startTransaction(): Promise<any> {
        return await SequelizeWork.sequelize!.transaction();
    }
    async getWorks(cmp_uuid: string, wrk_dateFrom: Date | undefined, wrk_dateTo: Date | undefined, wrk_fullname: string | undefined, wrks_uuid: string | undefined, field_order: string | undefined, wrk_orderby: string | undefined): Promise<WorkEntity[] | null> {
        try {
            const where = this.buildWorksWhere(cmp_uuid, wrk_dateFrom, wrk_dateTo, wrk_fullname, wrks_uuid);

            const works = await SequelizeWork.findAll({ 
                where,
                include: this.buildStandardWorkIncludes(),
                order: [
                    this.buildRelationPrimaryOrder(field_order, wrk_orderby)
                ]
            });
            if(!works) {
                throw new Error(`No hay works`)
            };
            return this.toPlainWorks(works);
        } catch (error: any) {
            logger.error('Error en getWorks:', error.message);
            throw error;
        }
    }
    async getWorksPaginated(
        cmp_uuid: string,
        wrk_dateFrom: Date | undefined,
        wrk_dateTo: Date | undefined,
        wrk_fullname: string | undefined,
        wrks_uuid: string | undefined,
        field_order: string | undefined,
        wrk_orderby: string | undefined,
        pagination: PaginationOptions
    ): Promise<PaginatedResult<WorkEntity>> {
        try {
            const where = this.buildWorksWhere(cmp_uuid, wrk_dateFrom, wrk_dateTo, wrk_fullname, wrks_uuid);
            return await this.paginateWorkIdsAndHydrate({
                cmp_uuid,
                where,
                filterInclude: this.buildFilterIncludes(),
                hydrateInclude: this.buildStandardWorkIncludes(),
                field_order,
                wrk_orderby,
                pagination
            });
        } catch (error: any) {
            logger.error('Error en getWorksPaginated:', error.message);
            throw error;
        }
    }
    async findWorkById(cmp_uuid: string, wrk_uuid: string): Promise<WorkEntity | null> {
        try {
            const work = await SequelizeWork.findOne({ 
                where: { 
                    cmp_uuid: cmp_uuid ?? null,
                    wrk_uuid: wrk_uuid ?? null
                },
                include: [
                    {
                        as: 'adr',
                        model: SequelizeAddress,
                        include: [
                            { 
                                as: 'cus', 
                                model: SequelizeCustomer,
                                include: [
                                    {
                                        as: 'customerRoutes',
                                        model: SequelizeCustomerRoute,
                                        where: { cusrou_active: true },
                                        required: false,
                                        include: [
                                            {
                                                as: 'rou',
                                                model: SequelizeRoute
                                            }
                                        ]
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        as: 'wrks',
                        model: SequelizeWorkState
                    },
                    {
                        as: 'wrk_user',
                        model: SequelizeUser
                    },
                    {
                        as: 'wrk_operator1',
                        model: SequelizeUser
                    },
                    {
                        as: 'wrk_operator2',
                        model: SequelizeUser
                    },
                    {
                        as: 'wrk_operator3',
                        model: SequelizeUser
                    },
                    {
                        as: 'wrk_operator4',
                        model: SequelizeUser
                    },
                    {
                        as: 'mitm',
                        model: SequelizeModelItem,
                        include: [
                            { 
                                as: 'detailModelItems', 
                                model: SequelizeDetailModelItem
                            }
                        ] 
                    },
                    { 
                        as: "workDetails",
                        model: SequelizeWorkDetail,
                        include: [
                            { 
                                as: 'dtp', 
                                model: SequelizeDataType
                            }
                        ] 
                    },
                    { 
                        as: "workAttachments",
                        model: SequelizeWorkAttachment
                    }
                ],
                order: [
                    [Sequelize.col('workDetails.wrkd_order'), 'ASC'], // Ordenar usando Sequelize.col
                ]
            });
            if(!work) {
                throw new Error(`No hay work con el Id: ${cmp_uuid}`);
            };
            return this.toPlainWork(work);
        } catch (error: any) {
            logger.error('Error en findWorkById:', error.message);
            throw error;
        }
    }
    async createWork(work: WorkEntity, options?: { transaction?: any }): Promise<WorkEntity | null> {
        try {
            let { cmp_uuid, wrk_uuid, adr_uuid, wrk_description, wrk_workdate, wrk_workdateinit, wrk_workdatefinish, wrks_uuid, wrk_user_uuid, wrk_operator_uuid1, wrk_operator_uuid2, wrk_operator_uuid3, wrk_operator_uuid4, wrk_customer, wrk_address, wrk_lat, wrk_lng, wrk_phone, wrk_route, twrk_uuid, itm_uuid, cmpitm_uuid, mitm_uuid, wrk_order, wrk_defaultroute, wrk_createdat, wrk_updatedat } = work

            if (!wrk_order || wrk_order === 0) {
                const startOfDay = new Date(wrk_workdate);
                startOfDay.setUTCHours(0, 0, 0, 0);
                const endOfDay = new Date(wrk_workdate);
                endOfDay.setUTCHours(23, 59, 59, 999);

                const maxOrder = await SequelizeWork.max('wrk_order', {
                    where: {
                        cmp_uuid,
                        wrk_workdate: {
                            [Op.between]: [startOfDay, endOfDay]
                        }
                    },
                    transaction: options?.transaction
                });
                wrk_order = (maxOrder as number || 0) + 1;
            }

            const result = await SequelizeWork.create(
                { cmp_uuid, wrk_uuid, adr_uuid, wrk_description, wrk_workdate, wrk_workdateinit, wrk_workdatefinish, wrks_uuid, wrk_user_uuid, wrk_operator_uuid1, wrk_operator_uuid2, wrk_operator_uuid3, wrk_operator_uuid4, wrk_customer, wrk_address, wrk_lat, wrk_lng, wrk_phone, wrk_route, twrk_uuid, itm_uuid, cmpitm_uuid, mitm_uuid, wrk_order, wrk_defaultroute, wrk_createdat, wrk_updatedat },
                { transaction: options?.transaction }
            );
            if(!result) {
                throw new Error(`No se ha agregado el work`);
            }
            
            // Insert initial history state record
            await SequelizeWorkHistory.create({
                cmp_uuid: result.cmp_uuid,
                wrk_uuid: result.wrk_uuid,
                wrkh_uuid: uuid(),
                wrks_uuid: result.wrks_uuid,
                usr_uuid: result.wrk_user_uuid,
                wrkh_comment: 'Estado inicial: Trabajo creado',
                wrkh_olddate: null,
                wrkh_newdate: result.wrk_workdate,
                wrkh_oldroute: null,
                wrkh_newroute: result.wrk_route,
                wrkh_createdat: result.wrk_createdat || new Date()
            }, { transaction: options?.transaction });

            let newWork = result.dataValues as SequelizeWork
            return newWork;
        } catch (error: any) {
            logger.error('Error en createWork:', error.message);
            throw error;
        }
    }
    async updateWork(cmp_uuid: string, wrk_uuid: string, work: WorkUpdateData, options?: { transaction?: any }): Promise<WorkEntity | null> {
        try {
            // Fetch current work state to check if it changed
            const existingWork = await SequelizeWork.findOne({
                where: { cmp_uuid, wrk_uuid },
                transaction: options?.transaction
            });

            const updatePayload: Record<string, any> = {
                wrk_description: work.wrk_description,
                wrk_workdate: work.wrk_workdate,
                wrk_workdateinit: work.wrk_workdateinit,
                wrk_workdatefinish: work.wrk_workdatefinish,
                wrks_uuid: work.wrks_uuid,
                wrk_user_uuid: work.wrk_user_uuid,
                wrk_operator_uuid1: work.wrk_operator_uuid1,
                wrk_operator_uuid2: work.wrk_operator_uuid2,
                wrk_operator_uuid3: work.wrk_operator_uuid3,
                wrk_operator_uuid4: work.wrk_operator_uuid4,
                wrk_customer: work.wrk_customer,
                wrk_address: work.wrk_address,
                wrk_lat: work.wrk_lat,
                wrk_lng: work.wrk_lng,
                wrk_phone: work.wrk_phone,
                wrk_route: work.wrk_route,
                twrk_uuid: work.twrk_uuid,
                itm_uuid: work.itm_uuid,
                cmpitm_uuid: work.cmpitm_uuid,
                mitm_uuid: work.mitm_uuid,
                wrk_order: work.wrk_order,
                wrk_defaultroute: work.wrk_defaultroute,
            };

            if (work.adr_uuid !== undefined) {
                updatePayload.adr_uuid = work.adr_uuid;
            }

            const [updatedCount, [updatedWork]] = await SequelizeWork.update(
                updatePayload,
                { 
                    where: { cmp_uuid, wrk_uuid },
                    returning: true, // necesario en PostgreSQL
                    transaction: options?.transaction
                }
            );
            if (updatedCount === 0) {
                throw new Error(`No se ha actualizado el work`);
            };

            // If the status, date, or route has changed OR a comment is provided, insert a history record
            const formatDateStr = (d: any) => {
                if (!d) return null;
                const dateObj = new Date(d);
                if (isNaN(dateObj.getTime())) return null;
                return dateObj.toISOString().split('T')[0];
            };
            const oldDateStr = existingWork ? formatDateStr(existingWork.wrk_workdate) : null;
            const newDateStr = formatDateStr(work.wrk_workdate);
            const dateChanged = existingWork && newDateStr !== null && oldDateStr !== newDateStr;
            const routeChanged = existingWork && work.wrk_route !== undefined && existingWork.wrk_route !== work.wrk_route;
            const statusChanged = existingWork && work.wrks_uuid && existingWork.wrks_uuid !== work.wrks_uuid;

            if (existingWork && (statusChanged || dateChanged || routeChanged || work.wrkh_comment)) {
                let comment = work.wrkh_comment;
                if (!comment) {
                    if (dateChanged && routeChanged) {
                        comment = `Trabajo reprogramado: fecha cambiada de ${oldDateStr} a ${newDateStr} y recorrido de ${existingWork.wrk_route || 'Sin Recorrido'} a ${work.wrk_route || 'Sin Recorrido'}`;
                    } else if (dateChanged) {
                        comment = `Trabajo reprogramado: fecha cambiada de ${oldDateStr} a ${newDateStr}`;
                    } else if (routeChanged) {
                        comment = `Trabajo reprogramado: recorrido cambiado de ${existingWork.wrk_route || 'Sin Recorrido'} a ${work.wrk_route || 'Sin Recorrido'}`;
                    } else {
                        comment = 'Estado del trabajo actualizado';
                    }
                }

                await SequelizeWorkHistory.create({
                    cmp_uuid: cmp_uuid,
                    wrk_uuid: wrk_uuid,
                    wrkh_uuid: uuid(),
                    wrks_uuid: work.wrks_uuid || existingWork.wrks_uuid,
                    usr_uuid: work.wrk_user_uuid || existingWork.wrk_user_uuid,
                    wrkh_comment: comment,
                    wrkh_olddate: existingWork.wrk_workdate,
                    wrkh_newdate: work.wrk_workdate || existingWork.wrk_workdate,
                    wrkh_oldroute: existingWork.wrk_route,
                    wrkh_newroute: work.wrk_route !== undefined ? work.wrk_route : existingWork.wrk_route,
                    wrkh_createdat: new Date()
                }, { transaction: options?.transaction });
            }

            return updatedWork.get({ plain: true }) as WorkEntity;
        } catch (error: any) {
            logger.error('Error en updateWork:', error.message);
            throw error;
        }
    }
    async deleteWork(cmp_uuid: string, wrk_uuid: string, options?: { transaction?: any }): Promise<WorkEntity | null> {
        try {
            const work = await this.findWorkById(cmp_uuid, wrk_uuid);
            const result = await SequelizeWork.destroy({
                where: { cmp_uuid, wrk_uuid },
                transaction: options?.transaction
            });
            if(!result) {
                throw new Error(`No se ha eliminado el work`);
            };
            return work;
        } catch (error: any) {
            if (error.name === 'SequelizeForeignKeyConstraintError') {
                throw new Error(DbErrorHandler.handle(error));
            }

            logger.error('Error en deleteWork:', error.message);
            throw error;
        }
    }
    async existWork(cmp_uuid: string, wrk_uuid: string): Promise<WorkEntity | null> {
        try {
            const work = await SequelizeWork.findOne({ 
                where: { 
                    cmp_uuid: cmp_uuid ?? null,
                    wrk_uuid: wrk_uuid ?? null
                } 
            });
            return work;
        } catch (error: any) {
            logger.error('Error en existWork:', error.message);
            throw error;
        }
    }
    private buildPendingWorksWhere(
        cmp_uuid: string,
        wrks_uuid: string | undefined,
        wrk_route: string | undefined
    ): any {
        const where: any = {
            cmp_uuid: cmp_uuid ?? null
        };

        const andConditions: any[] = [ACTIVE_CUSTOMER_OR_EVENTUAL_CONDITION];

        if (wrks_uuid) {
            andConditions.push({ wrks_uuid: wrks_uuid });
        }

        if (wrk_route) {
            andConditions.push({ wrk_route: wrk_route });
        }

        if (andConditions.length > 0) {
            where[Op.and] = andConditions;
        }

        return where;
    }

    async getPendingWorks(cmp_uuid: string, wrks_uuid: string | undefined, wrk_route: string | undefined, field_order: string | undefined, wrk_orderby: string | undefined): Promise<WorkEntity[] | null> {
        try {
            const where = this.buildPendingWorksWhere(cmp_uuid, wrks_uuid, wrk_route);

            const works = await SequelizeWork.findAll({ 
                where,
                include: this.buildStandardWorkIncludes(),
                order: [
                    this.buildRelationPrimaryOrder(field_order, wrk_orderby)
                ]
            });
            return this.toPlainWorks(works);
        } catch (error: any) {
            logger.error('Error en getPendingWorks:', error.message);
            throw error;
        }
    }

    async getPendingWorksPaginated(
        cmp_uuid: string,
        wrks_uuid: string | undefined,
        wrk_route: string | undefined,
        field_order: string | undefined,
        wrk_orderby: string | undefined,
        pagination: PaginationOptions
    ): Promise<PaginatedResult<WorkEntity>> {
        try {
            const where = this.buildPendingWorksWhere(cmp_uuid, wrks_uuid, wrk_route);
            return await this.paginateWorkIdsAndHydrate({
                cmp_uuid,
                where,
                filterInclude: this.buildFilterIncludes(),
                hydrateInclude: this.buildStandardWorkIncludes(),
                field_order,
                wrk_orderby,
                pagination
            });
        } catch (error: any) {
            logger.error('Error en getPendingWorksPaginated:', error.message);
            throw error;
        }
    }

    private buildWorksSchedulerQuery(
        cmp_uuid: string,
        wrk_dateFrom: Date | undefined,
        wrk_dateTo: Date | undefined,
        wrks_uuid: string | undefined,
        wrk_route: string | undefined
    ) {
        const where: any = {
            cmp_uuid: cmp_uuid ?? null
        };

        const andConditions: any[] = [];

        if (wrk_dateFrom || wrk_dateTo) {
            const dateCondition: any = {};
            if (wrk_dateFrom) {
                const from = new Date(wrk_dateFrom);
                from.setHours(0, 0, 0, 0);
                dateCondition[Op.gte] = from;
            }
            if (wrk_dateTo) {
                const to = new Date(wrk_dateTo);
                to.setHours(23, 59, 59, 999);
                dateCondition[Op.lte] = to;
            }
            andConditions.push({ wrk_workdate: dateCondition });
        }

        if (wrks_uuid) {
            andConditions.push({ wrks_uuid: wrks_uuid });
        }

        if (wrk_route) {
            andConditions.push({ wrk_route: wrk_route });
        }

        if (andConditions.length > 0) {
            where[Op.and] = andConditions;
        }

        const include = [
            {
                as: 'wrks',
                model: SequelizeWorkState
            },
            {
                as: 'wrk_user',
                model: SequelizeUser
            },
            {
                as: 'wrk_operator1',
                model: SequelizeUser
            },
            {
                as: 'wrk_operator2',
                model: SequelizeUser
            },
            {
                as: 'wrk_operator3',
                model: SequelizeUser
            },
            {
                as: 'wrk_operator4',
                model: SequelizeUser
            },
            {
                as: 'mitm',
                model: SequelizeModelItem
            }
        ];

        return { where, include };
    }

    async getWorksScheduler(cmp_uuid: string, wrk_dateFrom: Date | undefined, wrk_dateTo: Date | undefined, wrks_uuid: string | undefined, wrk_route: string | undefined, field_order: string | undefined, wrk_orderby: string | undefined): Promise<WorkEntity[] | null> {
        try {
            const { where, include } = this.buildWorksSchedulerQuery(cmp_uuid, wrk_dateFrom, wrk_dateTo, wrks_uuid, wrk_route);

            const works = await SequelizeWork.findAll({ 
                where,
                include,
                order: [
                    buildSafeOrder(
                        field_order,
                        wrk_orderby,
                        ALLOWED_WORK_BASE_ORDER_COLUMNS,
                        'wrk_workdate',
                        'ASC',
                        WORK_BASE_ORDER_COLUMN_MAP
                    )
                ]
            });
            return this.toPlainWorks(works);
        } catch (error: any) {
            logger.error('Error en getWorkScheduler:', error.message);
            throw error;
        }
    }

    async getWorksSchedulerPaginated(
        cmp_uuid: string,
        wrk_dateFrom: Date | undefined,
        wrk_dateTo: Date | undefined,
        wrks_uuid: string | undefined,
        wrk_route: string | undefined,
        field_order: string | undefined,
        wrk_orderby: string | undefined,
        pagination: PaginationOptions
    ): Promise<PaginatedResult<WorkEntity>> {
        try {
            const { where, include } = this.buildWorksSchedulerQuery(cmp_uuid, wrk_dateFrom, wrk_dateTo, wrks_uuid, wrk_route);

            const { rows, count } = await SequelizeWork.findAndCountAll({
                where,
                include,
                order: [
                    buildSafeOrder(
                        field_order,
                        wrk_orderby,
                        ALLOWED_WORK_BASE_ORDER_COLUMNS,
                        'wrk_workdate',
                        'ASC',
                        WORK_BASE_ORDER_COLUMN_MAP
                    ),
                    [Sequelize.col('SequelizeWork.wrk_uuid'), 'ASC']
                ],
                limit: pagination.limit,
                offset: pagination.offset,
                distinct: true,
                col: 'wrk_uuid',
                subQuery: false
            });

            return { rows: this.toPlainWorks(rows), total: count };
        } catch (error: any) {
            logger.error('Error en getWorksSchedulerPaginated:', error.message);
            throw error;
        }
    }

    private buildWorksByAddressWhere(cmp_uuid: string, adr_uuid: string | undefined): any {
        const where: any = {
            cmp_uuid: cmp_uuid ?? null
        };

        const andConditions: any[] = [];

        if (adr_uuid) {
            const adrArray = adr_uuid.split(';').filter(id => id.trim() !== '');
            if (adrArray.length > 0) {
                andConditions.push({ adr_uuid: { [Op.in]: adrArray } });
            }
        }

        if (andConditions.length > 0) {
            where[Op.and] = andConditions;
        }

        return where;
    }

    async getWorksByAddress(cmp_uuid: string, cus_uuid: string | undefined, adr_uuid: string | undefined, field_order: string | undefined, wrk_orderby: string | undefined): Promise<WorkEntity[] | null> {
        try {
            const where = this.buildWorksByAddressWhere(cmp_uuid, adr_uuid);

            const works = await SequelizeWork.findAll({ 
                where,
                include: this.buildStandardWorkIncludes(),
                order: [
                    this.buildRelationPrimaryOrder(field_order, wrk_orderby)
                ]
            });
            return this.toPlainWorks(works);
        } catch (error: any) {
            logger.error('Error en getWorksByAddress:', error.message);
            throw error;
        }
    }

    async getWorksByAddressPaginated(
        cmp_uuid: string,
        cus_uuid: string | undefined,
        adr_uuid: string | undefined,
        field_order: string | undefined,
        wrk_orderby: string | undefined,
        pagination: PaginationOptions
    ): Promise<PaginatedResult<WorkEntity>> {
        try {
            const where = this.buildWorksByAddressWhere(cmp_uuid, adr_uuid);
            return await this.paginateWorkIdsAndHydrate({
                cmp_uuid,
                where,
                filterInclude: this.buildFilterIncludes(),
                hydrateInclude: this.buildStandardWorkIncludes(),
                field_order,
                wrk_orderby,
                pagination
            });
        } catch (error: any) {
            logger.error('Error en getWorksByAddressPaginated:', error.message);
            throw error;
        }
    }

    private buildPendingWorksByUserWhere(
        cmp_uuid: string,
        usr_uuid: string,
        wrks_uuid: string | undefined,
        wrk_route: string | undefined
    ): any {
        const where: any = {
            cmp_uuid: cmp_uuid ?? null,
            [Op.or]: [
                { wrk_operator_uuid1: usr_uuid },
                { wrk_operator_uuid2: usr_uuid },
                { wrk_operator_uuid3: usr_uuid },
                { wrk_operator_uuid4: usr_uuid }
            ]
        };

        const andConditions: any[] = [ACTIVE_CUSTOMER_OR_EVENTUAL_CONDITION];
        if (wrks_uuid) {
            andConditions.push({ wrks_uuid: wrks_uuid });
        }
        if (wrk_route) {
            andConditions.push({ wrk_route: wrk_route });
        }

        if (andConditions.length > 0) {
            where[Op.and] = andConditions;
        }

        return where;
    }

    private buildPendingWorksByUserIncludes(): any[] {
        return [
            {
                as: 'adr',
                model: SequelizeAddress,
                required: false,
                include: [
                    {
                        as: 'cus',
                        model: SequelizeCustomer,
                        required: false,
                        include: [
                            {
                                as: 'customerRoutes',
                                model: SequelizeCustomerRoute,
                                where: { cusrou_active: true },
                                required: false,
                                include: [
                                    {
                                        as: 'rou',
                                        model: SequelizeRoute
                                    }
                                ]
                            }
                        ]
                    }
                ]
            },
            {
                as: 'wrks',
                model: SequelizeWorkState
            },
            {
                as: 'wrk_user',
                model: SequelizeUser
            },
            {
                as: 'wrk_operator1',
                model: SequelizeUser
            },
            {
                as: 'wrk_operator2',
                model: SequelizeUser
            },
            {
                as: 'wrk_operator3',
                model: SequelizeUser
            },
            {
                as: 'wrk_operator4',
                model: SequelizeUser
            },
            {
                as: 'mitm',
                model: SequelizeModelItem,
                include: [
                    {
                        as: 'detailModelItems',
                        model: SequelizeDetailModelItem
                    }
                ]
            },
            {
                as: "workDetails",
                model: SequelizeWorkDetail,
                include: [
                    {
                        as: 'dtp',
                        model: SequelizeDataType
                    }
                ]
            },
            {
                as: "workAttachments",
                model: SequelizeWorkAttachment
            }
        ];
    }

    async getPendingWorksByUser(
        cmp_uuid: string,
        usr_uuid: string,
        wrks_uuid: string | undefined,
        wrk_route: string | undefined,
        field_order: string | undefined,
        wrk_orderby: string | undefined
    ): Promise<WorkEntity[] | null> {
        try {
            const where = this.buildPendingWorksByUserWhere(cmp_uuid, usr_uuid, wrks_uuid, wrk_route);

            const works = await SequelizeWork.findAll({
                where,
                include: this.buildPendingWorksByUserIncludes(),
                order: [
                    this.buildRelationPrimaryOrder(field_order, wrk_orderby),
                    [Sequelize.col('workDetails.wrkd_order'), 'ASC']
                ]
            });

            return this.toPlainWorks(works);
        } catch (error: any) {
            logger.error('Error en getPendingWorksByUser:', error.message);
            throw error;
        }
    }

    async getPendingWorksByUserPaginated(
        cmp_uuid: string,
        usr_uuid: string,
        wrks_uuid: string | undefined,
        wrk_route: string | undefined,
        field_order: string | undefined,
        wrk_orderby: string | undefined,
        pagination: PaginationOptions
    ): Promise<PaginatedResult<WorkEntity>> {
        try {
            const where = this.buildPendingWorksByUserWhere(cmp_uuid, usr_uuid, wrks_uuid, wrk_route);
            return await this.paginateWorkIdsAndHydrate({
                cmp_uuid,
                where,
                filterInclude: this.buildFilterIncludes(),
                hydrateInclude: this.buildPendingWorksByUserIncludes(),
                field_order,
                wrk_orderby,
                pagination,
                hydrateOrder: [[Sequelize.col('workDetails.wrkd_order'), 'ASC']]
            });
        } catch (error: any) {
            logger.error('Error en getPendingWorksByUserPaginated:', error.message);
            throw error;
        }
    }

    async updateWorksOrder(cmp_uuid: string, orders: { wrk_uuid: string, wrk_order: number }[]): Promise<boolean> {
        const transaction = await SequelizeWork.sequelize!.transaction();
        try {
            for (const order of orders) {
                await SequelizeWork.update(
                    { wrk_order: order.wrk_order },
                    { 
                        where: { 
                            cmp_uuid,
                            wrk_uuid: order.wrk_uuid 
                        },
                        transaction 
                    }
                );
            }
            await transaction.commit();
            return true;
        } catch (error: any) {
            await transaction.rollback();
            logger.error('Error en updateWorksOrder:', error.message);
            throw error;
        }
    }
}