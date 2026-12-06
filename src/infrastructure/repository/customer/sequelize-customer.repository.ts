import { logger } from "../../utils/logger";
import { CustomerEntity, CustomerUpdateData } from "../../../domain/customer/customer.entity";
import { CustomerRepository } from "../../../domain/customer/customer.repository";
import { PaginatedResult, PaginationOptions } from "../../../domain/shared/pagination.types";
import { SequelizeCustomer } from "../../model/customer/customer.model";
import { Sequelize, Op } from "sequelize";
import type { OrderItem } from "sequelize";
import { DbErrorHandler } from '../../utils/db-error-handler';
import { SequelizeRoute } from "../../model/route/route.model";
import { SequelizeAddress } from "../../model/address/address.model";
import { SequelizeCustomerRoute } from "../../model/customer-route/customer-route.model";
import { buildSafeOrder, sanitizeSortDirection } from '../../utils/safe-order';

const ALLOWED_CUSTOMER_ORDER_COLUMNS = [
    'cus_uuid',
    'cus_fullname',
    'cus_email',
    'cus_phone',
    'cus_dateofbirth',
    'cus_order',
    'cus_active',
    'cus_createdat',
    'cus_updatedat',
] as const;

const CUSTOMER_ORDER_COLUMN_MAP: Readonly<Record<string, string>> = {
    cus_uuid: 'SequelizeCustomer.cus_uuid',
    cus_fullname: 'SequelizeCustomer.cus_fullname',
    cus_email: 'SequelizeCustomer.cus_email',
    cus_phone: 'SequelizeCustomer.cus_phone',
    cus_dateofbirth: 'SequelizeCustomer.cus_dateofbirth',
    cus_order: 'SequelizeCustomer.cus_order',
    cus_active: 'SequelizeCustomer.cus_active',
    cus_createdat: 'SequelizeCustomer.cus_createdat',
    cus_updatedat: 'SequelizeCustomer.cus_updatedat',
};

const CUSTOMER_ADDRESS_AGG_ATTRIBUTE: any = [
    Sequelize.fn(
        'STRING_AGG',
        Sequelize.fn(
            'NULLIF',
            Sequelize.fn(
                'ARRAY_TO_STRING',
                Sequelize.fn(
                    'ARRAY_REMOVE',
                    Sequelize.literal(`ARRAY[
                        NULLIF("adrs"."adr_address", ''),
                        NULLIF("adrs"."adr_city", ''),
                        NULLIF("adrs"."adr_province", ''),
                        NULLIF("adrs"."adr_postalcode", '')
                    ]::text[]`),
                    null
                ),
                ', '
            ),
            ''
        ),
        ' | '
    ),
    'cus_addresses'
];

const CUSTOMER_GROUP_COLUMNS = [
    'SequelizeCustomer.cmp_uuid',
    'SequelizeCustomer.cus_uuid',
    'SequelizeCustomer.cus_fullname',
    'SequelizeCustomer.cus_email',
    'SequelizeCustomer.cus_phone',
    'SequelizeCustomer.cus_dateofbirth',
    'SequelizeCustomer.rou_uuid',
    'SequelizeCustomer.pmt_uuid',
    'SequelizeCustomer.usr_uuid',
    'SequelizeCustomer.cus_subscriptionplanbycustomer',
    'SequelizeCustomer.subp_uuid',
    'SequelizeCustomer.cus_order',
    'SequelizeCustomer.cus_active',
    'SequelizeCustomer.cus_createdat',
    'SequelizeCustomer.cus_updatedat'
];

export class SequelizeRepository implements CustomerRepository {
    private buildBaseCustomerWhere(
        cmp_uuid: string,
        cus_fullname: string | undefined,
        cus_email: string | undefined
    ): any {
        const where: any = {
            cmp_uuid: cmp_uuid,
            cus_active: true
        };

        const orConditions: any[] = [];
        if (cus_fullname) {
            orConditions.push({ cus_fullname: { [Op.iLike]: `%${cus_fullname}%` } });
        }

        if (cus_email) {
            orConditions.push({ cus_email: { [Op.iLike]: `%${cus_email}%` } });
        }

        if (orConditions.length > 0) {
            where[Op.and] = {
                [Op.or]: orConditions
            };
        }

        return where;
    }

