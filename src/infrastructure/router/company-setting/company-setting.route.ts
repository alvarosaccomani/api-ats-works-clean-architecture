import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository as SequelizeCompanySettingRepository } from "../../repository/company-setting/sequelize-company-setting.repository";
import { CompanySettingUseCase } from "../../../application/company-setting/company-setting-use-case";
import { CompanySettingController } from "../../controller/company-setting/company-setting.controller";
import SocketAdapter from "../../services/socketAdapter";
import { authMiddleware } from "../../middleware/auth.middleware";

function configureCompanySettingRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeCompanySettingRepository = new SequelizeCompanySettingRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const companySettingUseCase = new CompanySettingUseCase(sequelizeCompanySettingRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const companySettingCtrl = new CompanySettingController(companySettingUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/companies-settings/{cmp_uuid}/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de configuraciones de la empresa
     *     tags: [Company Settings]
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
     *         description: Configuraciones retornadas.
     */
    app.get(`/${process.env.BASE_URL_API}/companies-settings/:cmp_uuid/:filter?/:page?/:perPage?`, companySettingCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/company-setting/{cmp_uuid}/{cmps_uuid}:
     *   get:
     *     summary: Obtener configuración por ID
     *     tags: [Company Settings]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: cmps_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Configuración retornada.
     */
    app.get(`/${process.env.BASE_URL_API}/company-setting/:cmp_uuid/:cmps_uuid`, companySettingCtrl.getCtrl);

    /**
     * @swagger
     * /api/company-setting:
     *   post:
     *     summary: Crear nueva configuración de empresa
     *     tags: [Company Settings]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CompanySettingEntity'
     *     responses:
     *       200:
     *         description: Configuración creada.
     */
    app.post(`/${process.env.BASE_URL_API}/company-setting`, authMiddleware, companySettingCtrl.insertCtrl);

    /**
     * @swagger
     * /api/company-setting/{cmp_uuid}/{cmps_uuid}:
     *   put:
     *     summary: Actualizar configuración de empresa
     *     tags: [Company Settings]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: cmps_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CompanySettingEntity'
     *     responses:
     *       200:
     *         description: Configuración actualizada.
     */
    app.put(`/${process.env.BASE_URL_API}/company-setting/:cmp_uuid/:cmps_uuid`, authMiddleware, companySettingCtrl.updateCtrl);

    /**
     * @swagger
     * /api/company-setting/{cmp_uuid}/{cmps_uuid}:
     *   delete:
     *     summary: Eliminar configuración de empresa
     *     tags: [Company Settings]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: cmps_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Configuración eliminada.
     */
    app.delete(`/${process.env.BASE_URL_API}/company-setting/:cmp_uuid/:cmps_uuid`, authMiddleware, companySettingCtrl.deleteCtrl);
}

export default configureCompanySettingRoutes;
