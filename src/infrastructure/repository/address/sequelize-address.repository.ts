import { logger } from "../../utils/logger";
import { AddressEntity, AddressUpdateData } from "../../../domain/address/address.entity";
import { PaginatedResult, PaginationOptions } from "../../../domain/shared/pagination.types";
import { Op } from "sequelize";
import { DbErrorHandler } from '../../utils/db-error-handler';
import { AddressRepository } from "../../../domain/address/address.repository";
import { SequelizeAddress } from "../../model/address/address.model";
import { SequelizeCustomer } from "../../model/customer/customer.model";
import { SequelizeRoute } from "../../model/route/route.model";
import { SequelizeCustomerRoute } from "../../model/customer-route/customer-route.model";

export class SequelizeRepository implements AddressRepository {
    async getAddresses(cmp_uuid: string, cus_uuid: string): Promise<AddressEntity[] | null> {
        try {
            let config = {
                where: {
                    cmp_uuid: cmp_uuid ?? null,
                    cus_uuid: cus_uuid ?? null
                }
            }
            const addresses = await SequelizeAddress.findAll(config);
            if (!addresses) {
                throw new Error(`No hay addresses`)
            };
            return addresses;
        } catch (error: any) {
            logger.error('Error en getAddresses:', error.message);
            throw error;
        }
    }
    async getAddressesPaginated(
        cmp_uuid: string,
        cus_uuid: string,
        pagination: PaginationOptions
    ): Promise<PaginatedResult<AddressEntity>> {
        try {
            const { rows, count } = await SequelizeAddress.findAndCountAll({
                where: {
                    cmp_uuid: cmp_uuid ?? null,
                    cus_uuid: cus_uuid ?? null
                },
                order: [
                    ['adr_createdat', 'ASC'],
                    ['adr_uuid', 'ASC']
                ],
                limit: pagination.limit,
                offset: pagination.offset,
                distinct: true,
                col: 'adr_uuid'
            });
            return { rows, total: count };
        } catch (error: any) {
            logger.error('Error en getAddressesPaginated:', error.message);
            throw error;
        }
    }
    async findAddressById(cmp_uuid: string, cus_uuid: string, adr_uuid: string): Promise<AddressEntity | null> {
        try {
            const address = await SequelizeAddress.findOne({
                where: {
                    cmp_uuid: cmp_uuid ?? null,
                    cus_uuid: cus_uuid ?? null,
                    adr_uuid: adr_uuid ?? null
                },
                include: [
                    {
                        as: 'cus',
                        model: SequelizeCustomer
                    }
                ]
            });
            if (!address) {
                throw new Error(`No hay address con el Id: ${cmp_uuid}, ${adr_uuid}`);
            };
            return address.dataValues;
        } catch (error: any) {
            logger.error('Error en findAddressById:', error.message);
            throw error;
        }
    }
    async createAddress(address: AddressEntity): Promise<AddressEntity | null> {
        try {
            let { cmp_uuid, adr_uuid, cus_uuid, adr_address, adr_lat, adr_lng, adr_city, adr_province, adr_postalcode, adr_dimensions, subp_uuid, adr_active, adr_createdat, adr_updatedat } = address
            const result = await SequelizeAddress.create({ cmp_uuid, adr_uuid, cus_uuid, adr_address, adr_lat, adr_lng, adr_city, adr_province, adr_postalcode, adr_dimensions, subp_uuid, adr_active, adr_createdat, adr_updatedat });
            if (!result) {
                throw new Error(`No se ha agregado el address`);
            }
            let newAddress = result.dataValues as SequelizeAddress
            return newAddress;
        } catch (error: any) {
            logger.error('Error en createAddress:', error.message);
            throw error;
        }
    }
    async updateAddress(cmp_uuid: string, cus_uuid: string, adr_uuid: string, address: AddressUpdateData): Promise<AddressEntity | null> {
        try {
            const [updatedCount, [updatedAddress]] = await SequelizeAddress.update(
                {
                    adr_address: address.adr_address,
                    adr_lat: address.adr_lat,
                    adr_lng: address.adr_lng,
                    adr_city: address.adr_city,
                    adr_province: address.adr_province,
                    adr_postalcode: address.adr_postalcode,
                    adr_dimensions: address.adr_dimensions,
                    subp_uuid: address.subp_uuid,
                    adr_active: address.adr_active
                },
                {
                    where: { cmp_uuid, cus_uuid, adr_uuid },
                    returning: true, // necesario en PostgreSQL
                }
            );
            if (updatedCount === 0) {
                throw new Error(`No se ha actualizado el address`);
            };
            return updatedAddress.get({ plain: true }) as AddressEntity;
        } catch (error: any) {
            logger.error('Error en updateAddress:', error.message);
            throw error;
        }
    }
    async deleteAddress(cmp_uuid: string, cus_uuid: string, adr_uuid: string): Promise<AddressEntity | null> {
        try {
            const address = await this.findAddressById(cmp_uuid, cus_uuid, adr_uuid);
            const result = await SequelizeAddress.destroy({ where: { cmp_uuid, cus_uuid, adr_uuid } });
            if (!result) {
                throw new Error(`No se ha eliminado el address`);
            };
            return address;
        } catch (error: any) {
            if (error.name === 'SequelizeForeignKeyConstraintError') {
                throw new Error(DbErrorHandler.handle(error));
            }

            logger.error('Error en deleteAddress:', error.message);
            throw error;
        }
    }
    async findAddressByName(cmp_uuid: string, cus_uuid: string, excludeUuid?: string): Promise<AddressEntity | null> {
        try {
            const whereCondition: any = {
                cmp_uuid: cmp_uuid ?? null,
                cus_uuid: cus_uuid ?? null
            };
            if (excludeUuid) {
                whereCondition.adr_uuid = { [Op.ne]: excludeUuid };
            }
            const address = await SequelizeAddress.findOne({
                where: whereCondition
            });
            return address;
        } catch (error: any) {
            logger.error('Error en findAddressByName:', error.message);
            throw error;
        }
    }
    async getAddressesWithClient(cmp_uuid: string, rou_uuid: string): Promise<AddressEntity[] | null> {
        try {
            const customerRoutesWhere: any = {
                cusrou_active: true
            };
            if (rou_uuid) {
                customerRoutesWhere.rou_uuid = rou_uuid;
            }
            const addresses = await SequelizeAddress.findAll({
                where: {
                    cmp_uuid: cmp_uuid ?? null
                },
                include: [
                    {
                        as: 'cus',
                        model: SequelizeCustomer,
                        where: {
                            cus_active: true
                        },
                        include: [
                            {
                                as: 'customerRoutes',
                                model: SequelizeCustomerRoute,
                                where: customerRoutesWhere,
                                required: rou_uuid ? true : false,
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
            });
            if (!addresses) {
                throw new Error(`No hay addresses`);
            }
            return addresses.map(address => address.get({ plain: true }) as AddressEntity);
        } catch (error: any) {
            logger.error('Error en getAddressesWithClient:', error.message);
            throw error;
        }
    }

    async getAddressesWithClientPaginated(
        cmp_uuid: string,
        rou_uuid: string,
        pagination: PaginationOptions
    ): Promise<PaginatedResult<AddressEntity>> {
        try {
            const customerRoutesWhere: any = {
                cusrou_active: true
            };
            if (cmp_uuid) {
                customerRoutesWhere.cmp_uuid = cmp_uuid;
            }
            if (rou_uuid) {
                customerRoutesWhere.rou_uuid = rou_uuid;
            }

            const filterInclude: any[] = [
                {
                    as: 'cus',
                    model: SequelizeCustomer,
                    attributes: [],
                    where: {
                        cus_active: true
                    },
                    required: true,
                    include: rou_uuid
                        ? [
                            {
                                as: 'customerRoutes',
                                model: SequelizeCustomerRoute,
                                attributes: [],
                                where: customerRoutesWhere,
                                required: true
                            }
                        ]
                        : []
                }
            ];

            const baseWhere = {
                cmp_uuid: cmp_uuid ?? null
            };

            const [total, idRows] = await Promise.all([
                SequelizeAddress.count({
                    where: baseWhere,
                    include: filterInclude,
                    distinct: true,
                    col: 'adr_uuid'
                }),
                SequelizeAddress.findAll({
                    attributes: ['adr_uuid'],
                    where: baseWhere,
                    include: filterInclude,
                    order: [
                        ['adr_createdat', 'ASC'],
                        ['adr_uuid', 'ASC']
                    ],
                    limit: pagination.limit,
                    offset: pagination.offset,
                    subQuery: false,
                    raw: true
                })
            ]);

            const pageAdrUuids = idRows.map((row: any) => row.adr_uuid);
            if (pageAdrUuids.length === 0) {
                return { rows: [], total };
            }

            const addresses = await SequelizeAddress.findAll({
                where: {
                    cmp_uuid: cmp_uuid ?? null,
                    adr_uuid: { [Op.in]: pageAdrUuids }
                },
                include: [
                    {
                        as: 'cus',
                        model: SequelizeCustomer,
                        where: {
                            cus_active: true
                        },
                        include: [
                            {
                                as: 'customerRoutes',
                                model: SequelizeCustomerRoute,
                                where: customerRoutesWhere,
                                required: rou_uuid ? true : false,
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
            });

            const orderMap = new Map<string, number>();
            pageAdrUuids.forEach((id, idx) => orderMap.set(id, idx));

            const rows = addresses
                .map(address => address.get({ plain: true }) as AddressEntity)
                .sort((a, b) => (orderMap.get(a.adr_uuid) ?? 0) - (orderMap.get(b.adr_uuid) ?? 0));

            return { rows, total };
        } catch (error: any) {
            logger.error('Error en getAddressesWithClientPaginated:', error.message);
            throw error;
        }
    }

}