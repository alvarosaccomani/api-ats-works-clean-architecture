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
        CompanyEntity: {
          type: 'object',
          properties: {
            cmp_uuid: { type: 'string', example: 'd3b07384-d113-4c95-b8ff-38b813b1928a' },
            cmp_name: { type: 'string', example: 'Mi Empresa SRL' },
            cmp_address: { type: 'string', example: 'Av. Corrientes 1234' },
            cmp_phone: { type: 'string', example: '+54 11 4321-8765' },
            cmp_email: { type: 'string', format: 'email', example: 'contacto@miempresa.com' },
            cmp_createdat: { type: 'string', format: 'date-time' },
            cmp_updatedat: { type: 'string', format: 'date-time' },
          },
        },
        CreateCompanyDto: {
          type: 'object',
          required: ['cmp_name'],
          properties: {
            cmp_name: { type: 'string', example: 'Mi Empresa SRL' },
            cmp_address: { type: 'string', example: 'Av. Corrientes 1234' },
            cmp_phone: { type: 'string', example: '+54 11 4321-8765' },
            cmp_email: { type: 'string', format: 'email', example: 'contacto@miempresa.com' },
          },
        },
        UpdateCompanyDto: {
          type: 'object',
          required: ['cmp_name'],
          properties: {
            cmp_name: { type: 'string', example: 'Mi Empresa SRL' },
            cmp_address: { type: 'string', example: 'Av. Corrientes 1234' },
            cmp_phone: { type: 'string', example: '+54 11 4321-8765' },
            cmp_email: { type: 'string', format: 'email', example: 'contacto@miempresa.com' },
          },
        },
        CustomerEntity: {
          type: 'object',
          properties: {
            cmp_uuid: { type: 'string', example: 'd3b07384-d113-4c95-b8ff-38b813b1928a' },
            cus_uuid: { type: 'string', example: '7f9c8d32-e421-4f10-b962-9e32a673b019' },
            cus_fullname: { type: 'string', example: 'Carlos Gómez' },
            cus_email: { type: 'string', format: 'email', example: 'carlos@example.com' },
            cus_phone: { type: 'string', example: '+54 9 11 5555-4444' },
            cus_dateofbirth: { type: 'string', format: 'date-time' },
            rou_uuid: { type: 'string' },
            pmt_uuid: { type: 'string' },
            usr_uuid: { type: 'string' },
            cus_subscriptionplanbycustomer: { type: 'boolean', example: false },
            subp_uuid: { type: 'string' },
            cus_order: { type: 'number', example: 1 },
            cus_active: { type: 'boolean', example: true },
            cus_createdat: { type: 'string', format: 'date-time' },
            cus_updatedat: { type: 'string', format: 'date-time' },
          },
        },
        CreateCustomerDto: {
          type: 'object',
          required: ['cmp_uuid', 'cus_fullname'],
          properties: {
            cmp_uuid: { type: 'string', example: 'd3b07384-d113-4c95-b8ff-38b813b1928a' },
            cus_fullname: { type: 'string', example: 'Carlos Gómez' },
            cus_email: { type: 'string', format: 'email', example: 'carlos@example.com' },
            cus_phone: { type: 'string', example: '+54 9 11 5555-4444' },
            rou_uuid: { type: 'string' },
            pmt_uuid: { type: 'string' },
            usr_uuid: { type: 'string' },
            cus_active: { type: 'boolean', example: true },
          },
        },
        UpdateCustomerDto: {
          type: 'object',
          properties: {
            cus_fullname: { type: 'string', example: 'Carlos Gómez' },
            cus_email: { type: 'string', format: 'email', example: 'carlos@example.com' },
            cus_phone: { type: 'string', example: '+54 9 11 5555-4444' },
            rou_uuid: { type: 'string' },
            pmt_uuid: { type: 'string' },
            cus_active: { type: 'boolean', example: true },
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
        WorkEntity: {
          type: 'object',
          properties: {
            cmp_uuid: { type: 'string' },
            wrk_uuid: { type: 'string' },
            adr_uuid: { type: 'string' },
            wrk_description: { type: 'string' },
            wrk_workdate: { type: 'string', format: 'date-time' },
            wrk_workdateinit: { type: 'string', format: 'date-time' },
            wrk_workdatefinish: { type: 'string', format: 'date-time' },
            wrks_uuid: { type: 'string' },
            wrk_user_uuid: { type: 'string' },
            wrk_customer: { type: 'string' },
            wrk_address: { type: 'string' },
            wrk_lat: { type: 'number' },
            wrk_lng: { type: 'number' },
            wrk_phone: { type: 'string' },
            wrk_route: { type: 'string' },
            twrk_uuid: { type: 'string' },
            wrk_order: { type: 'integer' },
            wrk_createdat: { type: 'string', format: 'date-time' },
            wrk_updatedat: { type: 'string', format: 'date-time' },
          },
        },
        CreateWorkDto: {
          type: 'object',
          required: ['cmp_uuid', 'wrk_description'],
          properties: {
            cmp_uuid: { type: 'string' },
            wrk_description: { type: 'string', example: 'Mantenimiento preventivo' },
            wrk_workdate: { type: 'string', format: 'date-time' },
            wrks_uuid: { type: 'string' },
            wrk_user_uuid: { type: 'string' },
            wrk_customer: { type: 'string', example: 'Carlos Gómez' },
            wrk_address: { type: 'string', example: 'Av. Corrientes 1234' },
            wrk_phone: { type: 'string', example: '+54 11 4444-5555' },
            twrk_uuid: { type: 'string' },
            wrk_route: { type: 'string' },
          },
        },
        UpdateWorkDto: {
          type: 'object',
          properties: {
            cmp_uuid: { type: 'string' },
            wrk_uuid: { type: 'string' },
            wrk_description: { type: 'string' },
            wrks_uuid: { type: 'string' },
            wrk_workdate: { type: 'string', format: 'date-time' },
            wrk_address: { type: 'string' },
            wrk_phone: { type: 'string' },
            twrk_uuid: { type: 'string' },
            wrk_order: { type: 'integer' },
          },
        },
        TypeWorkEntity: {
          type: 'object',
          properties: {
            cmp_uuid: { type: 'string' },
            twrk_uuid: { type: 'string' },
            twrk_name: { type: 'string', example: 'Instalación' },
            twrk_description: { type: 'string', example: 'Instalación de equipamiento' },
            twrk_active: { type: 'boolean', example: true },
          },
        },
        WorkStateEntity: {
          type: 'object',
          properties: {
            cmp_uuid: { type: 'string' },
            wrks_uuid: { type: 'string' },
            wrks_name: { type: 'string', example: 'Pendiente' },
            wrks_color: { type: 'string', example: '#FFA500' },
            wrks_order: { type: 'integer', example: 1 },
            wrks_active: { type: 'boolean', example: true },
          },
        },
        WorkDetailEntity: {
          type: 'object',
          properties: {
            cmp_uuid: { type: 'string' },
            wrk_uuid: { type: 'string' },
            wrkd_uuid: { type: 'string' },
            cmpitm_uuid: { type: 'string' },
            wrkd_amount: { type: 'number', example: 1 },
            wrkd_price: { type: 'number', example: 1500 },
          },
        },
        WorkHistoryEntity: {
          type: 'object',
          properties: {
            cmp_uuid: { type: 'string' },
            wrk_uuid: { type: 'string' },
            wrkh_uuid: { type: 'string' },
            wrks_uuid: { type: 'string' },
            usr_uuid: { type: 'string' },
            wrkh_comment: { type: 'string', example: 'Cambio de estado a en proceso' },
            wrkh_date: { type: 'string', format: 'date-time' },
          },
        },
        WorkAttachmentEntity: {
          type: 'object',
          properties: {
            cmp_uuid: { type: 'string' },
            wrk_uuid: { type: 'string' },
            wrka_uuid: { type: 'string' },
            wrka_url: { type: 'string', example: 'https://storage.example.com/adjunto.jpg' },
            wrka_type: { type: 'string', example: 'image/jpeg' },
            wrka_name: { type: 'string', example: 'foto_instalacion.jpg' },
          },
        },
      },
    },
  },
  apis: ['./src/infrastructure/router/**/*.route.ts'], // Rutas donde están los comentarios JSDoc
};

const specs = swaggerJsDoc(options);

export default specs;