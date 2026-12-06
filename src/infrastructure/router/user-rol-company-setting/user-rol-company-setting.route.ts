import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository as SequelizeUserRolCompanySettingRepository } from "../../repository/user-rol-company-setting/sequelize-user-rol-company-setting.repository";
import { UserRolCompanySettingUseCase } from "../../../application/user-rol-company-setting/user-rol-company-setting-use-case";
import { UserRolCompanySettingController } from "../../controller/user-rol-company-setting/user-rol-company-setting.controller";
import SocketAdapter from "../../services/socketAdapter";
import { authMiddleware } from "../../middleware/auth.middleware";

function configureUserRolCompanySettingRoutes(app: Express, socketAdapter: SocketAdapter) {
    const repository = new SequelizeUserRolCompanySettingRepository();
    const useCase = new UserRolCompanySettingUseCase(repository, timezoneConverter);
    const controller = new UserRolCompanySettingController(useCase, socketAdapter);
    
    /**
     * @swagger
     * /api/user-roles-companies-settings/{cmp_uuid}/{usr_uuid}/{rol_uuid}/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener configuraciones de rol de usuario en empresa
     *     tags: [User Roles Company Settings]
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
     *         description: Configuraciones retornadas.
     */
    app.get(`/${process.env.BASE_URL_API}/user-roles-companies-settings/:cmp_uuid/:usr_uuid/:rol_uuid/:filter?/:page?/:perPage?`, controller.getAllCtrl);

    /**
     * @swagger
     * /api/user-roles-company-setting/{cmp_uuid}/{usr_uuid}/{rol_uuid}/{usrrolcmpset_uuid}:
     *   get:
     *     summary: Obtener configuración específica
     *     tags: [User Roles Company Settings]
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
     *       - in: path
     *         name: usrrolcmpset_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Configuración retornada.
     */
    app.get(`/${process.env.BASE_URL_API}/user-roles-company-setting/:cmp_uuid/:usr_uuid/:rol_uuid/:usrrolcmpset_uuid`, controller.getCtrl);

    /**
     * @swagger
     * /api/user-roles-company-setting:
     *   post:
     *     summary: Crear configuración de rol de usuario
     *     tags: [User Roles Company Settings]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UserRolCompanySettingEntity'
     *     responses:
     *       200:
     *         description: Configuración creada.
     */
    app.post(`/${process.env.BASE_URL_API}/user-roles-company-setting`, authMiddleware, controller.insertCtrl);

    /**
     * @swagger
     * /api/user-roles-company-setting/{cmp_uuid}/{usr_uuid}/{rol_uuid}/{usrrolcmpset_uuid}:
     *   put:
     *     summary: Actualizar configuración
     *     tags: [User Roles Company Settings]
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
     *       - in: path
     *         name: usrrolcmpset_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UserRolCompanySettingEntity'
     *     responses:
     *       200:
     *         description: Configuración actualizada.
     */
    app.put(`/${process.env.BASE_URL_API}/user-roles-company-setting/:cmp_uuid/:usr_uuid/:rol_uuid/:usrrolcmpset_uuid`, authMiddleware, controller.updateCtrl);

    /**
     * @swagger
     * /api/user-roles-company-setting/{cmp_uuid}/{usr_uuid}/{rol_uuid}/{usrrolcmpset_uuid}:
     *   delete:
     *     summary: Eliminar configuración
     *     tags: [User Roles Company Settings]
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
     *       - in: path
     *         name: usrrolcmpset_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Configuración eliminada.
     */
    app.delete(`/${process.env.BASE_URL_API}/user-roles-company-setting/:cmp_uuid/:usr_uuid/:rol_uuid/:usrrolcmpset_uuid`, authMiddleware, controller.deleteCtrl);
}

export default configureUserRolCompanySettingRoutes;
