import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/work-detail/sequelize-work-detail.repository";
import { WorkDetailUseCase } from "../../../application/work-detail/work-detail-use-case";
import { WorkDetailController } from "../../controller/work-detail/work-detail.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureWorkDetailRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeWorkDetailRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const workdetailUseCase = new WorkDetailUseCase(sequelizeWorkDetailRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const workDetailCtrl = new WorkDetailController(workdetailUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/work-details/{cmp_uuid}/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de líneas/detalles de trabajo
     *     tags: [Work Details]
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
     *         description: Detalles de trabajo retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/work-details/:cmp_uuid/:filter?/:page?/:perPage?`, workDetailCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/work-detail/{cmp_uuid}/{wrk_uuid}/{wrkd_uuid}:
     *   get:
     *     summary: Obtener línea de trabajo por ID
     *     tags: [Work Details]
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
     *         name: wrkd_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Detalle de trabajo retornado.
     */
    app.get(`/${process.env.BASE_URL_API}/work-detail/:cmp_uuid/:wrk_uuid/:wrkd_uuid`, workDetailCtrl.getCtrl);

    /**
     * @swagger
     * /api/work-detail:
     *   post:
     *     summary: Agregar línea de detalle a un trabajo
     *     tags: [Work Details]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/WorkDetailEntity'
     *     responses:
     *       200:
     *         description: Detalle de trabajo insertado.
     */
    app.post(`/${process.env.BASE_URL_API}/work-detail`, workDetailCtrl.insertCtrl);

    /**
     * @swagger
     * /api/work-detail/{cmp_uuid}/{wrk_uuid}/{wrkd_uuid}:
     *   put:
     *     summary: Actualizar línea de detalle de trabajo
     *     tags: [Work Details]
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
     *         name: wrkd_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/WorkDetailEntity'
     *     responses:
     *       200:
     *         description: Detalle actualizado.
     */
    app.put(`/${process.env.BASE_URL_API}/work-detail/:cmp_uuid/:wrk_uuid/:wrkd_uuid`, workDetailCtrl.updateCtrl);

    /**
     * @swagger
     * /api/work-detail/{cmp_uuid}/{wrk_uuid}/{wrkd_uuid}:
     *   delete:
     *     summary: Eliminar línea de detalle de trabajo
     *     tags: [Work Details]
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
     *         name: wrkd_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Detalle eliminado.
     */
    app.delete(`/${process.env.BASE_URL_API}/work-detail/:cmp_uuid/:wrk_uuid/:wrkd_uuid`, workDetailCtrl.deleteCtrl);
}

export default configureWorkDetailRoutes;