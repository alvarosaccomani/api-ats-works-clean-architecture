import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/route/sequelize-route.repository";
import { RouteUseCase } from "../../../application/route/route-use-case";
import { RouteController } from "../../controller/route/route.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureRouteRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeRouteRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const routeUseCase = new RouteUseCase(sequelizeRouteRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const routeCtrl = new RouteController(routeUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/routes/{cmp_uuid}/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de recorridos / rutas de trabajo
     *     tags: [Routes]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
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
     *         description: Rutas retornadas.
     */
    app.get(`/${process.env.BASE_URL_API}/routes/:cmp_uuid/:filter?/:page?/:perPage?`, routeCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/route/{cmp_uuid}/{rou_uuid}:
     *   get:
     *     summary: Obtener recorrido por ID
     *     tags: [Routes]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: rou_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Ruta retornada.
     */
    app.get(`/${process.env.BASE_URL_API}/route/:cmp_uuid/:rou_uuid`, routeCtrl.getCtrl);

    /**
     * @swagger
     * /api/route:
     *   post:
     *     summary: Crear nuevo recorrido
     *     tags: [Routes]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/RouteEntity'
     *     responses:
     *       200:
     *         description: Ruta creada.
     */
    app.post(`/${process.env.BASE_URL_API}/route`, routeCtrl.insertCtrl);

    /**
     * @swagger
     * /api/route/{cmp_uuid}/{rou_uuid}:
     *   put:
     *     summary: Actualizar recorrido
     *     tags: [Routes]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: rou_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/RouteEntity'
     *     responses:
     *       200:
     *         description: Ruta actualizada.
     */
    app.put(`/${process.env.BASE_URL_API}/route/:cmp_uuid/:rou_uuid`, routeCtrl.updateCtrl);

    /**
     * @swagger
     * /api/route/{cmp_uuid}/{rou_uuid}:
     *   delete:
     *     summary: Eliminar recorrido
     *     tags: [Routes]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: rou_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Ruta eliminada.
     */
    app.delete(`/${process.env.BASE_URL_API}/route/:cmp_uuid/:rou_uuid`, routeCtrl.deleteCtrl);
}

export default configureRouteRoutes;