    private mapCustomerWithRoutes(
        customer: SequelizeCustomer,
        allRelations: SequelizeCustomerRoute[],
        allRoutes: SequelizeRoute[],
        rou_uuid: string | undefined
    ): CustomerEntity {
        const customerPlain = customer.get({ plain: true }) as any;
        const myRelations = allRelations.filter(rel => rel.cus_uuid === customerPlain.cus_uuid);
        const myRoutes = allRoutes.filter(r => myRelations.some(rel => rel.rou_uuid === r.rou_uuid));
        const activeRelation = rou_uuid ? myRelations.find(rel => rel.rou_uuid === rou_uuid) : null;

        return {
            cmp_uuid: customerPlain.cmp_uuid,
            cus_uuid: customerPlain.cus_uuid,
            cus_fullname: customerPlain.cus_fullname,
            cus_email: customerPlain.cus_email,
            cus_phone: customerPlain.cus_phone,
            cus_dateofbirth: customerPlain.cus_dateofbirth,
            cus_addresses: customerPlain.cus_addresses ?? undefined,
            rou_uuid: customerPlain.rou_uuid,
            rou_uuids: myRelations.map(rel => rel.rou_uuid),
            routes: myRoutes.map(r => r.get({ plain: true })),
            rou: customerPlain.rou || (myRoutes[0] ? myRoutes[0].get({ plain: true }) : undefined),
            pmt_uuid: customerPlain.pmt_uuid,
            usr_uuid: customerPlain.usr_uuid,
            cus_subscriptionplanbycustomer: customerPlain.cus_subscriptionplanbycustomer,
            subp_uuid: customerPlain.subp_uuid,
            subp: customerPlain.subp,
            cus_order: (activeRelation ? activeRelation.cusrou_order : customerPlain.cus_order) || 0,
            cus_active: customerPlain.cus_active,
            cus_createdat: customerPlain.cus_createdat,
            cus_updatedat: customerPlain.cus_updatedat
        };
    }

    async getCustomers(cmp_uuid: string, cus_fullname: string | undefined, cus_email: string | undefined, rou_uuid: string | undefined, field_order: string | undefined, cus_orderby: string | undefined): Promise<CustomerEntity[] | null> {
        try {
            const where = this.buildBaseCustomerWhere(cmp_uuid, cus_fullname, cus_email);

            // Filtrado por recorrido (Many-to-Many)
            if (rou_uuid) {
                const customerRoutes = await SequelizeCustomerRoute.findAll({
                    where: { cmp_uuid, rou_uuid },
                    attributes: ['cus_uuid']
                });
                const cusUuids = customerRoutes.map(cr => cr.cus_uuid);
                where.cus_uuid = { [Op.in]: cusUuids };
            }
            
            const customersDb = await SequelizeCustomer.findAll({
                where,
                attributes: {
                    include: [CUSTOMER_ADDRESS_AGG_ATTRIBUTE]
                },
                include: [
                    {
                        as: 'adrs',
                        model: SequelizeAddress,
                        attributes: []
                    }
                ],
                group: CUSTOMER_GROUP_COLUMNS,
                order: [
                    buildSafeOrder(
                        field_order && field_order !== 'rou_order' ? field_order : undefined,
                        cus_orderby,
                        ALLOWED_CUSTOMER_ORDER_COLUMNS,
                        'cus_fullname',
                        'ASC',
                        CUSTOMER_ORDER_COLUMN_MAP
                    )
                ]
            });
            if(!customersDb) {
                throw new Error(`No hay customers`)
            };

            // Traer todas las relaciones de recorridos y recorridos de esta empresa para mapearlas (evita N+1)
            const allRelations = await SequelizeCustomerRoute.findAll({
                where: { cmp_uuid }
            });
            const allRoutes = await SequelizeRoute.findAll({
                where: { cmp_uuid }
            });

            const customers: CustomerEntity[] = customersDb.map(customer =>
                this.mapCustomerWithRoutes(customer, allRelations, allRoutes, rou_uuid)
            );

            const safeDirection = sanitizeSortDirection(cus_orderby, 'ASC');
            if (field_order === 'rou_order') {
                customers.sort((a: any, b: any) => {
                    const orderA = a.rou?.rou_order ?? 999999;
                    const orderB = b.rou?.rou_order ?? 999999;
                    if (safeDirection === 'DESC') {
                        return orderB - orderA;
                    }
                    return orderA - orderB;
                });
            } else if (field_order === 'cus_order') {
                customers.sort((a: any, b: any) => {
                    const orderA = a.cus_order ?? 999999;
                    const orderB = b.cus_order ?? 999999;
                    if (safeDirection === 'DESC') {
                        return orderB - orderA;
                    }
                    return orderA - orderB;
                });
            }

            return customers;
        } catch (error: any) {
            logger.error('Error en getCustomers:', error.message);
            throw error;
        }
    }

