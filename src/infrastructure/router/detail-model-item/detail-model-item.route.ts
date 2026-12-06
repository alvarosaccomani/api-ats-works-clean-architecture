import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/detail-model-item/sequelize-detail-model-item.repository";
import { DetailModelItemUseCase } from "../../../application/detail-model-item/detail-model-item-use-case";
import { DetailModelItemController } from "../../controller/detail-model-item/detail-model-item.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureDetailModelItemRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeDetailModelItemRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const detailModelItemUseCase = new DetailModelItemUseCase(sequelizeDetailModelItemRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const detailModelItemCtrl = new DetailModelItemController(detailModelItemUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/detail-model-items/{cmp_uuid}/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de atributos/detalles de modelos de ítems
     *     tags: [Detail Model Items]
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
     *         description: Atributos retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/detail-model-items/:cmp_uuid/:filter?/:page?/:perPage?`, detailModelItemCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/detail-model-item/{cmp_uuid}/{itm_uuid}/{cmpitm_uuid}/{mitm_uuid}/{dmitm_uuid}:
     *   get:
     *     summary: Obtener detalle de atributo de modelo
     *     tags: [Detail Model Items]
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
     *         name: dmitm_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Atributo retornado.
     */
    app.get(`/${process.env.BASE_URL_API}/detail-model-item/:cmp_uuid/:itm_uuid/:cmpitm_uuid/:mitm_uuid/:dmitm_uuid`, detailModelItemCtrl.getCtrl);

    /**
     * @swagger
     * /api/detail-model-item:
     *   post:
     *     summary: Crear nuevo atributo en modelo de ítem
     *     tags: [Detail Model Items]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/DetailModelItemEntity'
     *     responses:
     *       200:
     *         description: Atributo creado con éxito.
     */
    app.post(`/${process.env.BASE_URL_API}/detail-model-item`, detailModelItemCtrl.insertCtrl);

    /**
     * @swagger
     * /api/detail-model-item/{cmp_uuid}/{itm_uuid}/{cmpitm_uuid}/{mitm_uuid}/{dmitm_uuid}:
     *   put:
     *     summary: Actualizar atributo de modelo de ítem
     *     tags: [Detail Model Items]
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
     *         name: dmitm_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/DetailModelItemEntity'
     *     responses:
     *       200:
     *         description: Atributo actualizado.
     */
    app.put(`/${process.env.BASE_URL_API}/detail-model-item/:cmp_uuid/:itm_uuid/:cmpitm_uuid/:mitm_uuid/:dmitm_uuid`, detailModelItemCtrl.updateCtrl);

    /**
     * @swagger
     * /api/detail-model-item/{cmp_uuid}/{itm_uuid}/{cmpitm_uuid}/{mitm_uuid}/{dmitm_uuid}:
     *   delete:
     *     summary: Eliminar atributo de modelo de ítem
     *     tags: [Detail Model Items]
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
     *         name: dmitm_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Atributo eliminado.
     */
    app.delete(`/${process.env.BASE_URL_API}/detail-model-item/:cmp_uuid/:itm_uuid/:cmpitm_uuid/:mitm_uuid/:dmitm_uuid`, detailModelItemCtrl.deleteCtrl);
}

export default configureDetailModelItemRoutes;