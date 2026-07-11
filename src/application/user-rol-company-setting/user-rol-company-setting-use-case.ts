import { UserRolCompanySettingRepository } from "../../domain/user-rol-company-setting/user-rol-company-setting.repository";
import { UserRolCompanySettingValue } from "../../domain/user-rol-company-setting/user-rol-company-setting.value";
import { TimezoneConverter } from "../../infrastructure/utils/TimezoneConverter";

export class UserRolCompanySettingUseCase {
    constructor(
        private readonly repository: UserRolCompanySettingRepository
    ) {
        this.getUserRolCompanySettings = this.getUserRolCompanySettings.bind(this);
        this.getDetailUserRolCompanySetting = this.getDetailUserRolCompanySetting.bind(this);
        this.createUserRolCompanySetting = this.createUserRolCompanySetting.bind(this);
        this.updateUserRolCompanySetting = this.updateUserRolCompanySetting.bind(this);
        this.deleteUserRolCompanySetting = this.deleteUserRolCompanySetting.bind(this);
        this.findUserRolCompanySettingByKey = this.findUserRolCompanySettingByKey.bind(this);
    }

    public async getUserRolCompanySettings(cmp_uuid: string, usr_uuid: string, rol_uuid: string) {
        try {
            const settings = await this.repository.getUserRolCompanySettings(cmp_uuid, usr_uuid, rol_uuid);
            if (!settings) {
                throw new Error('No hay configuraciones de roles por usuario.');
            }
            return settings.map(setting => ({
                cmp_uuid: setting.cmp_uuid,
                usr_uuid: setting.usr_uuid,
                rol_uuid: setting.rol_uuid,
                usrrolcmpset_uuid: setting.usrrolcmpset_uuid,
                usrrolcmpset_key: setting.usrrolcmpset_key,    
                usrrolcmpset_parameter: setting.usrrolcmpset_parameter,
                usrrolcmpset_description: setting.usrrolcmpset_description,
                usrrolcmpset_value: setting.usrrolcmpset_value,
                dtp_uuid: setting.dtp_uuid,
                usrrolcmpset_options: setting.usrrolcmpset_options,
                usrrolcmpset_group: setting.usrrolcmpset_group,
                usrrolcmpset_createdat: TimezoneConverter.toIsoStringInTimezone(setting.usrrolcmpset_createdat, 'America/Buenos_Aires'),
                usrrolcmpset_updatedat: TimezoneConverter.toIsoStringInTimezone(setting.usrrolcmpset_updatedat, 'America/Buenos_Aires')
            }));
        } catch (error: any) {
            console.error('Error en getUserRolCompanySettings (use case):', error.message);
            throw error;
        }
    }

    public async getDetailUserRolCompanySetting(cmp_uuid: string, usr_uuid: string, rol_uuid: string, usrrolcmpset_uuid: string) {
        try {
            const setting = await this.repository.findUserRolCompanySettingById(cmp_uuid, usr_uuid, rol_uuid, usrrolcmpset_uuid);
            if (!setting) {
                throw new Error(`No hay configuración de rol por usuario con el Id: ${usrrolcmpset_uuid}`);
            }
            return {
                cmp_uuid: setting.cmp_uuid,
                usr_uuid: setting.usr_uuid,
                rol_uuid: setting.rol_uuid,
                usrrolcmpset_uuid: setting.usrrolcmpset_uuid,
                usrrolcmpset_key: setting.usrrolcmpset_key,    
                usrrolcmpset_parameter: setting.usrrolcmpset_parameter,
                usrrolcmpset_description: setting.usrrolcmpset_description,
                usrrolcmpset_value: setting.usrrolcmpset_value,
                dtp_uuid: setting.dtp_uuid,
                usrrolcmpset_options: setting.usrrolcmpset_options,
                usrrolcmpset_group: setting.usrrolcmpset_group,
                usrrolcmpset_createdat: TimezoneConverter.toIsoStringInTimezone(setting.usrrolcmpset_createdat, 'America/Buenos_Aires'),
                usrrolcmpset_updatedat: TimezoneConverter.toIsoStringInTimezone(setting.usrrolcmpset_updatedat, 'America/Buenos_Aires')
            };
        } catch (error: any) {
            console.error('Error en getDetailUserRolCompanySetting (use case):', error.message);
            throw error;
        }
    }
    
    public async createUserRolCompanySetting({ cmp_uuid, usr_uuid, rol_uuid, usrrolcmpset_uuid, usrrolcmpset_key, usrrolcmpset_parameter, usrrolcmpset_description, usrrolcmpset_value, dtp_uuid, usrrolcmpset_options, usrrolcmpset_group } : { cmp_uuid: string, usr_uuid: string, rol_uuid: string, usrrolcmpset_uuid: string, usrrolcmpset_key: string, usrrolcmpset_parameter: string, usrrolcmpset_description: string, usrrolcmpset_value: string, dtp_uuid: string, usrrolcmpset_options: string, usrrolcmpset_group: string }) {
        try {
            const settingValue = new UserRolCompanySettingValue({ cmp_uuid, usr_uuid, rol_uuid, usrrolcmpset_uuid, usrrolcmpset_key, usrrolcmpset_parameter, usrrolcmpset_description, usrrolcmpset_value, dtp_uuid, usrrolcmpset_options, usrrolcmpset_group });
            const settingCreated = await this.repository.createUserRolCompanySetting(settingValue);
            if (!settingCreated) {
                throw new Error(`No se pudo insertar la configuración de rol por usuario.`);
            }
            return {
                cmp_uuid: settingCreated.cmp_uuid,
                usr_uuid: settingCreated.usr_uuid,
                rol_uuid: settingCreated.rol_uuid,
                usrrolcmpset_uuid: settingCreated.usrrolcmpset_uuid,
                usrrolcmpset_key: settingCreated.usrrolcmpset_key,    
                usrrolcmpset_parameter: settingCreated.usrrolcmpset_parameter,
                usrrolcmpset_description: settingCreated.usrrolcmpset_description,
                usrrolcmpset_value: settingCreated.usrrolcmpset_value,
                dtp_uuid: settingCreated.dtp_uuid,
                usrrolcmpset_options: settingCreated.usrrolcmpset_options,
                usrrolcmpset_group: settingCreated.usrrolcmpset_group,
                usrrolcmpset_createdat: TimezoneConverter.toIsoStringInTimezone(settingCreated.usrrolcmpset_createdat, 'America/Buenos_Aires'),
                usrrolcmpset_updatedat: TimezoneConverter.toIsoStringInTimezone(settingCreated.usrrolcmpset_updatedat, 'America/Buenos_Aires')
            };
        } catch (error: any) {
            console.error('Error en createUserRolCompanySetting (use case):', error.message);
            throw error;
        }
    }

