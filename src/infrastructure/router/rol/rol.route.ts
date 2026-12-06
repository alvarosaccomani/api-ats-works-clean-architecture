import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/rol/sequelize-rol.repository";
import { RolUseCase } from "../../../application/rol/rol-use-case";
import { RolController } from "../../controller/rol/rol.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureRolRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeRolRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const rolUseCase = new RolUseCase(sequelizeRolRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const rolCtrl = new RolController(rolUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/roles/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de roles
     *     tags: [Roles]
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
     *         description: Roles retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/roles/:filter?/:page?/:perPage?`, rolCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/rol/{rol_uuid}:
     *   get:
     *     summary: Obtener rol por ID
     *     tags: [Roles]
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
     *         description: Rol retornado.
     */
    app.get(`/${process.env.BASE_URL_API}/rol/:rol_uuid`, rolCtrl.getCtrl);

    /**
     * @swagger
     * /api/rol:
     *   post:
     *     summary: Crear nuevo rol
     *     tags: [Roles]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/RolEntity'
     *     responses:
     *       200:
     *         description: Rol creado.
     */
    app.post(`/${process.env.BASE_URL_API}/rol`, rolCtrl.insertCtrl);

    /**
     * @swagger
     * /api/rol/{rol_uuid}:
     *   put:
     *     summary: Actualizar rol
     *     tags: [Roles]
     *     security:
     *       - bearerAuth: []
     *     parameters:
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
     *             $ref: '#/components/schemas/RolEntity'
     *     responses:
     *       200:
     *         description: Rol actualizado.
     */
    app.put(`/${process.env.BASE_URL_API}/rol/:rol_uuid`, rolCtrl.updateCtrl);

    /**
     * @swagger
     * /api/rol/{rol_uuid}:
     *   delete:
     *     summary: Eliminar rol
     *     tags: [Roles]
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
     *         description: Rol eliminado.
     */
    app.delete(`/${process.env.BASE_URL_API}/rol/:rol_uuid`, rolCtrl.deleteCtrl);
}

export default configureRolRoutes;