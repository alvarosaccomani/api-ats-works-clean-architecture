import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/subscription-plan/sequelize-subscription-plan.repository";
import { SubscriptionPlanUseCase } from "../../../application/subscription-plan/subscription-plan-use-case";
import { SubscriptionPlanController } from "../../controller/subscription-plan/subscription-plan.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureSubscriptionPlanRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeSubscriptionPlanRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const subscriptionPlanUseCase = new SubscriptionPlanUseCase(sequelizeSubscriptionPlanRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const subscriptionPlanCtrl = new SubscriptionPlanController(subscriptionPlanUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/subscription-plans/{cmp_uuid}/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de planes de suscripción de la empresa
     *     tags: [Subscription Plans]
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
     *         description: Planes retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/subscription-plans/:cmp_uuid/:filter?/:page?/:perPage?`, subscriptionPlanCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/subscription-plan/{cmp_uuid}/{subp_uuid}:
     *   get:
     *     summary: Obtener plan de suscripción por ID
     *     tags: [Subscription Plans]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: subp_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Plan retornado.
     */
    app.get(`/${process.env.BASE_URL_API}/subscription-plan/:cmp_uuid/:subp_uuid`, subscriptionPlanCtrl.getCtrl);

    /**
     * @swagger
     * /api/subscription-plan:
     *   post:
     *     summary: Crear nuevo plan de suscripción
     *     tags: [Subscription Plans]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/SubscriptionPlanEntity'
     *     responses:
     *       200:
     *         description: Plan creado con éxito.
     */
    app.post(`/${process.env.BASE_URL_API}/subscription-plan`, subscriptionPlanCtrl.insertCtrl);

    /**
     * @swagger
     * /api/subscription-plan/{cmp_uuid}/{subp_uuid}:
     *   put:
     *     summary: Actualizar plan de suscripción
     *     tags: [Subscription Plans]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: subp_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/SubscriptionPlanEntity'
     *     responses:
     *       200:
     *         description: Plan actualizado.
     */
    app.put(`/${process.env.BASE_URL_API}/subscription-plan/:cmp_uuid/:subp_uuid`, subscriptionPlanCtrl.updateCtrl);

    /**
     * @swagger
     * /api/subscription-plan/{cmp_uuid}/{subp_uuid}:
     *   delete:
     *     summary: Eliminar plan de suscripción
     *     tags: [Subscription Plans]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: subp_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Plan eliminado.
     */
    app.delete(`/${process.env.BASE_URL_API}/subscription-plan/:cmp_uuid/:subp_uuid`, subscriptionPlanCtrl.deleteCtrl);
}

export default configureSubscriptionPlanRoutes;
