import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/group-detail-model-item/sequelize-group-detail-model-item.repository";
import { GroupDetailModelItemUseCase } from "../../../application/group-detail-model-item/group-detail-model-item-use-case";
import { GroupDetailModelItemController } from "../../controller/group-detail-model-item/group-detail-model-item.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureGroupDetailModelItemRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeGroupDetailModelItemRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const groupDetailModelItemUseCase = new GroupDetailModelItemUseCase(sequelizeGroupDetailModelItemRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const groupDetailModelItemCtrl = new GroupDetailModelItemController(groupDetailModelItemUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/group-detail-model-items/{cmp_uuid}/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de grupos de atributos de modelo
     *     tags: [Group Detail Model Items]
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
     *         description: Grupos de atributos retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/group-detail-model-items/:cmp_uuid/:filter?/:page?/:perPage?`, groupDetailModelItemCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/group-detail-model-item/{cmp_uuid}/{itm_uuid}/{cmpitm_uuid}/{mitm_uuid}/{gdmitm_uuid}:
     *   get:
     *     summary: Obtener grupo de atributos por ID
     *     tags: [Group Detail Model Items]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: itm_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: cmpitm_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: mitm_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: gdmitm_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Grupo de atributos retornado.
     */
    app.get(`/${process.env.BASE_URL_API}/group-detail-model-item/:cmp_uuid/:itm_uuid/:cmpitm_uuid/:mitm_uuid/:gdmitm_uuid`, groupDetailModelItemCtrl.getCtrl);

    /**
     * @swagger
     * /api/group-detail-model-item:
     *   post:
     *     summary: Crear nuevo grupo de atributos
     *     tags: [Group Detail Model Items]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/GroupDetailModelItemEntity'
     *     responses:
     *       200:
     *         description: Grupo creado con éxito.
     */
    app.post(`/${process.env.BASE_URL_API}/group-detail-model-item`, groupDetailModelItemCtrl.insertCtrl);

    /**
     * @swagger
     * /api/group-detail-model-item/{cmp_uuid}/{itm_uuid}/{cmpitm_uuid}/{mitm_uuid}/{gdmitm_uuid}:
     *   put:
     *     summary: Actualizar grupo de atributos
     *     tags: [Group Detail Model Items]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: itm_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: cmpitm_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: mitm_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: gdmitm_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/GroupDetailModelItemEntity'
     *     responses:
     *       200:
     *         description: Grupo actualizado.
     */
    app.put(`/${process.env.BASE_URL_API}/group-detail-model-item/:cmp_uuid/:itm_uuid/:cmpitm_uuid/:mitm_uuid/:gdmitm_uuid`, groupDetailModelItemCtrl.updateCtrl);

    /**
     * @swagger
     * /api/group-detail-model-item/{cmp_uuid}/{itm_uuid}/{cmpitm_uuid}/{mitm_uuid}/{gdmitm_uuid}:
     *   delete:
     *     summary: Eliminar grupo de atributos
     *     tags: [Group Detail Model Items]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: itm_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: cmpitm_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: mitm_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: gdmitm_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Grupo eliminado.
     */
    app.delete(`/${process.env.BASE_URL_API}/group-detail-model-item/:cmp_uuid/:itm_uuid/:cmpitm_uuid/:mitm_uuid/:gdmitm_uuid`, groupDetailModelItemCtrl.deleteCtrl);
}

export default configureGroupDetailModelItemRoutes;