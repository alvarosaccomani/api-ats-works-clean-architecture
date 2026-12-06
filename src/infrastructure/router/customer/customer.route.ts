import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/customer/sequelize-customer.repository";
import { CustomerUseCase } from "../../../application/customer/customer-use-case";
import { CustomerController } from "../../controller/customer/customer.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureCustomerRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeCustomerRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const customerUseCase = new CustomerUseCase(sequelizeCustomerRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const customerCtrl = new CustomerController(customerUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/customers/{cmp_uuid}:
     *   get:
     *     summary: Obtener lista de clientes de una empresa
     *     description: Retorna todos los clientes registrados para una empresa determinada.
     *     tags: [Customers]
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
     *         description: Clientes retornados con éxito.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Error o UUID de empresa inválido.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiError'
     */
    app.get(`/${process.env.BASE_URL_API}/customers/:cmp_uuid`, customerCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/customer/{cmp_uuid}/{cus_uuid}:
     *   get:
     *     summary: Obtener detalle de un cliente
     *     description: Retorna la información completa de un cliente por su UUID y empresa.
     *     tags: [Customers]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID de la empresa
     *       - in: path
     *         name: cus_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID del cliente
     *     responses:
     *       200:
     *         description: Cliente retornado con éxito.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Parámetros inválidos o cliente no encontrado.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiError'
     */
    app.get(`/${process.env.BASE_URL_API}/customer/:cmp_uuid/:cus_uuid`, customerCtrl.getCtrl);

    /**
     * @swagger
     * /api/customer-user/{cmp_uuid}/{usr_uuid}:
     *   get:
     *     summary: Obtener cliente por ID de usuario
     *     description: Retorna el cliente asociado a un usuario del sistema en una empresa.
     *     tags: [Customers]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID de la empresa
     *       - in: path
     *         name: usr_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID del usuario
     *     responses:
     *       200:
     *         description: Cliente retornado.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Parámetros inválidos o no encontrado.
     */
    app.get(`/${process.env.BASE_URL_API}/customer-user/:cmp_uuid/:usr_uuid`, customerCtrl.getByUserIdCtrl);

    /**
     * @swagger
     * /api/customer:
     *   post:
     *     summary: Crear un cliente
     *     description: Registra un nuevo cliente para una empresa.
     *     tags: [Customers]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateCustomerDto'
     *     responses:
     *       200:
     *         description: Cliente registrado con éxito.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Campos obligatorios faltantes o error de validación.
     */
    app.post(`/${process.env.BASE_URL_API}/customer`, customerCtrl.insertCtrl);

    /**
     * @swagger
     * /api/customer/{cmp_uuid}/{cus_uuid}:
     *   put:
     *     summary: Actualizar un cliente
     *     description: Actualiza los datos de un cliente existente.
     *     tags: [Customers]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID de la empresa
     *       - in: path
     *         name: cus_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID del cliente
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateCustomerDto'
     *     responses:
     *       200:
     *         description: Cliente actualizado exitosamente.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Error en la actualización.
     */
    app.put(`/${process.env.BASE_URL_API}/customer/:cmp_uuid/:cus_uuid`, customerCtrl.updateCtrl);

    /**
     * @swagger
     * /api/customer/{cmp_uuid}/{cus_uuid}:
     *   delete:
     *     summary: Eliminar un cliente (hard delete)
     *     description: Elimina definitivamente un cliente del sistema.
     *     tags: [Customers]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID de la empresa
     *       - in: path
     *         name: cus_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID del cliente
     *     responses:
     *       200:
     *         description: Cliente eliminado.
     *       400:
     *         description: Error al eliminar el cliente.
     */
    app.delete(`/${process.env.BASE_URL_API}/customer/:cmp_uuid/:cus_uuid`, customerCtrl.deleteCtrl);

    /**
     * @swagger
     * /api/customer-soft-delete/{cmp_uuid}/{cus_uuid}:
     *   delete:
     *     summary: Desactivar un cliente (soft delete)
     *     description: Marca al cliente como inactivo sin eliminar el registro físico.
     *     tags: [Customers]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID de la empresa
     *       - in: path
     *         name: cus_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID del cliente
     *     responses:
     *       200:
     *         description: Cliente desactivado con éxito.
     *       400:
     *         description: Error al desactivar el cliente.
     */
    app.delete(`/${process.env.BASE_URL_API}/customer-soft-delete/:cmp_uuid/:cus_uuid`, customerCtrl.softDeleteCtrl);

    /**
     * @swagger
     * /api/customers/bulk-order/{cmp_uuid}/{rou_uuid}:
     *   put:
     *     summary: Actualizar orden masivo de clientes en un recorrido
     *     description: Reordena la secuencia de paradas o clientes asociados a una ruta de trabajo.
     *     tags: [Customers]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID de la empresa
     *       - in: path
     *         name: rou_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID del recorrido
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required: [orders]
     *             properties:
     *               orders:
     *                 type: array
     *                 items:
     *                   type: object
     *                   properties:
     *                     cus_uuid:
     *                       type: string
     *                     cus_order:
     *                       type: integer
     *     responses:
     *       200:
     *         description: Orden de clientes actualizado con éxito.
     *       400:
     *         description: Parámetros inválidos o error en la actualización.
     */
    app.put(`/${process.env.BASE_URL_API}/customers/bulk-order/:cmp_uuid/:rou_uuid`, customerCtrl.updateCustomersOrderCtrl);
}

export default configureCustomerRoutes;