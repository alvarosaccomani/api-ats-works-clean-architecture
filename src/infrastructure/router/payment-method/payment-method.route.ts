import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/payment-method/sequelize-payment-method.repository";
import { PaymentMethodUseCase } from "../../../application/payment-method/payment-method-use-case";
import { PaymentMethodController } from "../../controller/payment-method/payment-method.controller";
import SocketAdapter from "../../services/socketAdapter";

function configurePaymentMethodRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizePaymentMethodRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */

    const paymentMethodUseCase = new PaymentMethodUseCase(sequelizePaymentMethodRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const paymentMethodCtrl = new PaymentMethodController(paymentMethodUseCase, socketAdapter);

    /**
     * @swagger
     * /api/payment-methods/{cmp_uuid}/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de métodos de pago de una empresa
     *     tags: [Payment Methods]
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
     *         description: Métodos de pago retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/payment-methods/:cmp_uuid/:filter?/:page?/:perPage?`, paymentMethodCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/payment-method/{cmp_uuid}/{pmt_uuid}:
     *   get:
     *     summary: Obtener método de pago por ID
     *     tags: [Payment Methods]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: pmt_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Método de pago retornado.
     */
    app.get(`/${process.env.BASE_URL_API}/payment-method/:cmp_uuid/:pmt_uuid`, paymentMethodCtrl.getCtrl);

    /**
     * @swagger
     * /api/payment-method:
     *   post:
     *     summary: Crear nuevo método de pago
     *     tags: [Payment Methods]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/PaymentMethodEntity'
     *     responses:
     *       200:
     *         description: Método de pago creado.
     */
    app.post(`/${process.env.BASE_URL_API}/payment-method`, paymentMethodCtrl.insertCtrl);

    /**
     * @swagger
     * /api/payment-method/{cmp_uuid}/{pmt_uuid}:
     *   put:
     *     summary: Actualizar método de pago
     *     tags: [Payment Methods]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: pmt_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/PaymentMethodEntity'
     *     responses:
     *       200:
     *         description: Método de pago actualizado.
     */
    app.put(`/${process.env.BASE_URL_API}/payment-method/:cmp_uuid/:pmt_uuid`, paymentMethodCtrl.updateCtrl);

    /**
     * @swagger
     * /api/payment-method/{cmp_uuid}/{pmt_uuid}:
     *   delete:
     *     summary: Eliminar método de pago
     *     tags: [Payment Methods]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: pmt_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Método de pago eliminado.
     */
    app.delete(`/${process.env.BASE_URL_API}/payment-method/:cmp_uuid/:pmt_uuid`, paymentMethodCtrl.deleteCtrl);
}

export default configurePaymentMethodRoutes;