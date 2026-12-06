import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository as SequelizeModelItemRepository } from "../../repository/model-item/sequelize-model-item.repository";
import { SequelizeRepository as SequelizeDetailModelItemRepository } from "../../repository/detail-model-item/sequelize-detail-model-item.repository";
import { ModelItemUseCase } from "../../../application/model-item/model-item-use-case";
import { ModelItemController } from "../../controller/model-item/model-item.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureModelItemRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeModelItemRepository = new SequelizeModelItemRepository();
    const sequelizeDetailModelItemRepository = new SequelizeDetailModelItemRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const modelItemUseCase = new ModelItemUseCase(sequelizeModelItemRepository, sequelizeDetailModelItemRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const modelItemCtrl = new ModelItemController(modelItemUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/model-items/{cmp_uuid}/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de modelos de ítems
     *     tags: [Model Items]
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
     *         description: Modelos retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/model-items/:cmp_uuid/:filter?/:page?/:perPage?`, modelItemCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/model-item/{cmp_uuid}/{itm_uuid}/{cmpitm_uuid}/{mitm_uuid}:
     *   get:
     *     summary: Obtener detalle de un modelo de ítem
     *     tags: [Model Items]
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
     *     responses:
     *       200:
     *         description: Modelo retornado.
     */
    app.get(`/${process.env.BASE_URL_API}/model-item/:cmp_uuid/:itm_uuid/:cmpitm_uuid/:mitm_uuid`, modelItemCtrl.getCtrl);

    /**
     * @swagger
     * /api/model-item:
     *   post:
     *     summary: Crear nuevo modelo de ítem
     *     tags: [Model Items]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/ModelItemEntity'
     *     responses:
     *       200:
     *         description: Modelo creado con éxito.
     */
    app.post(`/${process.env.BASE_URL_API}/model-item`, modelItemCtrl.insertCtrl);

    /**
     * @swagger
     * /api/model-item/{cmp_uuid}/{itm_uuid}/{cmpitm_uuid}/{mitm_uuid}:
     *   put:
     *     summary: Actualizar modelo de ítem
     *     tags: [Model Items]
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
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/ModelItemEntity'
     *     responses:
     *       200:
     *         description: Modelo actualizado.
     */
    app.put(`/${process.env.BASE_URL_API}/model-item/:cmp_uuid/:itm_uuid/:cmpitm_uuid/:mitm_uuid`, modelItemCtrl.updateCtrl);

    /**
     * @swagger
     * /api/model-item/{cmp_uuid}/{itm_uuid}/{cmpitm_uuid}/{mitm_uuid}:
     *   delete:
     *     summary: Eliminar modelo de ítem
     *     tags: [Model Items]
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
     *     responses:
     *       200:
     *         description: Modelo eliminado.
     */
    app.delete(`/${process.env.BASE_URL_API}/model-item/:cmp_uuid/:itm_uuid/:cmpitm_uuid/:mitm_uuid`, modelItemCtrl.deleteCtrl);
}

export default configureModelItemRoutes;