import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository as SequelizeWorkRepository } from "../../repository/work/sequelize-work.repository";
import { SequelizeRepository as SequelizeWorkDetailRepository } from "../../repository/work-detail/sequelize-work-detail.repository";
import { WorkUseCase } from "../../../application/work/work-use-case";
import { WorkController } from "../../controller/work/work.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureWorkRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeWorkRepository = new SequelizeWorkRepository();
    const sequelizeWorkDetailRepository = new SequelizeWorkDetailRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const workUseCase = new WorkUseCase(sequelizeWorkRepository, sequelizeWorkDetailRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const workCtrl = new WorkController(workUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/works/{cmp_uuid}:
     *   get:
     *     summary: Obtener lista de órdenes de trabajo
     *     description: Retorna órdenes de trabajo con filtros por fechas, estado, cliente y paginación.
     *     tags: [Works]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID de la empresa
     *       - in: query
     *         name: wrk_dateFrom
     *         schema:
     *           type: string
     *           format: date
     *         description: Fecha desde
     *       - in: query
     *         name: wrk_dateTo
     *         schema:
     *           type: string
     *           format: date
     *         description: Fecha hasta
     *       - in: query
     *         name: wrks_uuid
     *         schema:
     *           type: string
     *         description: UUID del estado del trabajo
     *       - in: query
     *         name: wrk_fullname
     *         schema:
     *           type: string
     *         description: Filtro por nombre de cliente
     *       - in: query
     *         name: page
     *         schema:
     *           type: integer
     *       - in: query
     *         name: perPage
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: Trabajos retornados con éxito.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Error en la consulta o UUID faltante.
     */
    app.get(`/${process.env.BASE_URL_API}/works/:cmp_uuid`, workCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/work/{cmp_uuid}/{wrk_uuid}:
     *   get:
     *     summary: Obtener detalle de una orden de trabajo
     *     description: Retorna la información completa de un trabajo incluyendo líneas e historial.
     *     tags: [Works]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: wrk_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Trabajo retornado con éxito.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Error o trabajo no encontrado.
     */
    app.get(`/${process.env.BASE_URL_API}/work/:cmp_uuid/:wrk_uuid`, workCtrl.getCtrl);

    /**
     * @swagger
     * /api/work:
     *   post:
     *     summary: Crear una nueva orden de trabajo
     *     description: Registra una nueva orden de trabajo y emite notificación por socket.
     *     tags: [Works]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateWorkDto'
     *     responses:
     *       200:
     *         description: Orden de trabajo creada.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Error al insertar el trabajo.
     */
    app.post(`/${process.env.BASE_URL_API}/work`, workCtrl.insertCtrl);

    /**
     * @swagger
     * /api/work/{cmp_uuid}/{wrk_uuid}:
     *   put:
     *     summary: Actualizar una orden de trabajo
     *     description: Modifica los datos de una orden de trabajo existente.
     *     tags: [Works]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: wrk_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateWorkDto'
     *     responses:
     *       200:
     *         description: Trabajo actualizado con éxito.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Error al actualizar.
     */
    app.put(`/${process.env.BASE_URL_API}/work/:cmp_uuid/:wrk_uuid`, workCtrl.updateCtrl);

    /**
     * @swagger
     * /api/works/bulk-order/{cmp_uuid}:
     *   put:
     *     summary: Actualizar orden masivo de trabajos
     *     description: Reordena la secuencia de las órdenes de trabajo.
     *     tags: [Works]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *     responses:
     *       200:
     *         description: Orden actualizado.
     */
    app.put(`/${process.env.BASE_URL_API}/works/bulk-order/:cmp_uuid`, workCtrl.updateWorksOrderCtrl);

    /**
     * @swagger
     * /api/work/{cmp_uuid}/{wrk_uuid}:
     *   delete:
     *     summary: Eliminar una orden de trabajo
     *     description: Elimina una orden de trabajo por UUID.
     *     tags: [Works]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: wrk_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Trabajo eliminado.
     *       400:
     *         description: Error al eliminar.
     */
    app.delete(`/${process.env.BASE_URL_API}/work/:cmp_uuid/:wrk_uuid`, workCtrl.deleteCtrl);

    /**
     * @swagger
     * /api/pending-works/{cmp_uuid}:
     *   get:
     *     summary: Obtener trabajos pendientes
     *     description: Retorna trabajos con estado pendiente con soporte de rutas y paginación.
     *     tags: [Works]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: query
     *         name: wrks_uuid
     *         schema:
     *           type: string
     *       - in: query
     *         name: wrk_route
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Trabajos pendientes retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/pending-works/:cmp_uuid`, workCtrl.getPendingWorksCtrl);

    /**
     * @swagger
     * /api/pending-works-by-user/{cmp_uuid}/{usr_uuid}:
     *   get:
     *     summary: Obtener trabajos pendientes por operador / usuario
     *     description: Lista los trabajos pendientes asignados a un usuario específico.
     *     tags: [Works]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: usr_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Trabajos pendientes del usuario retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/pending-works-by-user/:cmp_uuid/:usr_uuid`, workCtrl.getPendingWorksByUserCtrl);

    /**
     * @swagger
     * /api/works-scheduler/{cmp_uuid}:
     *   get:
     *     summary: Obtener agenda / cronograma de trabajos
     *     description: Retorna trabajos agendados entre fechas para vista de calendario o scheduler.
     *     tags: [Works]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: query
     *         name: wrk_dateFrom
     *         schema:
     *           type: string
     *           format: date
     *       - in: query
     *         name: wrk_dateTo
     *         schema:
     *           type: string
     *           format: date
     *     responses:
     *       200:
     *         description: Cronograma de trabajos obtenido.
     */
    app.get(`/${process.env.BASE_URL_API}/works-scheduler/:cmp_uuid`, workCtrl.getWorksSchedulerCtrl);

    /**
     * @swagger
     * /api/works-by-address/{cmp_uuid}:
     *   get:
     *     summary: Obtener trabajos por dirección / cliente
     *     description: Lista los trabajos asociados a una dirección o cliente específico.
     *     tags: [Works]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: cmp_uuid
     *         required: true
     *         schema:
     *           type: string
     *       - in: query
     *         name: cus_uuid
     *         schema:
     *           type: string
     *       - in: query
     *         name: adr_uuid
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Trabajos por dirección retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/works-by-address/:cmp_uuid`, workCtrl.getWorksByAddressCtrl);
}

export default configureWorkRoutes;