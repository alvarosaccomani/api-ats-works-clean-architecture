import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/type-work/sequelize-type-work.repository";
import { TypeWorkUseCase } from "../../../application/type-work/type-work-use-case";
import { TypeWorkController } from "../../controller/type-work/type-work.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureTypeWorkRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeTypeWorkRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const typeWorkUseCase = new TypeWorkUseCase(sequelizeTypeWorkRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const typeWorkCtrl = new TypeWorkController(typeWorkUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/type-works/{cmp_uuid}/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de tipos de trabajo
     *     description: Retorna los tipos de trabajo configurados para una empresa.
     *     tags: [Type Works]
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
     *         description: Tipos de trabajo retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/type-works/:cmp_uuid/:filter?/:page?/:perPage?`, typeWorkCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/type-works/{cmp_uuid}/{twrk_uuid}:
     *   get:
     *     summary: Obtener tipo de trabajo por ID
     *     tags: [Type Works]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: twrk_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Tipo de trabajo retornado.
     */
    app.get(`/${process.env.BASE_URL_API}/type-works/:cmp_uuid/:twrk_uuid`, typeWorkCtrl.getCtrl);

    /**
     * @swagger
     * /api/type-works:
     *   post:
     *     summary: Crear nuevo tipo de trabajo
     *     tags: [Type Works]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/TypeWorkEntity'
     *     responses:
     *       200:
     *         description: Tipo de trabajo creado.
     */
    app.post(`/${process.env.BASE_URL_API}/type-works`, typeWorkCtrl.insertCtrl);

    /**
     * @swagger
     * /api/type-works/{cmp_uuid}/{twrk_uuid}:
     *   put:
     *     summary: Actualizar tipo de trabajo
     *     tags: [Type Works]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: twrk_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/TypeWorkEntity'
     *     responses:
     *       200:
     *         description: Tipo de trabajo actualizado.
     */
    app.put(`/${process.env.BASE_URL_API}/type-works/:cmp_uuid/:twrk_uuid`, typeWorkCtrl.updateCtrl);

    /**
     * @swagger
     * /api/type-works/{cmp_uuid}/{twrk_uuid}:
     *   delete:
     *     summary: Eliminar tipo de trabajo
     *     tags: [Type Works]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: twrk_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Tipo de trabajo eliminado.
     */
    app.delete(`/${process.env.BASE_URL_API}/type-works/:cmp_uuid/:twrk_uuid`, typeWorkCtrl.deleteCtrl);
}

export default configureTypeWorkRoutes;
