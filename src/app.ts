import { logger } from "./infrastructure/utils/logger";
import "dotenv/config";
import { validateSecurityConfig } from './infrastructure/config/security.config';
import Server from './server';

async function bootstrap(): Promise<number> {
  validateSecurityConfig();

  const port = parseInt(process.env.PORT || '4000', 10);
  const server = new Server();
  await server.init();
  const listeningPort = await server.start(port);
  logger.info(`Running on port ${listeningPort}`);
  return listeningPort;
}

const starter = bootstrap().catch((error) => {
  logger.error('Failed to start server:', error);
  process.exit(1);
});

export default starter;