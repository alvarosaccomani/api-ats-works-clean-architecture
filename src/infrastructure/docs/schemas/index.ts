import { commonSchemas } from './common.schemas';
import { authSchemas } from './auth.schemas';
import { userSchemas } from './user.schemas';
import { operationsSchemas } from './operations.schemas';
import { catalogSchemas } from './catalog.schemas';
import { securitySchemas } from './security.schemas';
import { dashboardSchemas } from './dashboard.schemas';
import { budgetSchemas } from './budget.schemas';

export const allSchemas = {
  ...commonSchemas,
  ...authSchemas,
  ...userSchemas,
  ...operationsSchemas,
  ...catalogSchemas,
  ...securitySchemas,
  ...dashboardSchemas,
  ...budgetSchemas,
};

export {
  commonSchemas,
  authSchemas,
  userSchemas,
  operationsSchemas,
  catalogSchemas,
  securitySchemas,
  dashboardSchemas,
  budgetSchemas,
};
