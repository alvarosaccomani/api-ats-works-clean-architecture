import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/resource-module/sequelize-resource-module.repository";
import { ResourceModuleUseCase } from "../../../application/resource-module/resource-module-use-case";
import { ResourceModuleController } from "../../controller/resource-module/resource-module.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureResourceModuleRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeResourceModuleRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const resourceModuleUseCase = new ResourceModuleUseCase(sequelizeResourceModuleRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const resourceModuleCtrl = new ResourceModuleController(resourceModuleUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/resources-modules/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de módulos de recursos
     *     tags: [Resource Modules]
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
     *         description: Módulos retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/resources-modules/:filter?/:page?/:perPage?`, resourceModuleCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/resource-module/{remo_uuid}:
     *   get:
     *     summary: Obtener módulo por ID
     *     tags: [Resource Modules]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: remo_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Módulo retornado.
     */
    app.get(`/${process.env.BASE_URL_API}/resource-module/:remo_uuid`, resourceModuleCtrl.getCtrl);

    /**
     * @swagger
     * /api/resource-module:
     *   post:
     *     summary: Crear nuevo módulo de recurso
     *     tags: [Resource Modules]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/ResourceModuleEntity'
     *     responses:
     *       200:
     *         description: Módulo creado.
     */
    app.post(`/${process.env.BASE_URL_API}/resource-module`, resourceModuleCtrl.insertCtrl);

    /**
     * @swagger
     * /api/resource-module/{remo_uuid}:
     *   put:
     *     summary: Actualizar módulo de recurso
     *     tags: [Resource Modules]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: remo_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/ResourceModuleEntity'
     *     responses:
     *       200:
     *         description: Módulo actualizado.
     */
    app.put(`/${process.env.BASE_URL_API}/resource-module/:remo_uuid`, resourceModuleCtrl.updateCtrl);

    /**
     * @swagger
     * /api/resource-module/{remo_uuid}:
     *   delete:
     *     summary: Eliminar módulo de recurso
     *     tags: [Resource Modules]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: remo_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Módulo eliminado.
     */
    app.delete(`/${process.env.BASE_URL_API}/resource-module/:remo_uuid`, resourceModuleCtrl.deleteCtrl);
}

export default configureResourceModuleRoutes;