    async getCustomersPaginated(
        cmp_uuid: string,
        cus_fullname: string | undefined,
        cus_email: string | undefined,
        rou_uuid: string | undefined,
        field_order: string | undefined,
        cus_orderby: string | undefined,
        pagination: PaginationOptions
    ): Promise<PaginatedResult<CustomerEntity>> {
        try {
            const where = this.buildBaseCustomerWhere(cmp_uuid, cus_fullname, cus_email);
            const safeDirection = sanitizeSortDirection(cus_orderby, 'ASC');
            const trimmedField = field_order?.trim();

            const filterInclude: any[] = rou_uuid
                ? [
                    {
                        as: 'customerRoutes',
                        model: SequelizeCustomerRoute,
                        attributes: [],
                        where: { cmp_uuid, rou_uuid },
                        required: true
                    }
                ]
                : [];

            let primaryOrder: OrderItem;
            if (trimmedField === 'rou_order') {
                primaryOrder = [
                    Sequelize.literal(
                        `COALESCE(
                            (SELECT "r"."rou_order" FROM "rou_routes" AS "r" WHERE "r"."cmp_uuid" = "SequelizeCustomer"."cmp_uuid" AND "r"."rou_uuid" = "SequelizeCustomer"."rou_uuid" LIMIT 1),
                            (SELECT MIN("r"."rou_order") FROM "cusrou_customerroutes" AS "cr" INNER JOIN "rou_routes" AS "r" ON "r"."cmp_uuid" = "cr"."cmp_uuid" AND "r"."rou_uuid" = "cr"."rou_uuid" WHERE "cr"."cmp_uuid" = "SequelizeCustomer"."cmp_uuid" AND "cr"."cus_uuid" = "SequelizeCustomer"."cus_uuid"),
                            999999
                        )`
                    ),
                    safeDirection
                ];
            } else if (trimmedField === 'cus_order' && rou_uuid) {
                primaryOrder = [
                    Sequelize.literal('COALESCE("customerRoutes"."cusrou_order", "SequelizeCustomer"."cus_order", 0)'),
                    safeDirection
                ];
            } else {
                primaryOrder = buildSafeOrder(
                    trimmedField,
                    cus_orderby,
                    ALLOWED_CUSTOMER_ORDER_COLUMNS,
                    'cus_fullname',
                    'ASC',
                    CUSTOMER_ORDER_COLUMN_MAP
                );
            }

            const [total, idRows] = await Promise.all([
                SequelizeCustomer.count({
                    where,
                    include: filterInclude,
                    distinct: true,
                    col: 'cus_uuid'
                }),
                SequelizeCustomer.findAll({
                    attributes: ['cus_uuid'],
                    where,
                    include: filterInclude,
                    order: [
                        primaryOrder,
                        [Sequelize.col('SequelizeCustomer.cus_uuid'), 'ASC']
                    ],
                    limit: pagination.limit,
                    offset: pagination.offset,
                    subQuery: false,
                    raw: true
                })
            ]);

            const pageCusUuids = idRows.map((row: any) => row.cus_uuid);
            if (pageCusUuids.length === 0) {
                return { rows: [], total };
            }

            const [customersDb, pageRelations] = await Promise.all([
                SequelizeCustomer.findAll({
                    where: {
                        cmp_uuid,
                        cus_uuid: { [Op.in]: pageCusUuids }
                    },
                    attributes: {
                        include: [CUSTOMER_ADDRESS_AGG_ATTRIBUTE]
                    },
                    include: [
                        {
                            as: 'adrs',
                            model: SequelizeAddress,
                            attributes: []
                        }
                    ],
                    group: CUSTOMER_GROUP_COLUMNS
                }),
                SequelizeCustomerRoute.findAll({
                    where: {
                        cmp_uuid,
                        cus_uuid: { [Op.in]: pageCusUuids }
                    }
                })
            ]);

            const distinctRouteUuids = Array.from(
                new Set(pageRelations.map(rel => rel.rou_uuid).filter((id): id is string => Boolean(id)))
            );

            const pageRoutes = distinctRouteUuids.length > 0
                ? await SequelizeRoute.findAll({
                    where: {
                        cmp_uuid,
                        rou_uuid: { [Op.in]: distinctRouteUuids }
                    }
                })
                : [];

            const orderMap = new Map<string, number>();
            pageCusUuids.forEach((id, idx) => orderMap.set(id, idx));

            const rows: CustomerEntity[] = customersDb
                .map(customer => this.mapCustomerWithRoutes(customer, pageRelations, pageRoutes, rou_uuid))
                .sort((a, b) => (orderMap.get(a.cus_uuid) ?? 0) - (orderMap.get(b.cus_uuid) ?? 0));

            return { rows, total };
        } catch (error: any) {
            logger.error('Error en getCustomersPaginated:', error.message);
            throw error;
        }
    }
    async findCustomerById(cmp_uuid: string, cus_uuid: string): Promise<CustomerEntity | null> {
        try {
            const customer = await SequelizeCustomer.findOne({ 
                where: { 
                    cmp_uuid: cmp_uuid ?? null,
                    cus_uuid: cus_uuid ?? null
                } 
            });
            if(!customer) {
                throw new Error(`No hay customer con el Id: ${cmp_uuid}, ${cus_uuid}`);
            };

            const customerData = customer.dataValues;

            // Cargar los recorridos asociados
            const relations = await SequelizeCustomerRoute.findAll({
                where: { cmp_uuid, cus_uuid }
            });
            customerData.rou_uuids = relations.map(rel => rel.rou_uuid);

            if (customerData.rou_uuids.length > 0) {
                const associatedRoutes = await SequelizeRoute.findAll({
                    where: {
                        cmp_uuid,
                        rou_uuid: { [Op.in]: customerData.rou_uuids }
                    }
                });
                customerData.routes = associatedRoutes.map(r => r.get({ plain: true }));
            } else {
                customerData.routes = [];
            }

            return customerData;
        } catch (error: any) {
            logger.error('Error en findCustomerById:', error.message);
            throw error;
        }
    }
    async createCustomer(customer: CustomerEntity): Promise<CustomerEntity | null> {
        try {
            let { cmp_uuid, cus_uuid, cus_fullname, cus_email, cus_phone, cus_dateofbirth, rou_uuid, pmt_uuid, usr_uuid, cus_subscriptionplanbycustomer, subp_uuid, cus_order, cus_active, cus_createdat, cus_updatedat } = customer
            const result = await SequelizeCustomer.create({ cmp_uuid, cus_uuid, cus_fullname, cus_email, cus_phone, cus_dateofbirth, rou_uuid, pmt_uuid, usr_uuid, cus_subscriptionplanbycustomer, subp_uuid, cus_order, cus_active, cus_createdat, cus_updatedat });
            if(!result) {
                throw new Error(`No se ha agregado el customer`);
            }
            let newCustomer = result.dataValues as SequelizeCustomer;

            // Guardar relaciones de múltiples recorridos
            if (customer.rou_uuids && customer.rou_uuids.length > 0) {
                const routeRelations = customer.rou_uuids.map(rUuid => ({
                    cmp_uuid: cmp_uuid,
                    cus_uuid: newCustomer.cus_uuid,
                    rou_uuid: rUuid,
                    cusrou_active: true
                }));
                await SequelizeCustomerRoute.bulkCreate(routeRelations);
            }

            return newCustomer;
        } catch (error: any) {
            logger.error('Error en createCustomer:', error.message);
            throw error;
        }
    }
    async updateCustomer(cmp_uuid: string, cus_uuid: string, customer: CustomerUpdateData): Promise<CustomerEntity | null> {
        try {
            const [updatedCount, [UpdatedCustomer]] = await SequelizeCustomer.update(
                { 
                    cus_fullname: customer.cus_fullname,
                    cus_email: customer.cus_email,
                    cus_phone: customer.cus_phone,
                    cus_dateofbirth: customer.cus_dateofbirth,
                    rou_uuid: customer.rou_uuid,
                    pmt_uuid: customer.pmt_uuid,
                    usr_uuid: customer.usr_uuid,
                    cus_subscriptionplanbycustomer: customer.cus_subscriptionplanbycustomer,
                    subp_uuid: customer.subp_uuid,
                    cus_order: customer.cus_order,
                    cus_active: customer.cus_active,
                },
                { 
                    where: { cmp_uuid, cus_uuid },
                    returning: true, // necesario en PostgreSQL
                }
            );
            if (updatedCount === 0) {
                throw new Error(`No se ha actualizado el customer`);
            };

            // Sincronizar tabla intermedia de recorridos
            await SequelizeCustomerRoute.destroy({
                where: { cmp_uuid, cus_uuid }
            });

            if (customer.rou_uuids && customer.rou_uuids.length > 0) {
                const routeRelations = customer.rou_uuids.map(rUuid => ({
                    cmp_uuid,
                    cus_uuid,
                    rou_uuid: rUuid,
                    cusrou_active: true
                }));
                await SequelizeCustomerRoute.bulkCreate(routeRelations);
            }

            const updatedCustomerData = UpdatedCustomer.get({ plain: true }) as CustomerEntity;
            updatedCustomerData.rou_uuids = customer.rou_uuids || [];
            return updatedCustomerData;
        } catch (error: any) {
            logger.error('Error en updateCustomer:', error.message);
            throw error;
        }
    }
    async deleteCustomer(cmp_uuid: string, cus_uuid: string): Promise<CustomerEntity | null> {
        try {
            const customer = await this.findCustomerById(cmp_uuid, cus_uuid);

            // Eliminar relaciones de la tabla intermedia
            await SequelizeCustomerRoute.destroy({ where: { cmp_uuid, cus_uuid } });

            const result = await SequelizeCustomer.destroy({ where: { cmp_uuid, cus_uuid } });
            if(!result) {
                throw new Error(`No se ha eliminado el customer`);
            };
            return customer;
        } catch (error: any) {
            if (error.name === 'SequelizeForeignKeyConstraintError') {
                throw new Error(DbErrorHandler.handle(error));
            }

            logger.error('Error en deleteCustomer:', error.message);
            throw error;
        }
    }
    async softDeleteCustomer(cmp_uuid: string, cus_uuid: string): Promise<CustomerEntity | null> {
        try {
            const customer = await this.findCustomerById(cmp_uuid, cus_uuid);
            if (!customer) return null;

            const [updatedCount] = await SequelizeCustomer.update(
                { cus_active: false },
                { where: { cmp_uuid, cus_uuid } }
            );
            if (updatedCount === 0) {
                throw new Error(`No se ha desactivado el customer`);
            }
            customer.cus_active = false;
            return customer;
        } catch (error: any) {
            logger.error('Error en softDeleteCustomer:', error.message);
            throw error;
        }
    }
    async findCustomerByName(cmp_uuid: string, cus_uuid: string, excludeUuid?: string): Promise<CustomerEntity | null> {
        try {
            const whereCondition: any = { 
                cmp_uuid: cmp_uuid ?? null,
                cus_uuid: cus_uuid ?? null
             };
            if (excludeUuid) {
                whereCondition.itm_uuid = { [Op.ne]: excludeUuid };
            }
            const customer = await SequelizeCustomer.findOne({ 
                where: whereCondition
            });
            return customer;
        } catch (error: any) {
            logger.error('Error en findCustomerByName:', error.message);
            throw error;
        }
    }
    
