import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/address/sequelize-address.repository";
import { AddressUseCase } from "../../../application/address/address-use-case";
import { AddressController } from "../../controller/address/address.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureAddressRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */

    const sequelizeAddressRepository = new SequelizeRepository();

    /*
    *   Iniciar casos de uso
    */

    const addressUseCase = new AddressUseCase(sequelizeAddressRepository, timezoneConverter);

    /*
    *   Iniciar controller
    */

    const addressCtrl = new AddressController(addressUseCase, socketAdapter);

    /**
     * @swagger
     * tags:
     *   name: Addresses
     *   description: Gestión de direcciones de clientes
     */

    /**
     * @swagger
     * /api/addresses/{cmp_uuid}/{cus_uuid}/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener direcciones de un cliente
     *     tags: [Addresses]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: cus_uuid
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
     *         description: Direcciones retornadas exitosamente.
     *       400:
     *         description: Parámetros inválidos.
     */
    app.get(`/${process.env.BASE_URL_API}/addresses/:cmp_uuid/:cus_uuid/:filter?/:page?/:perPage?`, addressCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/address/{cmp_uuid}/{cus_uuid}/{adr_uuid}:
     *   get:
     *     summary: Obtener detalle de una dirección
     *     tags: [Addresses]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: cus_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: adr_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Dirección retornada exitosamente.
     *       400:
     *         description: Error al obtener dirección.
     */
    app.get(`/${process.env.BASE_URL_API}/address/:cmp_uuid/:cus_uuid/:adr_uuid`, addressCtrl.getCtrl);

    /**
     * @swagger
     * /api/address:
     *   post:
     *     summary: Crear una nueva dirección
     *     tags: [Addresses]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/AddressInput'
     *     responses:
     *       200:
     *         description: Dirección creada exitosamente.
     *       400:
     *         description: Error en validación de datos.
     */
    app.post(`/${process.env.BASE_URL_API}/address`, addressCtrl.insertCtrl);

    /**
     * @swagger
     * /api/address/{cmp_uuid}/{cus_uuid}/{adr_uuid}:
     *   put:
     *     summary: Actualizar una dirección existente
     *     tags: [Addresses]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: cus_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: adr_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/AddressInput'
     *     responses:
     *       200:
     *         description: Dirección actualizada exitosamente.
     *       400:
     *         description: Error al actualizar.
     */
    app.put(`/${process.env.BASE_URL_API}/address/:cmp_uuid/:cus_uuid/:adr_uuid`, addressCtrl.updateCtrl);

    /**
     * @swagger
     * /api/address/{cmp_uuid}/{cus_uuid}/{adr_uuid}:
     *   delete:
     *     summary: Eliminar una dirección
     *     tags: [Addresses]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: cus_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: adr_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Dirección eliminada exitosamente.
     *       400:
     *         description: Error al eliminar.
     */
    app.delete(`/${process.env.BASE_URL_API}/address/:cmp_uuid/:cus_uuid/:adr_uuid`, addressCtrl.deleteCtrl);

    /**
     * @swagger
     * /api/addresses-with-client/{cmp_uuid}/{rou_uuid}/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener direcciones con clientes asociados
     *     tags: [Addresses]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: rou_uuid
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
     *         description: Direcciones con clientes retornadas exitosamente.
     *       400:
     *         description: Error al obtener datos.
     */
    app.get(`/${process.env.BASE_URL_API}/addresses-with-client/:cmp_uuid/:rou_uuid?/:filter?/:page?/:perPage?`, addressCtrl.getAllWithClientCtrl);
}

export default configureAddressRoutes;