import { Express } from 'express';
import { BudgetCatalogUseCase } from '../../../application/budget-catalog/budget-catalog-use-case';
import { BudgetCatalogController } from '../../controller/budget-catalog/budget-catalog.controller';
import { SequelizeBudgetCatalogRepository } from '../../repository/budget-catalog/sequelize-budget-catalog.repository';
import SocketAdapter from '../../services/socketAdapter';
import { timezoneConverter } from '../../utils/TimezoneConverter';

function configureBudgetCatalogRoutes(app: Express, socketAdapter: SocketAdapter) {
    const repository = new SequelizeBudgetCatalogRepository();
    const useCase = new BudgetCatalogUseCase(repository, timezoneConverter);
    const controller = new BudgetCatalogController(useCase, socketAdapter);

    /**
     * @swagger
     * /api/budget-catalog/{cmp_uuid}:
     *   get:
     *     summary: Obtener catálogo de ítems para presupuestos
     *     tags: [Budget Catalog]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: query
     *         name: calculator_key
     *         schema:
     *           type: string
     *       - in: query
     *         name: filter
     *         schema:
     *           type: string
     *       - in: query
     *         name: category
     *         schema:
     *           type: string
     *           enum: [MATERIAL, LABOR, OTHER]
     *       - in: query
     *         name: active
     *         schema:
     *           type: boolean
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
     *         description: Ítems de catálogo retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/budget-catalog/:cmp_uuid`, controller.getAllCtrl);

    /**
     * @swagger
     * /api/budget-catalog-item/{cmp_uuid}/{bcat_uuid}:
     *   get:
     *     summary: Obtener un ítem de catálogo por ID
     *     tags: [Budget Catalog]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: bcat_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Ítem de catálogo retornado.
     */
    app.get(
        `/${process.env.BASE_URL_API}/budget-catalog-item/:cmp_uuid/:bcat_uuid`,
        controller.getCtrl
    );

    /**
     * @swagger
     * /api/budget-catalog:
     *   post:
     *     summary: Crear un ítem de catálogo
     *     tags: [Budget Catalog]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/BudgetCatalogItemEntity'
     *     responses:
     *       200:
     *         description: Ítem de catálogo creado.
     */
    app.post(`/${process.env.BASE_URL_API}/budget-catalog`, controller.insertCtrl);

    /**
     * @swagger
     * /api/budget-catalog/{cmp_uuid}/{bcat_uuid}:
     *   put:
     *     summary: Actualizar un ítem de catálogo
     *     tags: [Budget Catalog]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: bcat_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/BudgetCatalogItemEntity'
     *     responses:
     *       200:
     *         description: Ítem de catálogo actualizado.
     */
    app.put(
        `/${process.env.BASE_URL_API}/budget-catalog/:cmp_uuid/:bcat_uuid`,
        controller.updateCtrl
    );

    /**
     * @swagger
     * /api/budget-catalog/{cmp_uuid}/{bcat_uuid}:
     *   delete:
     *     summary: Eliminar un ítem de catálogo
     *     tags: [Budget Catalog]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: bcat_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Ítem de catálogo eliminado.
     */
    app.delete(
        `/${process.env.BASE_URL_API}/budget-catalog/:cmp_uuid/:bcat_uuid`,
        controller.deleteCtrl
    );
}

export default configureBudgetCatalogRoutes;
