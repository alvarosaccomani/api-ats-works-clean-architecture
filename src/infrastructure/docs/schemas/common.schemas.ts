export const commonSchemas = {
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
};
