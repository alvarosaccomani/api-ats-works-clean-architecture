import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/metric-type/sequelize-metric-type.repository";
import { MetricTypeUseCase } from "../../../application/metric-type/metric-type-use-case";
import { MetricTypeController } from "../../controller/metric-type/metric-type.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureMetricTypeRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    const sequelizeMetricTypeRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    const metricTypeUseCase = new MetricTypeUseCase(sequelizeMetricTypeRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    const metricTypeCtrl = new MetricTypeController(metricTypeUseCase, socketAdapter);

    /**
     * @swagger
     * /api/metric-types/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de tipos de métricas
     *     tags: [Metric Types]
     *     security:
     *       - bearerAuth: []
     *     parameters:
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
     *         description: Métricas retornadas.
     */
    app.get(`/${process.env.BASE_URL_API}/metric-types/:filter?/:page?/:perPage?`, metricTypeCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/metric-type/{mety_uuid}:
     *   get:
     *     summary: Obtener tipo de métrica por ID
     *     tags: [Metric Types]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: mety_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Métrica retornada.
     */
    app.get(`/${process.env.BASE_URL_API}/metric-type/:mety_uuid`, metricTypeCtrl.getCtrl);

    /**
     * @swagger
     * /api/metric-type:
     *   post:
     *     summary: Crear nuevo tipo de métrica
     *     tags: [Metric Types]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/MetricTypeEntity'
     *     responses:
     *       200:
     *         description: Métrica creada.
     */
    app.post(`/${process.env.BASE_URL_API}/metric-type`, metricTypeCtrl.insertCtrl);

    /**
     * @swagger
     * /api/metric-type/{mety_uuid}:
     *   put:
     *     summary: Actualizar tipo de métrica
     *     tags: [Metric Types]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: mety_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/MetricTypeEntity'
     *     responses:
     *       200:
     *         description: Métrica actualizada.
     */
    app.put(`/${process.env.BASE_URL_API}/metric-type/:mety_uuid`, metricTypeCtrl.updateCtrl);

    /**
     * @swagger
     * /api/metric-type/{mety_uuid}:
     *   delete:
     *     summary: Eliminar tipo de métrica
     *     tags: [Metric Types]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: mety_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Métrica eliminada.
     */
    app.delete(`/${process.env.BASE_URL_API}/metric-type/:mety_uuid`, metricTypeCtrl.deleteCtrl);
}

export default configureMetricTypeRoutes;
