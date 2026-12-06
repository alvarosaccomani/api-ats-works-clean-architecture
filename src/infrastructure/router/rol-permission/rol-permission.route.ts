import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/rol-permission/sequelize-rol-permission.repository";
import { RolPermissionUseCase } from "../../../application/rol-permission/rol-permission-use-case";
import { RolPermissionController } from "../../controller/rol-permission/rol-permission.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureRolPermissionRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeRolPermissionRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const rolPermissionUseCase = new RolPermissionUseCase(sequelizeRolPermissionRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const rolPermissionCtrl = new RolPermissionController(rolPermissionUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/rol-permissions/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de relaciones rol-permiso
     *     tags: [Role Permissions]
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
     *         description: Asignaciones de permisos retornadas.
     */
    app.get(`/${process.env.BASE_URL_API}/rol-permissions/:filter?/:page?/:perPage?`, rolPermissionCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/rol-permission/{rol_uuid}/{per_uuid}:
     *   get:
     *     summary: Obtener relación rol-permiso específica
     *     tags: [Role Permissions]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: rol_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: per_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Relación retornada.
     */
    app.get(`/${process.env.BASE_URL_API}/rol-permission/:rol_uuid/:per_uuid`, rolPermissionCtrl.getCtrl);

    /**
     * @swagger
     * /api/rol-permission:
     *   post:
     *     summary: Asignar permiso a un rol
     *     tags: [Role Permissions]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/RolPermissionEntity'
     *     responses:
     *       200:
     *         description: Permiso asignado al rol.
     */
    app.post(`/${process.env.BASE_URL_API}/rol-permission`, rolPermissionCtrl.insertCtrl);

    /**
     * @swagger
     * /api/rol-permission/{rol_uuid}/{per_uuid}:
     *   put:
     *     summary: Actualizar estado de asignación rol-permiso
     *     tags: [Role Permissions]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: rol_uuid
     *         required: true
     *         schema:
     *           type: string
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
     *             $ref: '#/components/schemas/RolPermissionEntity'
     *     responses:
     *       200:
     *         description: Asignación actualizada.
     */
    app.put(`/${process.env.BASE_URL_API}/rol-permission/:rol_uuid/:per_uuid`, rolPermissionCtrl.updateCtrl);

    /**
     * @swagger
     * /api/rol-permission/{rol_uuid}/{per_uuid}:
     *   delete:
     *     summary: Revocar permiso de un rol
     *     tags: [Role Permissions]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: rol_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: per_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Permiso revocado.
     */
    app.delete(`/${process.env.BASE_URL_API}/rol-permission/:rol_uuid/:per_uuid`, rolPermissionCtrl.deleteCtrl);

    /**
     * @swagger
     * /api/rol-permissions-by-role/{rol_uuid}:
     *   get:
     *     summary: Obtener todos los permisos asignados a un rol
     *     tags: [Role Permissions]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: rol_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Lista de permisos del rol.
     */
    app.get(`/${process.env.BASE_URL_API}/rol-permissions-by-role/:rol_uuid`, rolPermissionCtrl.getRolPermissionsByRolCtrl);

    /**
     * @swagger
     * /api/rol-permissions-by-permission/{per_uuid}:
     *   get:
     *     summary: Obtener todos los roles que poseen un permiso
     *     tags: [Role Permissions]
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
     *         description: Lista de roles asociados al permiso.
     */
    app.get(`/${process.env.BASE_URL_API}/rol-permissions-by-permission/:per_uuid`, rolPermissionCtrl.getRolPermissionsByPermissionCtrl);
}

export default configureRolPermissionRoutes;
