import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/work-attachment/sequelize-work-attachment.repository";
import { WorkAttachmentUseCase } from "../../../application/work-attachment/work-attachment-use-case";
import { WorkAttachmentController } from "../../controller/work-attachment/work-attachment.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureWorkAttachmentRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeWorkAttachmentRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const workAttachmentUseCase = new WorkAttachmentUseCase(sequelizeWorkAttachmentRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const workAttachmentCtrl = new WorkAttachmentController(workAttachmentUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/work-attachments/{cmp_uuid}/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de adjuntos de órdenes de trabajo
     *     tags: [Work Attachments]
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
     *         description: Adjuntos retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/work-attachments/:cmp_uuid/:filter?/:page?/:perPage?`, workAttachmentCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/work-attachment/{cmp_uuid}/{wrk_uuid}/{wrka_uuid}:
     *   get:
     *     summary: Obtener adjunto de trabajo por ID
     *     tags: [Work Attachments]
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
     *         name: wrka_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Adjunto retornado.
     */
    app.get(`/${process.env.BASE_URL_API}/work-attachment/:cmp_uuid/:wrk_uuid/:wrka_uuid`, workAttachmentCtrl.getCtrl);

    /**
     * @swagger
     * /api/work-attachment:
     *   post:
     *     summary: Crear nuevo adjunto en una orden de trabajo
     *     tags: [Work Attachments]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/WorkAttachmentEntity'
     *     responses:
     *       200:
     *         description: Adjunto creado con éxito.
     */
    app.post(`/${process.env.BASE_URL_API}/work-attachment`, workAttachmentCtrl.insertCtrl);

    /**
     * @swagger
     * /api/work-attachment/{cmp_uuid}/{wrk_uuid}/{wrka_uuid}:
     *   put:
     *     summary: Actualizar información de un adjunto
     *     tags: [Work Attachments]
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
     *         name: wrka_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/WorkAttachmentEntity'
     *     responses:
     *       200:
     *         description: Adjunto actualizado.
     */
    app.put(`/${process.env.BASE_URL_API}/work-attachment/:cmp_uuid/:wrk_uuid/:wrka_uuid`, workAttachmentCtrl.updateCtrl);

    /**
     * @swagger
     * /api/work-attachment/{cmp_uuid}/{wrk_uuid}/{wrka_uuid}:
     *   delete:
     *     summary: Eliminar adjunto de orden de trabajo
     *     tags: [Work Attachments]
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
     *         name: wrka_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Adjunto eliminado.
     */
    app.delete(`/${process.env.BASE_URL_API}/work-attachment/:cmp_uuid/:wrk_uuid/:wrka_uuid`, workAttachmentCtrl.deleteCtrl);
}

export default configureWorkAttachmentRoutes;