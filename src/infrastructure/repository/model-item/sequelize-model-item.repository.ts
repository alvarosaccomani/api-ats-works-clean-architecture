import { logger } from "../../utils/logger";
import { Sequelize, Op } from 'sequelize';
import { ModelItemEntity, ModelItemUpdateData } from "../../../domain/model-item/model-item.entity";
import { ModelItemRepository } from "../../../domain/model-item/model-item.repository";
import { SequelizeModelItem } from "../../model/model-item/model-item.model";
import { SequelizeDetailModelItem } from "../../model/detail-model-item/detail-model-item.model";
import { SequelizeDataType } from "../../model/data-type/data-type.model";
import { SequelizeGroupDetailModelItem } from '../../model/group-detail-model-item/group-detail-model-item.model';
import { SequelizeMetricType } from '../../model/metric-type/metric-type.model';
import { DbErrorHandler } from '../../utils/db-error-handler';

export class SequelizeRepository implements ModelItemRepository {
    async getModelItems(cmp_uuid: string, filter?: string): Promise<ModelItemEntity[] | null> {
        try {
            const where: any = {
                cmp_uuid: cmp_uuid ?? null
            };

            if (filter && filter !== 'null' && filter.trim() !== '') {
                const search = `%${filter.toLowerCase()}%`;
                where[Op.or] = [
                    Sequelize.where(
                        Sequelize.fn('LOWER', Sequelize.col('mitm_name')),
                        'LIKE',
                        search
                    ),
                    Sequelize.where(
                        Sequelize.fn('LOWER', Sequelize.col('mitm_description')),
                        'LIKE',
                        search
                    )
                ];
            }

            const modelItems = await SequelizeModelItem.findAll({ 
                where
            });
            if(!modelItems) {
                throw new Error(`No hay model items`)
            };
            return modelItems;
        } catch (error: any) {
            logger.error('Error en getModelItems:', error.message);
            throw error;
        }
    }
    async findModelItemById(cmp_uuid: string, itm_uuid: string, cmpitm_uuid: string, mitm_uuid: string): Promise<ModelItemEntity | null> {
        try {
            const modelItem = await SequelizeModelItem.findOne({ 
                where: { 
                    cmp_uuid: cmp_uuid ?? null,
                    itm_uuid: itm_uuid ?? null,
                    cmpitm_uuid: cmpitm_uuid ?? null,
                    mitm_uuid: mitm_uuid ?? null
                },
                include: [
                    { 
                        as: 'detailModelItems', 
                        model: SequelizeDetailModelItem,
                        include: [
                            { 
                                as: 'dtp', 
                                model: SequelizeDataType
                            },
                            {
                                as: 'gdmitm',
                                model: SequelizeGroupDetailModelItem
                            },
                            {
                                as: 'mety',
                                model: SequelizeMetricType
                            }
                        ]
                    }
                ],
                order: [
                    [Sequelize.col('detailModelItems.dmitm_order'), 'ASC'], // Ordenar usando Sequelize.col
                ]
            });
            if(!modelItem) {
                throw new Error(`No hay model item con el Id: ${cmp_uuid}`);
            };
            return modelItem.dataValues;
        } catch (error: any) {
            logger.error('Error en findModelItemById:', error.message);
            throw error;
        }
    }
    async createModelItem(modelItem: ModelItemEntity): Promise<ModelItemEntity | null> {
        try {
            let { cmp_uuid, itm_uuid, cmpitm_uuid, mitm_uuid, mitm_name, mitm_description, mitm_active, mitm_createdat, mitm_updatedat } = modelItem
            const result = await SequelizeModelItem.create({ cmp_uuid, itm_uuid, cmpitm_uuid, mitm_uuid, mitm_name, mitm_description, mitm_active, mitm_createdat, mitm_updatedat });
            if(!result) {
                throw new Error(`No se ha agregado el model item`);
            }
            let newModelItem = result.dataValues as SequelizeModelItem
            return newModelItem;
        } catch (error: any) {
            logger.error('Error en createModelItem:', error.message);
            throw error;
        }
    }
    async updateModelItem(cmp_uuid: string, itm_uuid: string, cmpitm_uuid: string, mitm_uuid: string, modelItem: ModelItemUpdateData): Promise<ModelItemEntity | null> {
        try {
            const [updatedCount, [updatedModelItem]] = await SequelizeModelItem.update(
                { 
                    mitm_name: modelItem.mitm_name,
                    mitm_description: modelItem.mitm_description,
                    mitm_active: modelItem.mitm_active
                }, 
                { 
                    where: { cmp_uuid, itm_uuid, cmpitm_uuid, mitm_uuid },
                    returning: true, // necesario en PostgreSQL
                }
            );
            if (updatedCount === 0) {
                throw new Error(`No se ha actualizado el modelitem`);
            };
            return updatedModelItem.get({ plain: true }) as ModelItemEntity;
        } catch (error: any) {
            logger.error('Error en updateModelItem:', error.message);
            throw error;
        }
    }
    async deleteModelItem(cmp_uuid: string, itm_uuid: string, cmpitm_uuid: string, mitm_uuid: string): Promise<ModelItemEntity | null> {
        try {
            const modelItem = await this.findModelItemById(cmp_uuid, itm_uuid, cmpitm_uuid, mitm_uuid);
            const result = await SequelizeModelItem.destroy({ where: { cmp_uuid, itm_uuid, cmpitm_uuid, mitm_uuid } });
            if(!result) {
                throw new Error(`No se ha eliminado el modelitem`);
            };
            return modelItem;
        } catch (error: any) {
            if (error.name === 'SequelizeForeignKeyConstraintError') {
                throw new Error(DbErrorHandler.handle(error));
            }

            logger.error('Error en deleteModelItem:', error.message);
            throw error;
        }
    }
    async existModelItem(cmp_uuid: string, itm_uuid: string): Promise<ModelItemEntity | null> {
        try {
            const modelItem = await SequelizeModelItem.findOne({ 
                where: { 
                    cmp_uuid: cmp_uuid ?? null,
                    itm_uuid: itm_uuid ?? null
                } 
            });
            return modelItem;
        } catch (error: any) {
            logger.error('Error en existModelItem:', error.message);
            throw error;
        }
    }
    
}