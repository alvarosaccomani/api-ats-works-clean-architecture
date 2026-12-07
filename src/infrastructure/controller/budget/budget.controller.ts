import { Request, Response } from 'express';
import { BudgetUseCase } from '../../../application/budget/budget-use-case';
import { BudgetStatus, BudgetType } from '../../../domain/budget/budget.entity';
import SocketAdapter from '../../services/socketAdapter';
import { logger } from '../../utils/logger';
import { buildPaginatedResponse, parsePagination } from '../../utils/pagination';

export class BudgetController {
    constructor(
        private readonly budgetUseCase: BudgetUseCase,
        private readonly socketAdapter: SocketAdapter
    ) {
        this.getAllCtrl = this.getAllCtrl.bind(this);
        this.getCtrl = this.getCtrl.bind(this);
        this.insertCtrl = this.insertCtrl.bind(this);
        this.updateCtrl = this.updateCtrl.bind(this);
        this.deleteCtrl = this.deleteCtrl.bind(this);
        this.convertToWorkCtrl = this.convertToWorkCtrl.bind(this);
    }

    public async getAllCtrl(req: Request, res: Response) {
        try {
            const cmp_uuid = req.params.cmp_uuid;
            const filter = req.query.filter as string | undefined;
            const status = req.query.status as BudgetStatus | undefined;
            const type = req.query.type as BudgetType | undefined;
            const cus_uuid = req.query.cus_uuid as string | undefined;
            const calculator_key = req.query.calculator_key as string | undefined;
            const field_order = req.query.field_order as string | undefined;
            const order = req.query.order as string | undefined;
            const pagination = parsePagination(req.query.page, req.query.perPage);

            const result = await this.budgetUseCase.getBudgets(
                cmp_uuid,
                {
                    filter,
                    status,
                    type,
                    cus_uuid,
                    calculator_key,
                    field_order,
                    order,
                },
                pagination ?? undefined
            );

            if (pagination && !Array.isArray(result)) {
                return res.status(200).json({
                    success: true,
                    message: 'Presupuestos retornados.',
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
                message: 'Presupuestos retornados.',
                data: result,
            });
        } catch (error: any) {
            logger.error('Error en getAllCtrl (budget):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudieron recuperar los presupuestos.',
                error: error.message,
            });
        }
    }

    public async getCtrl(req: Request, res: Response) {
        try {
            const { cmp_uuid, bud_uuid } = req.params;
            if (
                !bud_uuid ||
                bud_uuid.toLowerCase() === 'null' ||
                bud_uuid.toLowerCase() === 'undefined'
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo recuperar el presupuesto.',
                    error: 'Debe proporcionar un Id de presupuesto.',
                });
            }

            const budget = await this.budgetUseCase.getBudgetById(cmp_uuid, bud_uuid);
            return res.status(200).json({
                success: true,
                message: 'Presupuesto retornado.',
                data: budget,
            });
        } catch (error: any) {
            logger.error('Error en getCtrl (budget):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo recuperar el presupuesto.',
                error: error.message,
            });
        }
    }

    public async insertCtrl(req: Request, res: Response) {
        try {
            const body = req.body;
            if (!body?.cmp_uuid) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo crear el presupuesto.',
                    error: 'cmp_uuid es requerido.',
                });
            }

            const created = await this.budgetUseCase.createBudget(body);
            this.socketAdapter.emitEvent(
                'budget_updated',
                { action: 'created', budget: created },
                body.cmp_uuid
            );

            return res.status(200).json({
                success: true,
                message: 'Presupuesto creado.',
                data: created,
            });
        } catch (error: any) {
            logger.error('Error en insertCtrl (budget):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo crear el presupuesto.',
                error: error.message,
            });
        }
    }

    public async updateCtrl(req: Request, res: Response) {
        try {
            const { cmp_uuid, bud_uuid } = req.params;
            const updated = await this.budgetUseCase.updateBudget(
                cmp_uuid,
                bud_uuid,
                req.body
            );
            this.socketAdapter.emitEvent(
                'budget_updated',
                { action: 'updated', budget: updated },
                cmp_uuid
            );

            return res.status(200).json({
                success: true,
                message: 'Presupuesto actualizado.',
                data: updated,
            });
        } catch (error: any) {
            logger.error('Error en updateCtrl (budget):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo actualizar el presupuesto.',
                error: error.message,
            });
        }
    }

    public async deleteCtrl(req: Request, res: Response) {
        try {
            const { cmp_uuid, bud_uuid } = req.params;
            const deleted = await this.budgetUseCase.deleteBudget(cmp_uuid, bud_uuid);
            this.socketAdapter.emitEvent(
                'budget_updated',
                { action: 'deleted', budget: deleted },
                cmp_uuid
            );

            return res.status(200).json({
                success: true,
                message: 'Presupuesto eliminado.',
                data: deleted,
            });
        } catch (error: any) {
            logger.error('Error en deleteCtrl (budget):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo eliminar el presupuesto.',
                error: error.message,
            });
        }
    }

    public async convertToWorkCtrl(req: Request, res: Response) {
        try {
            const { cmp_uuid, bud_uuid } = req.params;
            const result = await this.budgetUseCase.convertBudgetToWork(
                cmp_uuid,
                bud_uuid,
                req.body
            );
            this.socketAdapter.emitEvent(
                'budget_updated',
                { action: 'converted_to_work', budget: result.budget, wrk_uuid: result.wrk_uuid },
                cmp_uuid
            );

            return res.status(200).json({
                success: true,
                message: 'Presupuesto convertido en trabajo.',
                data: result,
            });
        } catch (error: any) {
            logger.error('Error en convertToWorkCtrl (budget):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo convertir el presupuesto en trabajo.',
                error: error.message,
            });
        }
    }
}
