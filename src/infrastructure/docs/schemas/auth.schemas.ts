export const authSchemas = {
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
};
