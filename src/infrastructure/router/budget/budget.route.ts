import { Express } from 'express';
import { BudgetUseCase } from '../../../application/budget/budget-use-case';
import { BudgetController } from '../../controller/budget/budget.controller';
import { SequelizeBudgetRepository } from '../../repository/budget/sequelize-budget.repository';
import SocketAdapter from '../../services/socketAdapter';
import { timezoneConverter } from '../../utils/TimezoneConverter';

function configureBudgetRoutes(app: Express, socketAdapter: SocketAdapter) {
    const repository = new SequelizeBudgetRepository();
    const useCase = new BudgetUseCase(repository, timezoneConverter);
    const controller = new BudgetController(useCase, socketAdapter);

    /**
     * @swagger
     * /api/budgets/{cmp_uuid}:
     *   get:
     *     summary: Obtener lista de presupuestos
     *     tags: [Budgets]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: query
     *         name: filter
     *         schema:
     *           type: string
     *       - in: query
     *         name: status
     *         schema:
     *           type: string
     *           enum: [DRAFT, SENT, APPROVED, REJECTED]
     *       - in: query
     *         name: type
     *         schema:
     *           type: string
     *           enum: [PRESUPUESTO, REMITO]
     *       - in: query
     *         name: cus_uuid
     *         schema:
     *           type: string
     *       - in: query
     *         name: calculator_key
     *         schema:
     *           type: string
     *       - in: query
     *         name: page
     *         schema:
     *           type: integer
     *       - in: query
     *         name: perPage
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: Presupuestos retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/budgets/:cmp_uuid`, controller.getAllCtrl);

    /**
     * @swagger
     * /api/budget/{cmp_uuid}/{bud_uuid}:
     *   get:
     *     summary: Obtener un presupuesto por ID
     *     tags: [Budgets]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: bud_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Presupuesto retornado.
     */
    app.get(
        `/${process.env.BASE_URL_API}/budget/:cmp_uuid/:bud_uuid`,
        controller.getCtrl
    );

    /**
     * @swagger
     * /api/budget:
     *   post:
     *     summary: Crear un presupuesto
     *     tags: [Budgets]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/BudgetEntity'
     *     responses:
     *       200:
     *         description: Presupuesto creado.
     */
    app.post(`/${process.env.BASE_URL_API}/budget`, controller.insertCtrl);

    /**
     * @swagger
     * /api/budget/{cmp_uuid}/{bud_uuid}:
     *   put:
     *     summary: Actualizar un presupuesto
     *     tags: [Budgets]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: bud_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/BudgetEntity'
     *     responses:
     *       200:
     *         description: Presupuesto actualizado.
     */
    app.put(
        `/${process.env.BASE_URL_API}/budget/:cmp_uuid/:bud_uuid`,
        controller.updateCtrl
    );

    /**
     * @swagger
     * /api/budget/{cmp_uuid}/{bud_uuid}:
     *   delete:
     *     summary: Eliminar un presupuesto
     *     tags: [Budgets]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: bud_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Presupuesto eliminado.
     */
    app.delete(
        `/${process.env.BASE_URL_API}/budget/:cmp_uuid/:bud_uuid`,
        controller.deleteCtrl
    );

    /**
     * @swagger
     * /api/budget/{cmp_uuid}/{bud_uuid}/convert-to-work:
     *   post:
     *     summary: Convertir presupuesto en trabajo
     *     tags: [Budgets]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: bud_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Presupuesto convertido en trabajo.
     */
    app.post(
        `/${process.env.BASE_URL_API}/budget/:cmp_uuid/:bud_uuid/convert-to-work`,
        controller.convertToWorkCtrl
    );
}

export default configureBudgetRoutes;
