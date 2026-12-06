import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/company/sequelize-company.repository";
import { CompanyUseCase } from "../../../application/company/company-use-case";
import { CompanyController } from "../../controller/company/company.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureCompanyRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeCompanyRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const companyUseCase = new CompanyUseCase(sequelizeCompanyRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const companyCtrl = new CompanyController(companyUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/companies/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de empresas
     *     description: Retorna la lista de empresas registradas con soporte de filtro y paginación.
     *     tags: [Companies]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: filter
     *         required: false
     *         schema:
     *           type: string
     *         description: Texto de filtro
     *       - in: path
     *         name: page
     *         required: false
     *         schema:
     *           type: integer
     *         description: Número de página
     *       - in: path
     *         name: perPage
     *         required: false
     *         schema:
     *           type: integer
     *         description: Cantidad de registros por página
     *     responses:
     *       200:
     *         description: Empresas retornadas exitosamente.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Error al obtener las empresas.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiError'
     */
    app.get(`/${process.env.BASE_URL_API}/companies/:filter?/:page?/:perPage?`, companyCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/company/{cmp_uuid}:
     *   get:
     *     summary: Obtener detalle de una empresa
     *     description: Retorna la información de una empresa por su UUID.
     *     tags: [Companies]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID de la empresa
     *     responses:
     *       200:
     *         description: Empresa retornada con éxito.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Error al recuperar o UUID faltante.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiError'
     */
    app.get(`/${process.env.BASE_URL_API}/company/:cmp_uuid`, companyCtrl.getCtrl);

    /**
     * @swagger
     * /api/company:
     *   post:
     *     summary: Crear una nueva empresa
     *     description: Registra una nueva empresa en el sistema.
     *     tags: [Companies]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateCompanyDto'
     *     responses:
     *       200:
     *         description: Empresa creada con éxito.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Nombre faltante o empresa ya existente.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiError'
     */
    app.post(`/${process.env.BASE_URL_API}/company`, companyCtrl.insertCtrl);

    /**
     * @swagger
     * /api/company/{cmp_uuid}:
     *   put:
     *     summary: Actualizar una empresa
     *     description: Modifica los datos de una empresa existente.
     *     tags: [Companies]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID de la empresa a actualizar
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateCompanyDto'
     *     responses:
     *       200:
     *         description: Empresa actualizada exitosamente.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Error en la actualización o nombre duplicado.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiError'
     */
    app.put(`/${process.env.BASE_URL_API}/company/:cmp_uuid`, companyCtrl.updateCtrl);

    /**
     * @swagger
     * /api/company/{cmp_uuid}:
     *   delete:
     *     summary: Eliminar una empresa
     *     description: Da de baja una empresa por su UUID.
     *     tags: [Companies]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID de la empresa a eliminar
     *     responses:
     *       200:
     *         description: Empresa eliminada con éxito.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Error al eliminar o UUID no provisto.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiError'
     */
    app.delete(`/${process.env.BASE_URL_API}/company/:cmp_uuid`, companyCtrl.deleteCtrl);
}

export default configureCompanyRoutes;