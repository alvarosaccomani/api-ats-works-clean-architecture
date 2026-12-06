import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/resource-type/sequelize-resource-type.repository";
import { ResourceTypeUseCase } from "../../../application/resource-type/resource-type-use-case";
import { ResourceTypeController } from "../../controller/resource-type/resource-type.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureResourceTypeRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeResourceTypeRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const resourceTypeUseCase = new ResourceTypeUseCase(sequelizeResourceTypeRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const resourceTypeCtrl = new ResourceTypeController(resourceTypeUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/resources-types/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de tipos de recursos
     *     tags: [Resource Types]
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
     *         description: Tipos de recursos retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/resources-types/:filter?/:page?/:perPage?`, resourceTypeCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/resource-type/{rety_uuid}:
     *   get:
     *     summary: Obtener tipo de recurso por ID
     *     tags: [Resource Types]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: rety_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Tipo de recurso retornado.
     */
    app.get(`/${process.env.BASE_URL_API}/resource-type/:rety_uuid`, resourceTypeCtrl.getCtrl);

    /**
     * @swagger
     * /api/resource-type:
     *   post:
     *     summary: Crear nuevo tipo de recurso
     *     tags: [Resource Types]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/ResourceTypeEntity'
     *     responses:
     *       200:
     *         description: Tipo de recurso creado.
     */
    app.post(`/${process.env.BASE_URL_API}/resource-type`, resourceTypeCtrl.insertCtrl);

    /**
     * @swagger
     * /api/resource-type/{rety_uuid}:
     *   put:
     *     summary: Actualizar tipo de recurso
     *     tags: [Resource Types]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: rety_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/ResourceTypeEntity'
     *     responses:
     *       200:
     *         description: Tipo de recurso actualizado.
     */
    app.put(`/${process.env.BASE_URL_API}/resource-type/:rety_uuid`, resourceTypeCtrl.updateCtrl);

    /**
     * @swagger
     * /api/resource-type/{rety_uuid}:
     *   delete:
     *     summary: Eliminar tipo de recurso
     *     tags: [Resource Types]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: rety_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Tipo de recurso eliminado.
     */
    app.delete(`/${process.env.BASE_URL_API}/resource-type/:rety_uuid`, resourceTypeCtrl.deleteCtrl);
}

export default configureResourceTypeRoutes;
