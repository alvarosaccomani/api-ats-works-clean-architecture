import { logger } from "../../utils/logger";
import { ItemEntity, ItemUpdateData } from "../../../domain/item/item.entity";
import { ItemRepository } from "../../../domain/item/item.repository";
import { SequelizeItem } from "../../model/item/item.model";
import { Sequelize, Op } from "sequelize";
import { DbErrorHandler } from '../../utils/db-error-handler';
import { buildSafeOrder } from '../../utils/safe-order';

const ALLOWED_ITEM_ORDER_COLUMNS = [
    'itm_uuid',
    'itm_name',
    'itm_description',
    'itm_createdat',
    'itm_updatedat',
] as const;

export class SequelizeRepository implements ItemRepository {
    async getItems(itm_name: string | undefined, itm_description: string | undefined, field_order: string | undefined, itm_orderby: string | undefined): Promise<ItemEntity[] | null> {
        try {
            const where: any = {};
            if (itm_name) {
                where.itm_name = { [Op.iLike]: `%${itm_name}%` };
            }
            if (itm_description) {
                where.itm_description = { [Op.iLike]: `%${itm_description}%` };
            }
            const items = await SequelizeItem.findAll({ 
                where,
                order: [buildSafeOrder(field_order, itm_orderby, ALLOWED_ITEM_ORDER_COLUMNS, 'itm_name', 'ASC')]
            });
            if(!items) {
                throw new Error(`No hay items`)
            };
            return items;
        } catch (error: any) {
            logger.error('Error en getItems:', error.message);
            throw error;
        }
    }
    async findItemById(itm_uuid: string): Promise<ItemEntity | null> {
        try {
            const item = await SequelizeItem.findOne({ 
                where: { 
                    itm_uuid: itm_uuid ?? null
                } 
            });
            if(!item) {
                throw new Error(`No hay item con el Id: ${itm_uuid}`);
            };
            return item.dataValues;
        } catch (error: any) {
            logger.error('Error en findItemById:', error.message);
            throw error;
        }
    }
    async createItem(item: ItemEntity): Promise<ItemEntity | null> {
        try {
            let { itm_uuid, itm_name, itm_description, itm_createdat, itm_updatedat } = item
            const result = await SequelizeItem.create({ itm_uuid, itm_name, itm_description, itm_createdat, itm_updatedat });
            if(!result) {
                throw new Error(`No se ha agregado el item`);
            }
            let newItem = result.dataValues as SequelizeItem
            return newItem;
        } catch (error: any) {
            logger.error('Error en createItem:', error.message);
            throw error;
        }
    }
    async updateItem(itm_uuid: string, item: ItemUpdateData): Promise<ItemEntity | null> {
        try {
            const [updatedCount, [updatedItem]] = await SequelizeItem.update(
                { 
                    itm_name: item.itm_name,
                    itm_description: item.itm_description
                }, 
                { 
                    where: { itm_uuid },
                    returning: true, // necesario en PostgreSQL
                }
            );
            if (updatedCount === 0) {
                throw new Error(`No se ha actualizado el item`);
            };
            return updatedItem.get({ plain: true }) as ItemEntity;
        } catch (error: any) {
            logger.error('Error en updateItem:', error.message);
            throw error;
        }
    }
    async deleteItem(itm_uuid: string): Promise<ItemEntity | null> {
        try {
            const item = await this.findItemById(itm_uuid);
            const result = await SequelizeItem.destroy({ where: { itm_uuid } });
            if(!result) {
                throw new Error(`No se ha eliminado el item`);
            };
            return item;
        } catch (error: any) {
            if (error.name === 'SequelizeForeignKeyConstraintError') {
                throw new Error(DbErrorHandler.handle(error));
            }

            logger.error('Error en deleteItem:', error.message);
            throw error;
        }
    }
    async findItemByName(itm_name: string, excludeUuid?: string): Promise<ItemEntity | null> {
        try {
            const whereCondition: any = { itm_name: itm_name ?? null };
            if (excludeUuid) {
                whereCondition.itm_uuid = { [Op.ne]: excludeUuid };
            }
            const item = await SequelizeItem.findOne({ 
                where: whereCondition
            });
            return item;
        } catch (error: any) {
            logger.error('Error en findItemByName:', error.message);
            throw error;
        }
    }
    
}