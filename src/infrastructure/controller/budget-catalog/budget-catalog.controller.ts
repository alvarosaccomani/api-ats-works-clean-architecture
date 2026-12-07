import { Request, Response } from 'express';
import { BudgetCatalogUseCase } from '../../../application/budget-catalog/budget-catalog-use-case';
import SocketAdapter from '../../services/socketAdapter';
import { logger } from '../../utils/logger';
import { buildPaginatedResponse, parsePagination } from '../../utils/pagination';

export class BudgetCatalogController {
    constructor(
        private readonly budgetCatalogUseCase: BudgetCatalogUseCase,
        private readonly socketAdapter: SocketAdapter
    ) {
        this.getAllCtrl = this.getAllCtrl.bind(this);
        this.getCtrl = this.getCtrl.bind(this);
        this.insertCtrl = this.insertCtrl.bind(this);
        this.updateCtrl = this.updateCtrl.bind(this);
        this.deleteCtrl = this.deleteCtrl.bind(this);
    }

    public async getAllCtrl(req: Request, res: Response) {
        try {
            const cmp_uuid = req.params.cmp_uuid;
            const calculator_key = req.query.calculator_key as string | undefined;
            const filter = req.query.filter as string | undefined;
            const category = req.query.category as string | undefined;
            const activeQuery = req.query.active as string | undefined;
            const field_order = req.query.field_order as string | undefined;
            const order = req.query.order as string | undefined;
            const pagination = parsePagination(req.query.page, req.query.perPage);

            const active =
                activeQuery === 'true'
                    ? true
                    : activeQuery === 'false'
                    ? false
                    : undefined;

            const result = await this.budgetCatalogUseCase.getCatalogItems(
                cmp_uuid,
                calculator_key,
                { filter, category, active, field_order, order },
                pagination ?? undefined
            );

            if (pagination && !Array.isArray(result)) {
                return res.status(200).json({
                    success: true,
                    message: 'Ítems de catálogo retornados.',
                    ...buildPaginatedResponse(
                        result.rows,
                        result.total,
                        pagination.page,
                        pagination.perPage
                    ),
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Ítems de catálogo retornados.',
                data: result,
            });
        } catch (error: any) {
            logger.error('Error en getAllCtrl (budget-catalog):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo recuperar el catálogo de presupuestos.',
                error: error.message,
            });
        }
    }

    public async getCtrl(req: Request, res: Response) {
        try {
            const { cmp_uuid, bcat_uuid } = req.params;
            if (
                !bcat_uuid ||
                bcat_uuid.toLowerCase() === 'null' ||
                bcat_uuid.toLowerCase() === 'undefined'
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo recuperar el ítem de catálogo.',
                    error: 'Debe proporcionar un Id de ítem de catálogo.',
                });
            }

            const item = await this.budgetCatalogUseCase.getCatalogItemById(
                cmp_uuid,
                bcat_uuid
            );
            return res.status(200).json({
                success: true,
                message: 'Ítem de catálogo retornado.',
                data: item,
            });
        } catch (error: any) {
            logger.error('Error en getCtrl (budget-catalog):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo recuperar el ítem de catálogo.',
                error: error.message,
            });
        }
    }

    public async insertCtrl(req: Request, res: Response) {
        try {
            const body = req.body;
            if (!body?.cmp_uuid || !body?.bcat_name) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo crear el ítem de catálogo.',
                    error: 'cmp_uuid y bcat_name son requeridos.',
                });
            }

            const created = await this.budgetCatalogUseCase.createCatalogItem(body);
            this.socketAdapter.emitEvent(
                'budget_catalog_updated',
                { action: 'created', item: created },
                body.cmp_uuid
            );

            return res.status(200).json({
                success: true,
                message: 'Ítem de catálogo creado.',
                data: created,
            });
        } catch (error: any) {
            logger.error('Error en insertCtrl (budget-catalog):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo crear el ítem de catálogo.',
                error: error.message,
            });
        }
    }

    public async updateCtrl(req: Request, res: Response) {
        try {
            const { cmp_uuid, bcat_uuid } = req.params;
            const updated = await this.budgetCatalogUseCase.updateCatalogItem(
                cmp_uuid,
                bcat_uuid,
                req.body
            );
            this.socketAdapter.emitEvent(
                'budget_catalog_updated',
                { action: 'updated', item: updated },
                cmp_uuid
            );

            return res.status(200).json({
                success: true,
                message: 'Ítem de catálogo actualizado.',
                data: updated,
            });
        } catch (error: any) {
            logger.error('Error en updateCtrl (budget-catalog):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo actualizar el ítem de catálogo.',
                error: error.message,
            });
        }
    }

    public async deleteCtrl(req: Request, res: Response) {
        try {
            const { cmp_uuid, bcat_uuid } = req.params;
            const deleted = await this.budgetCatalogUseCase.deleteCatalogItem(
                cmp_uuid,
                bcat_uuid
            );
            this.socketAdapter.emitEvent(
                'budget_catalog_updated',
                { action: 'deleted', item: deleted },
                cmp_uuid
            );

            return res.status(200).json({
                success: true,
                message: 'Ítem de catálogo eliminado.',
                data: deleted,
            });
        } catch (error: any) {
            logger.error('Error en deleteCtrl (budget-catalog):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo eliminar el ítem de catálogo.',
                error: error.message,
            });
        }
    }
}
