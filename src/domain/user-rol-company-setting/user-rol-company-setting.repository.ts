import { UserRolCompanySettingEntity, UserRolCompanySettingUpdateData } from "./user-rol-company-setting.entity";

export interface UserRolCompanySettingRepository {
    getUserRolCompanySettings(cmp_uuid: string, usr_uuid: string, rol_uuid: string): Promise<UserRolCompanySettingEntity[] | null>;
    findUserRolCompanySettingById(cmp_uuid: string, usr_uuid: string, rol_uuid: string, usrrolcmpset_uuid: string): Promise<UserRolCompanySettingEntity | null>;
    createUserRolCompanySetting(setting: UserRolCompanySettingEntity): Promise<UserRolCompanySettingEntity | null>;
    updateUserRolCompanySetting(cmp_uuid: string, usr_uuid: string, rol_uuid: string, usrrolcmpset_uuid: string, setting: UserRolCompanySettingUpdateData): Promise<UserRolCompanySettingEntity | null>;
    deleteUserRolCompanySetting(cmp_uuid: string, usr_uuid: string, rol_uuid: string, usrrolcmpset_uuid: string): Promise<UserRolCompanySettingEntity | null>;
    findUserRolCompanySettingByKey(cmp_uuid: string, usr_uuid: string, rol_uuid: string, key: string, excludeUuid?: string | null): Promise<UserRolCompanySettingEntity | null>;
}