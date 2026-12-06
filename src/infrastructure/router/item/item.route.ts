import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/item/sequelize-item.repository";
import { ItemUseCase } from "../../../application/item/item-use-case";
import { ItemController } from "../../controller/item/item.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureItemRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeItemRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const itemUseCase = new ItemUseCase(sequelizeItemRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const itemCtrl = new ItemController(itemUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/items/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener catálogo maestro de ítems
     *     tags: [Items]
     *     security:
     *       - bearerAuth: []
     *     parameters:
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
     *         description: Ítems retornados con éxito.
     */
    app.get(`/${process.env.BASE_URL_API}/items/:filter?/:page?/:perPage?`, itemCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/item/{itm_uuid}:
     *   get:
     *     summary: Obtener detalle de un ítem por UUID
     *     tags: [Items]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: itm_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Ítem retornado con éxito.
     */
    app.get(`/${process.env.BASE_URL_API}/item/:itm_uuid`, itemCtrl.getCtrl);

    /**
     * @swagger
     * /api/item:
     *   post:
     *     summary: Crear un nuevo ítem en el catálogo
     *     tags: [Items]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/ItemEntity'
     *     responses:
     *       200:
     *         description: Ítem creado con éxito.
     */
    app.post(`/${process.env.BASE_URL_API}/item`, itemCtrl.insertCtrl);

    /**
     * @swagger
     * /api/item/{itm_uuid}:
     *   put:
     *     summary: Actualizar un ítem existente
     *     tags: [Items]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: itm_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/ItemEntity'
     *     responses:
     *       200:
     *         description: Ítem actualizado con éxito.
     */
    app.put(`/${process.env.BASE_URL_API}/item/:itm_uuid`, itemCtrl.updateCtrl);

    /**
     * @swagger
     * /api/item/{itm_uuid}:
     *   delete:
     *     summary: Eliminar un ítem del catálogo
     *     tags: [Items]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: itm_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Ítem eliminado.
     */
    app.delete(`/${process.env.BASE_URL_API}/item/:itm_uuid`, itemCtrl.deleteCtrl);
}

export default configureItemRoutes;