import { logger } from "../../utils/logger";
import { UserRolCompanySettingEntity, UserRolCompanySettingUpdateData } from "../../../domain/user-rol-company-setting/user-rol-company-setting.entity";
import { UserRolCompanySettingRepository } from "../../../domain/user-rol-company-setting/user-rol-company-setting.repository";
import { SequelizeUserRolCompanySetting } from "../../model/user-rol-company-setting/user-rol-company-setting.model";
import { Op } from "sequelize";

export class SequelizeRepository implements UserRolCompanySettingRepository {
    async getUserRolCompanySettings(cmp_uuid: string, usr_uuid: string, rol_uuid: string): Promise<UserRolCompanySettingEntity[] | null> {
        try {
            const settings = await SequelizeUserRolCompanySetting.findAll({
                where: {
                    cmp_uuid: cmp_uuid ?? null,
                    usr_uuid: usr_uuid ?? null,
                    rol_uuid: rol_uuid ?? null
                }
            });
            if(!settings) {
                throw new Error(`No hay configuraciones de roles por usuario`)
            };
            return settings.map(s => s.dataValues);
        } catch (error: any) {
            logger.error('Error en getUserRolCompanySettings repository:', error.message);
            throw error;
        }
    }

    async findUserRolCompanySettingById(cmp_uuid: string, usr_uuid: string, rol_uuid: string, usrrolcmpset_uuid: string): Promise<UserRolCompanySettingEntity | null> {
        try {
            const setting = await SequelizeUserRolCompanySetting.findOne({ 
                where: { 
                    cmp_uuid: cmp_uuid ?? null,
                    usr_uuid: usr_uuid ?? null,
                    rol_uuid: rol_uuid ?? null,
                    usrrolcmpset_uuid: usrrolcmpset_uuid ?? null
                }
            });
            if(!setting) {
                throw new Error(`No hay configuración de rol por usuario con el Id: ${usrrolcmpset_uuid}`);
            };
            return setting.dataValues;
        } catch (error: any) {
            logger.error('Error en findUserRolCompanySettingById repository:', error.message);
            throw error;
        }
    }

    async createUserRolCompanySetting(setting: UserRolCompanySettingEntity): Promise<UserRolCompanySettingEntity | null> {
        try {
            let { cmp_uuid, usr_uuid, rol_uuid, usrrolcmpset_uuid, usrrolcmpset_key, usrrolcmpset_parameter, usrrolcmpset_description, usrrolcmpset_value, dtp_uuid, usrrolcmpset_options, usrrolcmpset_group, usrrolcmpset_createdat, usrrolcmpset_updatedat } = setting;
            const result = await SequelizeUserRolCompanySetting.create({ cmp_uuid, usr_uuid, rol_uuid, usrrolcmpset_uuid, usrrolcmpset_key, usrrolcmpset_parameter, usrrolcmpset_description, usrrolcmpset_value, dtp_uuid, usrrolcmpset_options, usrrolcmpset_group, usrrolcmpset_createdat, usrrolcmpset_updatedat });
            if(!result) {
                throw new Error(`No se ha agregado la configuración de rol por usuario`);
            }
            return result.dataValues as UserRolCompanySettingEntity;
        } catch (error: any) {
            logger.error('Error en createUserRolCompanySetting repository:', error.message);
            throw error;
        }
    }

    async updateUserRolCompanySetting(cmp_uuid: string, usr_uuid: string, rol_uuid: string, usrrolcmpset_uuid: string, setting: UserRolCompanySettingUpdateData): Promise<UserRolCompanySettingEntity | null> {
        try {
            const [updatedCount, [updatedSetting]] = await SequelizeUserRolCompanySetting.update(
                { 
                    usrrolcmpset_key: setting.usrrolcmpset_key,
                    usrrolcmpset_parameter: setting.usrrolcmpset_parameter,
                    usrrolcmpset_description: setting.usrrolcmpset_description,
                    usrrolcmpset_value: setting.usrrolcmpset_value,
                    dtp_uuid: setting.dtp_uuid,
                    usrrolcmpset_options: setting.usrrolcmpset_options,
                    usrrolcmpset_group: setting.usrrolcmpset_group
                },
                { 
                    where: { cmp_uuid, usr_uuid, rol_uuid, usrrolcmpset_uuid },
                    returning: true,
                }
            );
            if (updatedCount === 0) {
                throw new Error(`No se ha actualizado la configuración de rol por usuario`);
            };
            return updatedSetting.get({ plain: true }) as UserRolCompanySettingEntity;
        } catch (error: any) {
            logger.error('Error en updateUserRolCompanySetting repository:', error.message);
            throw error;
        }
    }

    async deleteUserRolCompanySetting(cmp_uuid: string, usr_uuid: string, rol_uuid: string, usrrolcmpset_uuid: string): Promise<UserRolCompanySettingEntity | null> {
        try {
            const setting = await this.findUserRolCompanySettingById(cmp_uuid, usr_uuid, rol_uuid, usrrolcmpset_uuid);
            const result = await SequelizeUserRolCompanySetting.destroy({ where: { cmp_uuid, usr_uuid, rol_uuid, usrrolcmpset_uuid } });
            if(!result) {
                throw new Error(`No se ha eliminado la configuración de rol por usuario`);
            };
            return setting;
        } catch (error: any) {
            logger.error('Error en deleteUserRolCompanySetting repository:', error.message);
            throw error;
        }
    }

    async findUserRolCompanySettingByKey(cmp_uuid: string, usr_uuid: string, rol_uuid: string, key: string, excludeUuid?: string): Promise<UserRolCompanySettingEntity | null> {
        try {
            const whereCondition: any = { 
                cmp_uuid: cmp_uuid ?? null,
                usr_uuid: usr_uuid ?? null,
                rol_uuid: rol_uuid ?? null,
                usrrolcmpset_key: key ?? null
             };
            if (excludeUuid) {
                whereCondition.usrrolcmpset_uuid = { [Op.ne]: excludeUuid };
            }
            const setting = await SequelizeUserRolCompanySetting.findOne({ 
                where: whereCondition
            });
            return setting ? setting.dataValues : null;
        } catch (error: any) {
            logger.error('Error en findUserRolCompanySettingByKey repository:', error.message);
            throw error;
        }
    }
}
