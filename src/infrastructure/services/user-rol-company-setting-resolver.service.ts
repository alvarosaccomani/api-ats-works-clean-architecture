import { logger } from "../utils/logger";
import { UserRolCompanySettingRepository } from "../../domain/user-rol-company-setting/user-rol-company-setting.repository";

export class UserRolCompanySettingResolver {
  constructor(private repository: UserRolCompanySettingRepository) {}

  /**
   * Obtiene el valor nativo string de una configuración.
   * Si la configuración no existe, retorna el valor por defecto de forma segura.
   */
  async getValue(cmp_uuid: string, usr_uuid: string, rol_uuid: string, key: string, defaultValue: string = ''): Promise<string> {
    try {
      if (!cmp_uuid || !usr_uuid || !rol_uuid || !key) return defaultValue;
      
      const setting = await this.repository.findUserRolCompanySettingByKey(cmp_uuid, usr_uuid, rol_uuid, key);
      return setting && setting.usrrolcmpset_value !== null && setting.usrrolcmpset_value !== undefined 
        ? setting.usrrolcmpset_value 
        : defaultValue;
    } catch (error) {
      logger.error(`Error resolviendo configuración ${key} para usuario ${usr_uuid}, rol ${rol_uuid}, empresa ${cmp_uuid}:`, error);
      return defaultValue;
    }
  }

  /**
   * Obtiene el valor booleano de una configuración.
   * Si la configuración no existe, retorna el valor por defecto.
   */
  async getBoolean(cmp_uuid: string, usr_uuid: string, rol_uuid: string, key: string, defaultValue: boolean = false): Promise<boolean> {
    const val = await this.getValue(cmp_uuid, usr_uuid, rol_uuid, key, defaultValue ? 'true' : 'false');
    return val.toLowerCase() === 'true' || val === '1';
  }

  /**
   * Obtiene el valor numérico de una configuración.
   * Si la configuración no existe o no es un número válido, retorna el valor por defecto.
   */
  async getNumber(cmp_uuid: string, usr_uuid: string, rol_uuid: string, key: string, defaultValue: number = 0): Promise<number> {
    const val = await this.getValue(cmp_uuid, usr_uuid, rol_uuid, key, String(defaultValue));
    const num = Number(val);
    return isNaN(num) ? defaultValue : num;
  }
}
