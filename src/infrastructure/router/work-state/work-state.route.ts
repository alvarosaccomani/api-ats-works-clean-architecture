import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/work-state/sequelize-work-state.repository";
import { WorkStateUseCase } from "../../../application/work-state/work-state-use-case";
import { WorkStateController } from "../../controller/work-state/work-state.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureWorkStateRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeWorkStateRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const workStateUseCase = new WorkStateUseCase(sequelizeWorkStateRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const workStateCtrl = new WorkStateController(workStateUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/work-states/{cmp_uuid}/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de estados de trabajo
     *     description: Retorna los estados posibles para las órdenes de trabajo de una empresa.
     *     tags: [Work States]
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
     *         required: false
     *         schema:
     *           type: string
     *       - in: path
     *         name: page
     *         required: false
     *         schema:
     *           type: integer
     *       - in: path
     *         name: perPage
     *         required: false
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: Estados de trabajo retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/work-states/:cmp_uuid/:filter?/:page?/:perPage?`, workStateCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/work-state/{cmp_uuid}/{wrks_uuid}:
     *   get:
     *     summary: Obtener estado de trabajo por ID
     *     tags: [Work States]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: wrks_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Estado de trabajo retornado.
     */
    app.get(`/${process.env.BASE_URL_API}/work-state/:cmp_uuid/:wrks_uuid`, workStateCtrl.getCtrl);

    /**
     * @swagger
     * /api/work-state:
     *   post:
     *     summary: Crear nuevo estado de trabajo
     *     tags: [Work States]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/WorkStateEntity'
     *     responses:
     *       200:
     *         description: Estado creado.
     */
    app.post(`/${process.env.BASE_URL_API}/work-state`, workStateCtrl.insertCtrl);

    /**
     * @swagger
     * /api/work-state/{cmp_uuid}/{wrks_uuid}:
     *   put:
     *     summary: Actualizar estado de trabajo
     *     tags: [Work States]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: wrks_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/WorkStateEntity'
     *     responses:
     *       200:
     *         description: Estado actualizado.
     */
    app.put(`/${process.env.BASE_URL_API}/work-state/:cmp_uuid/:wrks_uuid`, workStateCtrl.updateCtrl);

    /**
     * @swagger
     * /api/work-state/{cmp_uuid}/{wrks_uuid}:
     *   delete:
     *     summary: Eliminar estado de trabajo
     *     tags: [Work States]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: wrks_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Estado eliminado.
     */
    app.delete(`/${process.env.BASE_URL_API}/work-state/:cmp_uuid/:wrks_uuid`, workStateCtrl.deleteCtrl);
}

export default configureWorkStateRoutes;