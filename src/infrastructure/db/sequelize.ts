import { Sequelize } from "sequelize";
import { development } from "./config";
import { isDbSyncEnabled } from "../config/security.config";

export const sequelize = new Sequelize(development);

export async function syncDatabaseIfEnabled(): Promise<void> {
  if (!isDbSyncEnabled()) {
    return;
  }

  await sequelize.sync();
}