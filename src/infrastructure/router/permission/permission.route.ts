import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/permission/sequelize-permission.repository";
import { PermissionUseCase } from "../../../application/permission/permission-use-case";
import { PermissionController } from "../../controller/permission/permission.controller";
import SocketAdapter from "../../services/socketAdapter";

function configurePermissionRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizePermissionRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const permissionUseCase = new PermissionUseCase(sequelizePermissionRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const permissionCtrl = new PermissionController(permissionUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/permissions/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de permisos del sistema
     *     tags: [Permissions]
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
     *         description: Permisos retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/permissions/:filter?/:page?/:perPage?`, permissionCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/permission/{per_uuid}:
     *   get:
     *     summary: Obtener permiso por ID
     *     tags: [Permissions]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: per_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Permiso retornado.
     */
    app.get(`/${process.env.BASE_URL_API}/permission/:per_uuid`, permissionCtrl.getCtrl);

    /**
     * @swagger
     * /api/permission:
     *   post:
     *     summary: Crear nuevo permiso
     *     tags: [Permissions]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/PermissionEntity'
     *     responses:
     *       200:
     *         description: Permiso creado.
     */
    app.post(`/${process.env.BASE_URL_API}/permission`, permissionCtrl.insertCtrl);

    /**
     * @swagger
     * /api/permission/{per_uuid}:
     *   put:
     *     summary: Actualizar permiso
     *     tags: [Permissions]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: per_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/PermissionEntity'
     *     responses:
     *       200:
     *         description: Permiso actualizado.
     */
    app.put(`/${process.env.BASE_URL_API}/permission/:per_uuid`, permissionCtrl.updateCtrl);

    /**
     * @swagger
     * /api/permission/{per_uuid}:
     *   delete:
     *     summary: Eliminar permiso
     *     tags: [Permissions]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: per_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Permiso eliminado.
     */
    app.delete(`/${process.env.BASE_URL_API}/permission/:per_uuid`, permissionCtrl.deleteCtrl);
}

export default configurePermissionRoutes;