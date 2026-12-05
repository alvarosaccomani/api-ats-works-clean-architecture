import "dotenv/config";
import { validateSecurityConfig } from './infrastructure/config/security.config';
import server from './server';

validateSecurityConfig();

const port = parseInt(process.env.PORT || '4000');

const starter = new server().start(port)
  .then((port) => {
    console.info(`Running on port ${port}`);
  })
  .catch((error) => {
    console.error(error);
  });

export default starter;