    async findCustomerByUserId(cmp_uuid: string, usr_uuid: string): Promise<CustomerEntity | null> {
        try {
            const customer = await SequelizeCustomer.findOne({ 
                where: { 
                    cmp_uuid: cmp_uuid ?? null,
                    usr_uuid: usr_uuid ?? null
                } 
            });
            if (!customer) return null;

            const customerData = customer.dataValues;

            // Cargar recorridos
            const relations = await SequelizeCustomerRoute.findAll({
                where: { cmp_uuid, cus_uuid: customerData.cus_uuid }
            });
            customerData.rou_uuids = relations.map(rel => rel.rou_uuid);

            if (customerData.rou_uuids.length > 0) {
                const associatedRoutes = await SequelizeRoute.findAll({
                    where: {
                        cmp_uuid,
                        rou_uuid: { [Op.in]: customerData.rou_uuids }
                    }
                });
                customerData.routes = associatedRoutes.map(r => r.get({ plain: true }));
            } else {
                customerData.routes = [];
            }

            return customerData;
        } catch (error: any) {
            logger.error('Error en findCustomerByUserId:', error.message);
            throw error;
        }
    }

    async updateCustomersOrder(cmp_uuid: string, rou_uuid: string, orders: { cus_uuid: string, cus_order: number }[]): Promise<boolean> {
        const transaction = await SequelizeCustomerRoute.sequelize!.transaction();
        try {
            for (const order of orders) {
                await SequelizeCustomerRoute.update(
                    { cusrou_order: order.cus_order },
                    { 
                        where: { 
                            cmp_uuid,
                            rou_uuid,
                            cus_uuid: order.cus_uuid 
                        },
                        transaction 
                    }
                );
            }
            await transaction.commit();
            return true;
        } catch (error: any) {
            await transaction.rollback();
            logger.error('Error en updateCustomersOrder:', error.message);
            throw error;
        }
    }
}