import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeAuthRepository } from "../../repository/auth/sequelize-auth.repository";
import { SequelizeRepository } from "../../repository/user/sequelize-user.repository";
import { AuthUseCase } from "../../../application/auth/auth-use-case";
import { UserUseCase } from "../../../application/user/user-use-case";
import { AuthController } from "../../controller/auth/auth.controller";
import SocketAdapter from "../../services/socketAdapter";

function configureAuthRoutes(app: Express, socketAdapter: SocketAdapter) {
    const sequelizeAuthRepository = new SequelizeAuthRepository();
    const sequelizeUserRepository = new SequelizeRepository();
    
    const authUseCase = new AuthUseCase(sequelizeAuthRepository);
    const userUseCase = new UserUseCase(sequelizeUserRepository, timezoneConverter);
    
    const authCtrl = new AuthController(authUseCase, userUseCase);
    
    /**
     * @swagger
     * /api/login:
     *   post:
     *     summary: Iniciar sesión
     *     description: Autentica un usuario y devuelve un token JWT o los datos del usuario.
     *     tags: [Auth]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/LoginDto'
     *     responses:
     *       200:
     *         description: Inicio de sesión exitoso.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Credenciales incorrectas o error en la petición.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiError'
     */
    app.post(`/${process.env.BASE_URL_API}/login`, authCtrl.loginCtrl);

    /**
     * @swagger
     * /api/register:
     *   post:
     *     summary: Registrar nuevo usuario
     *     description: Crea un nuevo usuario registrándolo en el Kernel Central y en la base local.
     *     tags: [Auth]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/RegisterDto'
     *     responses:
     *       200:
     *         description: Usuario registrado con éxito.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Error de validación o fallo al crear usuario.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiError'
     */
    app.post(`/${process.env.BASE_URL_API}/register`, authCtrl.saveCtrl);

    /**
     * @swagger
     * /api/confirm-account:
     *   post:
     *     summary: Confirmar cuenta
     *     description: Valida el token de activación recibido por correo para confirmar la cuenta del usuario.
     *     tags: [Auth]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/ConfirmAccountDto'
     *     responses:
     *       200:
     *         description: Cuenta confirmada con éxito.
     *       400:
     *         description: Token inválido o expirado.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiError'
     */
    app.post(`/${process.env.BASE_URL_API}/confirm-account`, authCtrl.confirmCtrl);

    /**
     * @swagger
     * /api/forgot-password:
     *   post:
     *     summary: Solicitar restablecimiento de contraseña
     *     description: Envía un correo con el token de recuperación si el email existe.
     *     tags: [Auth]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/ForgotPasswordDto'
     *     responses:
     *       200:
     *         description: Correo de restablecimiento enviado.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Correo no encontrado o inválido.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiError'
     */
    app.post(`/${process.env.BASE_URL_API}/forgot-password`, authCtrl.forgotCtrl);

    /**
     * @swagger
     * /api/reset-password:
     *   post:
     *     summary: Restablecer contraseña
     *     description: Actualiza la contraseña utilizando el token recibido.
     *     tags: [Auth]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/ResetPasswordDto'
     *     responses:
     *       200:
     *         description: Contraseña restablecida con éxito.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Token inválido o expirado.
     *       500:
     *         description: Error en el servidor.
     */
    app.post(`/${process.env.BASE_URL_API}/reset-password`, authCtrl.resetCtrl);

    /**
     * @swagger
     * /api/auth/sso/verify:
     *   post:
     *     summary: Verificar sesión SSO
     *     description: Valida el token SSO contra el Kernel Central y genera una sesión local.
     *     tags: [Auth - SSO]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required: [sso_token]
     *             properties:
     *               sso_token:
     *                 type: string
     *                 description: Token emitido por el SSO central
     *     responses:
     *       200:
     *         description: Sesión SSO verificada y token generado.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ApiResponse'
     *       400:
     *         description: Token SSO inválido o expirado.
     */
    app.post(`/${process.env.BASE_URL_API}/auth/sso/verify`, authCtrl.verifySSOTokenCtrl);

    /**
     * @swagger
     * /api/auth/sso/config:
     *   get:
     *     summary: Obtener configuración SSO
     *     description: Obtiene la configuración de login desde el sistema central (local o SSO).
     *     tags: [Auth - SSO]
     *     responses:
     *       200:
     *         description: Configuración obtenida exitosamente.
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success:
     *                   type: boolean
     *                 app_login_mode:
     *                   type: string
     *                   example: local
     *                 central_login_url:
     *                   type: string
     */
    app.get(`/${process.env.BASE_URL_API}/auth/sso/config`, authCtrl.getAppConfigCtrl);

    /**
     * @swagger
     * /api/auth/sso/log-auth:
     *   post:
     *     summary: Registrar auditoría de autenticación
     *     description: Reenvía registros de inicio de sesión o eventos de autenticación al servidor central.
     *     tags: [Auth - SSO]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *     responses:
     *       200:
     *         description: Log registrado con éxito.
     */
    app.post(`/${process.env.BASE_URL_API}/auth/sso/log-auth`, authCtrl.logAuthCtrl);
}

export default configureAuthRoutes;
