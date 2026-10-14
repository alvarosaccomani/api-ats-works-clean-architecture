import { Express } from "express";
import { SequelizeRepository } from "../../repository/dashboard/sequelize-dashboard.repository";
import { DashboardUseCase } from "../../../application/dashboard/dashboard-use-case";
import { DashboardController } from "../../controller/dashboard/dashboard.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureDashboardRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeDashboardRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const dashboardUseCase = new DashboardUseCase(sequelizeDashboardRepository);
    
    /*
    *   Iniciar controller
    */
    
    const dashboardCtrl = new DashboardController(dashboardUseCase, socketAdapter);
    
    /**
     * @swagger
     * tags:
     *   name: Dashboards
     *   description: Métricas, estadísticas y analíticas de la plataforma
     */

    /**
     * @swagger
     * /api/dashboards-analytics/{cmp_uuid}:
     *   get:
     *     summary: Obtener analíticas y métricas avanzadas del dashboard
     *     tags: [Dashboards]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID de la empresa
     *     responses:
     *       200:
     *         description: Métricas de dashboard retornadas exitosamente.
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success:
     *                   type: boolean
     *                   example: true
     *                 message:
     *                   type: string
     *                 data:
     *                   $ref: '#/components/schemas/DashboardAnalytics'
     *       400:
     *         description: Error al recuperar datos de analíticas.
     */
    app.get(`/${process.env.BASE_URL_API}/dashboards-analytics/:cmp_uuid`, dashboardCtrl.getAnalyticsCtrl);

    /**
     * @swagger
     * /api/dashboards/{cmp_uuid}/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener conteos y resumen general del dashboard
     *     tags: [Dashboards]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         schema:
     *           type: string
     *         description: UUID de la empresa
     *       - in: path
     *         name: filter
     *         schema:
     *           type: string
     *       - in: path
     *         name: page
     *         schema:
     *           type: integer
     *       - in: path
     *         name: perPage
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: Dashboard retornado exitosamente.
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success:
     *                   type: boolean
     *                   example: true
     *                 message:
     *                   type: string
     *                 data:
     *                   $ref: '#/components/schemas/DashboardEntity'
     *       400:
     *         description: Error al recuperar dashboards.
     */
    app.get(`/${process.env.BASE_URL_API}/dashboards/:cmp_uuid?/:filter?/:page?/:perPage?`, dashboardCtrl.getAllCtrl);
}

export default configureDashboardRoutes;