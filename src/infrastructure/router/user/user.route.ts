import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository } from "../../repository/user/sequelize-user.repository";
import { UserUseCase } from "../../../application/user/user-use-case";
import { UserController } from "../../../infrastructure/controller/user/user.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureUserRoutes(app: Express, socketAdapter: SocketAdapter) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeUserRepository = new SequelizeRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const userUseCase = new UserUseCase(sequelizeUserRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const userCtrl = new UserController(userUseCase, socketAdapter);
    
    /**
     * @swagger
     * /api/users/{filter}/{page}/{perPage}:
     *   get:
     *     summary: Obtener lista de usuarios
     *     description: Retorna la lista de usuarios con filtro y paginación opcional.
     *     tags: [Users]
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
     *         description: Usuarios obtenidos correctamente.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Error al obtener los usuarios.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiError'
     */
    app.get(`/${process.env.BASE_URL_API}/users/:filter?/:page?/:perPage?`, userCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/user/{usr_uuid}:
     *   get:
     *     summary: Obtener un usuario por UUID
     *     description: Retorna el detalle del usuario solicitado.
     *     tags: [Users]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: usr_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID del usuario
     *     responses:
     *       200:
     *         description: Usuario retornado.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: UUID inválido o usuario no encontrado.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiError'
     */
    app.get(`/${process.env.BASE_URL_API}/user/:usr_uuid`, userCtrl.getCtrl);

    /**
     * @swagger
     * /api/user:
     *   post:
     *     summary: Crear un nuevo usuario
     *     description: Inserta un nuevo usuario y emite evento de creación por socket.
     *     tags: [Users]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateUserDto'
     *     responses:
     *       200:
     *         description: Usuario creado exitosamente.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Datos requeridos faltantes o usuario duplicado.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiError'
     */
    app.post(`/${process.env.BASE_URL_API}/user`, userCtrl.insertCtrl);

    /**
     * @swagger
     * /api/user/{usr_uuid}:
     *   put:
     *     summary: Actualizar un usuario
     *     description: Modifica los datos del usuario especificado por UUID.
     *     tags: [Users]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: usr_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID del usuario a actualizar
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateUserDto'
     *     responses:
     *       200:
     *         description: Usuario actualizado con éxito.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Error en la actualización o datos inválidos.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiError'
     */
    app.put(`/${process.env.BASE_URL_API}/user/:usr_uuid`, userCtrl.updateCtrl);

    /**
     * @swagger
     * /api/user/{usr_uuid}:
     *   delete:
     *     summary: Eliminar un usuario
     *     description: Elimina un usuario por UUID y emite evento por socket.
     *     tags: [Users]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: usr_uuid
     *         required: true
     *         schema:
     *           type: string
     *         description: UUID del usuario a eliminar
     *     responses:
     *       200:
     *         description: Usuario eliminado.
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
    app.delete(`/${process.env.BASE_URL_API}/user/:usr_uuid`, userCtrl.deleteCtrl);

    /**
     * @swagger
     * /api/user-nick-exist:
     *   post:
     *     summary: Verificar si un nick ya existe
     *     description: Comprueba la disponibilidad de un nombre de usuario (nick).
     *     tags: [Users]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required: [usr_nick]
     *             properties:
     *               usr_nick:
     *                 type: string
     *                 example: alvaros
     *     responses:
     *       200:
     *         description: Resultado de la verificación.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Nick no especificado.
     */
    app.post(`/${process.env.BASE_URL_API}/user-nick-exist`, userCtrl.userNickExistCtrl);

    /**
     * @swagger
     * /api/user-email-exist:
     *   post:
     *     summary: Verificar si un email ya existe
     *     description: Comprueba si una dirección de correo electrónico ya está registrada.
     *     tags: [Users]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required: [usr_email]
     *             properties:
     *               usr_email:
     *                 type: string
     *                 format: email
     *                 example: usuario@example.com
     *     responses:
     *       200:
     *         description: Resultado de la verificación.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Email no especificado.
     */
    app.post(`/${process.env.BASE_URL_API}/user-email-exist`, userCtrl.userEmailExistCtrl);
}

export default configureUserRoutes;