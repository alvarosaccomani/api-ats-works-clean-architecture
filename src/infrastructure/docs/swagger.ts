import { Express, Request, Response } from 'express';
import swaggerJsDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { allSchemas } from './schemas';
import { getBaseUrlApi, isSwaggerEnabled } from '../config/security.config';

const port = process.env.PORT || '3001';
const initialBaseUrlApi = process.env.BASE_URL_API?.trim().replace(/^\/+|\/+$/g, '') || 'api';

const options: swaggerJsDoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Documentación - ATS Works Clean Architecture',
      version: '1.0.0',
      description: 'Documentación interactiva de la API con OpenAPI 3.0 / Swagger en Clean Architecture.',
    },
    servers: [
      {
        url: `http://localhost:${port}/${initialBaseUrlApi}`,
        description: 'Servidor Local con Prefijo API',
      },
      {
        url: `http://localhost:${port}`,
        description: 'Servidor Local Raíz',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Ingrese el token JWT obtenido en el login.',
        },
      },
      schemas: allSchemas,
    },
  },
  apis: [
    './src/infrastructure/router/**/*.route.ts',
    './src/infrastructure/docs/schemas/**/*.schemas.ts',
  ],
};

export const specs = swaggerJsDoc(options);

/**
 * Registra los middlewares y endpoints de Swagger en la aplicación Express.
 * Totalmente desacoplado del autoloader dinámico de rutas.
 */
export function setupSwagger(app: Express): void {
  if (!isSwaggerEnabled()) {
    return;
  }

  const baseUrlApi = getBaseUrlApi();
  const docsPath = `/${baseUrlApi}/api-docs`;
  const jsonPath = `/${baseUrlApi}/api-docs.json`;

  app.use(docsPath, swaggerUi.serve, swaggerUi.setup(specs));
  app.get(jsonPath, (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(specs);
  });
}

export default specs;
