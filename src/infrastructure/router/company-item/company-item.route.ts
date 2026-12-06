import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/company-item/sequelize-company-item.repository";
import { CompanyItemUseCase } from "../../../application/company-item/company-item-use-case";
import { CompanyItemController } from "../../controller/company-item/company-item.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureCompanyItemRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeCompanyItemRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const companyItemUseCase = new CompanyItemUseCase(sequelizeCompanyItemRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const companyItemCtrl = new CompanyItemController(companyItemUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/company-items/{cmp_uuid}/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener ítems asignados a una empresa
     *     tags: [Company Items]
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
     *         description: Ítems de la empresa retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/company-items/:cmp_uuid/:filter?/:page?/:perPage?`, companyItemCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/company-item/{cmp_uuid}/{itm_uuid}/{cmpitm_uuid}:
     *   get:
     *     summary: Obtener ítem asignado por ID
     *     tags: [Company Items]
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
     *     responses:
     *       200:
     *         description: Ítem retornado con éxito.
     */
    app.get(`/${process.env.BASE_URL_API}/company-item/:cmp_uuid/:itm_uuid/:cmpitm_uuid`, companyItemCtrl.getCtrl);

    /**
     * @swagger
     * /api/company-item:
     *   post:
     *     summary: Asignar un ítem a una empresa
     *     tags: [Company Items]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CompanyItemEntity'
     *     responses:
     *       200:
     *         description: Ítem asignado con éxito.
     */
    app.post(`/${process.env.BASE_URL_API}/company-item`, companyItemCtrl.insertCtrl);

    /**
     * @swagger
     * /api/company-item/{cmp_uuid}/{itm_uuid}/{cmpitm_uuid}:
     *   put:
     *     summary: Actualizar asignación de ítem de empresa
     *     tags: [Company Items]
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
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CompanyItemEntity'
     *     responses:
     *       200:
     *         description: Asignación actualizada.
     */
    app.put(`/${process.env.BASE_URL_API}/company-item/:cmp_uuid/:itm_uuid/:cmpitm_uuid`, companyItemCtrl.updateCtrl);

    /**
     * @swagger
     * /api/company-item/{cmp_uuid}/{itm_uuid}/{cmpitm_uuid}:
     *   delete:
     *     summary: Desvincular ítem de la empresa
     *     tags: [Company Items]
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
     *     responses:
     *       200:
     *         description: Ítem desvinculado.
     */
    app.delete(`/${process.env.BASE_URL_API}/company-item/:cmp_uuid/:itm_uuid/:cmpitm_uuid`, companyItemCtrl.deleteCtrl);
}

export default configureCompanyItemRoutes;