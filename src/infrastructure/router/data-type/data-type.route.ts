import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/data-type/sequelize-data-type.repository";
import { DataTypeUseCase } from "../../../application/data-type/data-type-use-case";
import { DataTypeController } from "../../controller/data-type/data-type.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureDataTypeRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeDataTypeRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */

    const dataTypeUseCase = new DataTypeUseCase(sequelizeDataTypeRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const dataTypeCtrl = new DataTypeController(dataTypeUseCase, socketAdapter);

    /**
     * @swagger
     * /api/data-types/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de tipos de datos
     *     tags: [Data Types]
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
     *         description: Tipos de datos retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/data-types/:filter?/:page?/:perPage?`, dataTypeCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/data-type/{dtp_uuid}:
     *   get:
     *     summary: Obtener tipo de dato por ID
     *     tags: [Data Types]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: dtp_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Tipo de dato retornado.
     */
    app.get(`/${process.env.BASE_URL_API}/data-type/:dtp_uuid`, dataTypeCtrl.getCtrl);

    /**
     * @swagger
     * /api/data-type:
     *   post:
     *     summary: Crear nuevo tipo de dato
     *     tags: [Data Types]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/DataTypeEntity'
     *     responses:
     *       200:
     *         description: Tipo de dato creado.
     */
    app.post(`/${process.env.BASE_URL_API}/data-type`, dataTypeCtrl.insertCtrl);

    /**
     * @swagger
     * /api/data-type/{dtp_uuid}:
     *   put:
     *     summary: Actualizar tipo de dato
     *     tags: [Data Types]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: dtp_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/DataTypeEntity'
     *     responses:
     *       200:
     *         description: Tipo de dato actualizado.
     */
    app.put(`/${process.env.BASE_URL_API}/data-type/:dtp_uuid`, dataTypeCtrl.updateCtrl);

    /**
     * @swagger
     * /api/data-type/{dtp_uuid}:
     *   delete:
     *     summary: Eliminar tipo de dato
     *     tags: [Data Types]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: dtp_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Tipo de dato eliminado.
     */
    app.delete(`/${process.env.BASE_URL_API}/data-type/:dtp_uuid`, dataTypeCtrl.deleteCtrl);
}

export default configureDataTypeRoutes;