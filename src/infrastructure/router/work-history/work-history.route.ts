import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/work-history/sequelize-work-history.repository";
import { WorkHistoryUseCase } from "../../../application/work-history/work-history-use-case";
import { WorkHistoryController } from "../../controller/work-history/work-history.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureWorkHistoryRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    const sequelizeWorkHistoryRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    const workHistoryUseCase = new WorkHistoryUseCase(sequelizeWorkHistoryRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    const workHistoryCtrl = new WorkHistoryController(workHistoryUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/works-history/{cmp_uuid}/{wrk_uuid}/{page}/{perPage}:
     *   get:
     *     summary: Obtener historial de una orden de trabajo
     *     tags: [Work History]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: wrk_uuid
     *         required: true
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
     *         description: Historial de trabajo retornado.
     */
    app.get(`/${process.env.BASE_URL_API}/works-history/:cmp_uuid/:wrk_uuid/:page?/:perPage?`, workHistoryCtrl.getAllCtrl);
    app.get(`/${process.env.BASE_URL_API}/work-history/:cmp_uuid/:wrk_uuid/:page?/:perPage?`, workHistoryCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/work-history/{cmp_uuid}/{wrk_uuid}/{wrkh_uuid}:
     *   get:
     *     summary: Obtener entrada de historial por ID
     *     tags: [Work History]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: wrk_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: wrkh_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Entrada de historial retornada.
     */
    app.get(`/${process.env.BASE_URL_API}/work-history/:cmp_uuid/:wrk_uuid/:wrkh_uuid`, workHistoryCtrl.getCtrl);

    /**
     * @swagger
     * /api/work-history:
     *   post:
     *     summary: Registrar nueva entrada en historial de trabajo
     *     tags: [Work History]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/WorkHistoryEntity'
     *     responses:
     *       200:
     *         description: Entrada de historial creada.
     */
    app.post(`/${process.env.BASE_URL_API}/work-history`, workHistoryCtrl.insertCtrl);

    /**
     * @swagger
     * /api/work-history/{cmp_uuid}/{wrk_uuid}/{wrkh_uuid}:
     *   put:
     *     summary: Actualizar entrada de historial
     *     tags: [Work History]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: wrk_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: wrkh_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/WorkHistoryEntity'
     *     responses:
     *       200:
     *         description: Entrada actualizada.
     */
    app.put(`/${process.env.BASE_URL_API}/work-history/:cmp_uuid/:wrk_uuid/:wrkh_uuid`, workHistoryCtrl.updateCtrl);

    /**
     * @swagger
     * /api/work-history/{cmp_uuid}/{wrk_uuid}/{wrkh_uuid}:
     *   delete:
     *     summary: Eliminar entrada de historial
     *     tags: [Work History]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: wrk_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: wrkh_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Entrada eliminada.
     */
    app.delete(`/${process.env.BASE_URL_API}/work-history/:cmp_uuid/:wrk_uuid/:wrkh_uuid`, workHistoryCtrl.deleteCtrl);
}

export default configureWorkHistoryRoutes;
