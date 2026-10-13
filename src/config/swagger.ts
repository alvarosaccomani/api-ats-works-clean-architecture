import swaggerJsDoc from 'swagger-jsdoc';

const port = process.env.PORT || '3001';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Documentación - ATS Works Clean Architecture',
      version: '1.0.0',
      description: 'Documentación de la ATS Works Clean Architecture.',
    },
    servers: [
      {
        url: `http://localhost:${port}`,
        description: 'Servidor de desarrollo',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Ingrese el token JWT obtenido en el login',
        },
      },
      schemas: {
        UserEntity: {
          type: 'object',
          properties: {
            usr_uuid: { type: 'string' },
            usr_name: { type: 'string' },
            usr_surname: { type: 'string' },
            usr_password: { type: 'string' },
            usr_image: { type: 'string' },
            usr_email: { type: 'string' },
            usr_nick: { type: 'string' },
            usr_bio: { type: 'string' },
            usr_registered: { type: 'string', format: 'date-time' },
            usr_socket: { type: 'string' },
            usr_online: { type: 'boolean' },
            usr_confirmed: { type: 'boolean' },
            usr_confirmationtoken: { type: 'string' },
            usr_resetpasswordtoken: { type: 'string' },
            usr_resetpasswordexpires: { type: 'string', format: 'date-time' },
            usr_createdat: { type: 'string', format: 'date-time' },
            usr_updatedat: { type: 'string', format: 'date-time' },
          },
        },
        LoginDto: {
          type: 'object',
          required: ['usr_user', 'usr_password'],
          properties: {
            usr_user: { type: 'string', description: 'Email o nombre de usuario', example: 'usuario@example.com' },
            usr_password: { type: 'string', description: 'Contraseña del usuario', example: 'password123' },
            gettoken: { type: 'boolean', description: 'Retornar sólo el JWT token', example: true },
          },
        },
        RegisterDto: {
          type: 'object',
          required: ['usr_name', 'usr_surname', 'usr_email', 'usr_password'],
          properties: {
            usr_name: { type: 'string', example: 'Alvaro' },
            usr_surname: { type: 'string', example: 'Saccomani' },
            usr_email: { type: 'string', format: 'email', example: 'usuario@example.com' },
            usr_password: { type: 'string', example: 'password123' },
            usr_nick: { type: 'string', example: 'alvaros' },
          },
        },
        ForgotPasswordDto: {
          type: 'object',
          required: ['usr_email'],
          properties: {
            usr_email: { type: 'string', format: 'email', example: 'usuario@example.com' },
          },
        },
        ResetPasswordDto: {
          type: 'object',
          required: ['token', 'newPassword'],
          properties: {
            token: { type: 'string', description: 'Token de restablecimiento' },
            newPassword: { type: 'string', description: 'Nueva contraseña' },
          },
        },
        ConfirmAccountDto: {
          type: 'object',
          required: ['token'],
          properties: {
            token: { type: 'string', description: 'Token de confirmación enviado por correo' },
          },
        },
        CreateUserDto: {
          type: 'object',
          required: ['usr_name', 'usr_surname', 'usr_nick', 'usr_email', 'usr_password'],
          properties: {
            usr_name: { type: 'string', example: 'Juan' },
            usr_surname: { type: 'string', example: 'Perez' },
            usr_nick: { type: 'string', example: 'juanp' },
            usr_email: { type: 'string', format: 'email', example: 'juan@example.com' },
            usr_password: { type: 'string', example: 'password123' },
            usr_bio: { type: 'string', example: 'Desarrollador backend' },
            usr_image: { type: 'string', example: '' },
          },
        },
        UpdateUserDto: {
          type: 'object',
          required: ['usr_nick', 'usr_email'],
          properties: {
            usr_name: { type: 'string', example: 'Juan' },
            usr_surname: { type: 'string', example: 'Perez' },
            usr_nick: { type: 'string', example: 'juanp' },
            usr_email: { type: 'string', format: 'email', example: 'juan@example.com' },
            usr_bio: { type: 'string', example: 'Desarrollador fullstack' },
            usr_image: { type: 'string', example: '' },
            usr_online: { type: 'boolean', example: false },
          },
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Operación exitosa.' },
            data: { type: 'object' },
          },
        },
        ApiError: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Ocurrió un error.' },
            error: { type: 'string' },
          },
        },
      },
    },
  },
  apis: ['./src/infrastructure/router/**/*.route.ts'], // Rutas donde están los comentarios JSDoc
};

const specs = swaggerJsDoc(options);

export default specs;