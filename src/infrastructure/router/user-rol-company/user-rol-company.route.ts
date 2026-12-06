import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/user-rol-company/sequelize-user-rol-company.repository";
import { UserRolCompanyUseCase } from "../../../application/user-rol-company/user-rol-company-use-case";
import { UserRolCompanyController } from "../../controller/user-rol-company/user-rol-company.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureUserRolCompanyRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeUserRolCompanyRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const userRolCompanyUseCase = new UserRolCompanyUseCase(sequelizeUserRolCompanyRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const userRolCompanyCtrl = new UserRolCompanyController(userRolCompanyUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/user-roles-company/{cmp_uuid}/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener asignaciones de roles a usuarios por empresa
     *     tags: [User Roles Company]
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
     *         description: Asignaciones retornadas.
     */
    app.get(`/${process.env.BASE_URL_API}/user-roles-company/:cmp_uuid/:filter?/:page?/:perPage?`, userRolCompanyCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/user-rol-company/{cmp_uuid}/{usr_uuid}/{rol_uuid}:
     *   get:
     *     summary: Obtener asignación de rol-usuario-empresa por IDs
     *     tags: [User Roles Company]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: usr_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: rol_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Asignación retornada.
     */
    app.get(`/${process.env.BASE_URL_API}/user-rol-company/:cmp_uuid/:usr_uuid/:rol_uuid`, userRolCompanyCtrl.getCtrl);

    /**
     * @swagger
     * /api/user-rol-company:
     *   post:
     *     summary: Asignar un rol a un usuario en una empresa
     *     tags: [User Roles Company]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UserRolCompanyEntity'
     *     responses:
     *       200:
     *         description: Rol asignado.
     */
    app.post(`/${process.env.BASE_URL_API}/user-rol-company`, userRolCompanyCtrl.insertCtrl);

    /**
     * @swagger
     * /api/user-rol-company/{cmp_uuid}/{usr_uuid}/{rol_uuid}:
     *   put:
     *     summary: Actualizar estado de rol asignado a un usuario en empresa
     *     tags: [User Roles Company]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: usr_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: rol_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UserRolCompanyEntity'
     *     responses:
     *       200:
     *         description: Asignación actualizada.
     */
    app.put(`/${process.env.BASE_URL_API}/user-rol-company/:cmp_uuid/:usr_uuid/:rol_uuid`, userRolCompanyCtrl.updateCtrl);

    /**
     * @swagger
     * /api/user-rol-company/{cmp_uuid}/{usr_uuid}/{rol_uuid}:
     *   delete:
     *     summary: Desvincular rol de usuario en empresa
     *     tags: [User Roles Company]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: usr_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: rol_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Rol desvinculado.
     */
    app.delete(`/${process.env.BASE_URL_API}/user-rol-company/:cmp_uuid/:usr_uuid/:rol_uuid`, userRolCompanyCtrl.deleteCtrl);

    /**
     * @swagger
     * /api/user-roles-company-by-user/{usr_uuid}:
     *   get:
     *     summary: Obtener empresas y roles asociados a un usuario
     *     tags: [User Roles Company]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: usr_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Empresas y roles del usuario.
     */
    app.get(`/${process.env.BASE_URL_API}/user-roles-company-by-user/:usr_uuid`, userRolCompanyCtrl.getUserRolesCompanyByUserCtrl);

    /**
     * @swagger
     * /api/user-roles-company-by-company-user/{cmp_uuid}/{usr_uuid}:
     *   get:
     *     summary: Obtener roles de un usuario en una empresa específica
     *     tags: [User Roles Company]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: usr_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Roles del usuario en la empresa.
     */
    app.get(`/${process.env.BASE_URL_API}/user-roles-company-by-company-user/:cmp_uuid/:usr_uuid`, userRolCompanyCtrl.getUserRolesCompanyByCompanyUserCtrl);
}

export default configureUserRolCompanyRoutes;