    public async updateUserRolCompanySetting(cmp_uuid: string, usr_uuid: string, rol_uuid: string, usrrolcmpset_uuid: string, { usrrolcmpset_key, usrrolcmpset_parameter, usrrolcmpset_description, usrrolcmpset_value, dtp_uuid, usrrolcmpset_options, usrrolcmpset_group } : { usrrolcmpset_key: string, usrrolcmpset_parameter: string, usrrolcmpset_description: string, usrrolcmpset_value: string, dtp_uuid: string, usrrolcmpset_options: string, usrrolcmpset_group: string }) {
        try {
            const settingUpdated = await this.repository.updateUserRolCompanySetting(cmp_uuid, usr_uuid, rol_uuid, usrrolcmpset_uuid, { usrrolcmpset_key, usrrolcmpset_parameter, usrrolcmpset_description, usrrolcmpset_value, dtp_uuid, usrrolcmpset_options, usrrolcmpset_group });
            if (!settingUpdated) {
                throw new Error(`No se pudo actualizar la configuración de rol por usuario.`);
            }
            return {
                cmp_uuid: settingUpdated.cmp_uuid,
                usr_uuid: settingUpdated.usr_uuid,
                rol_uuid: settingUpdated.rol_uuid,
                usrrolcmpset_uuid: settingUpdated.usrrolcmpset_uuid,
                usrrolcmpset_key: settingUpdated.usrrolcmpset_key,    
                usrrolcmpset_parameter: settingUpdated.usrrolcmpset_parameter,
                usrrolcmpset_description: settingUpdated.usrrolcmpset_description,
                usrrolcmpset_value: settingUpdated.usrrolcmpset_value,
                dtp_uuid: settingUpdated.dtp_uuid,
                usrrolcmpset_options: settingUpdated.usrrolcmpset_options,
                usrrolcmpset_group: settingUpdated.usrrolcmpset_group,
                usrrolcmpset_createdat: TimezoneConverter.toIsoStringInTimezone(settingUpdated.usrrolcmpset_createdat, 'America/Buenos_Aires'),
                usrrolcmpset_updatedat: TimezoneConverter.toIsoStringInTimezone(settingUpdated.usrrolcmpset_updatedat, 'America/Buenos_Aires')
            };
        } catch (error: any) {
            console.error('Error en updateUserRolCompanySetting (use case):', error.message);
            throw error;
        }
    }

    public async deleteUserRolCompanySetting(cmp_uuid: string, usr_uuid: string, rol_uuid: string, usrrolcmpset_uuid: string) {
        try {
            const settingDeleted = await this.repository.deleteUserRolCompanySetting(cmp_uuid, usr_uuid, rol_uuid, usrrolcmpset_uuid);
            if (!settingDeleted) {
                throw new Error(`No se pudo eliminar la configuración de rol por usuario.`);
            }
            return {
                cmp_uuid: settingDeleted.cmp_uuid,
                usr_uuid: settingDeleted.usr_uuid,
                rol_uuid: settingDeleted.rol_uuid,
                usrrolcmpset_uuid: settingDeleted.usrrolcmpset_uuid,
                usrrolcmpset_key: settingDeleted.usrrolcmpset_key,    
                usrrolcmpset_parameter: settingDeleted.usrrolcmpset_parameter,
                usrrolcmpset_description: settingDeleted.usrrolcmpset_description,
                usrrolcmpset_value: settingDeleted.usrrolcmpset_value,
                dtp_uuid: settingDeleted.dtp_uuid,
                usrrolcmpset_options: settingDeleted.usrrolcmpset_options,
                usrrolcmpset_group: settingDeleted.usrrolcmpset_group,
                usrrolcmpset_createdat: TimezoneConverter.toIsoStringInTimezone(settingDeleted.usrrolcmpset_createdat, 'America/Buenos_Aires'),
                usrrolcmpset_updatedat: TimezoneConverter.toIsoStringInTimezone(settingDeleted.usrrolcmpset_updatedat, 'America/Buenos_Aires')
            };
        } catch (error: any) {
            console.error('Error en deleteUserRolCompanySetting (use case):', error.message);
            throw error;
        }
    }

    public async findUserRolCompanySettingByKey(cmp_uuid: string, usr_uuid: string, rol_uuid: string, key: string, excludeUuid?: string) {
        try {
            const setting = await this.repository.findUserRolCompanySettingByKey(cmp_uuid, usr_uuid, rol_uuid, key, excludeUuid);
            if (setting) {
                throw new Error(`Ya existe una configuración de rol por usuario con la key ${key}.`);
            }
            return setting;
        } catch (error: any) {
            console.error('Error en findUserRolCompanySettingByKey (use case):', error.message);
            throw error;
        }
    }
}
