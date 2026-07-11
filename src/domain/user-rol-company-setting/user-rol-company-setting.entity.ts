export interface UserRolCompanySettingEntity {
    cmp_uuid: string,
    usr_uuid: string,
    rol_uuid: string,
    usrrolcmpset_uuid: string,
    usrrolcmpset_key: string,
    usrrolcmpset_parameter: string,
    usrrolcmpset_description: string,
    usrrolcmpset_value: string,
    dtp_uuid: string,
    usrrolcmpset_options: string,
    usrrolcmpset_group: string,
    usrrolcmpset_createdat: Date,
    usrrolcmpset_updatedat: Date
}

//Update
export type UserRolCompanySettingUpdateData = Pick<UserRolCompanySettingEntity, 'usrrolcmpset_key' | 'usrrolcmpset_parameter' | 'usrrolcmpset_description' | 'usrrolcmpset_value' | 'dtp_uuid' | 'usrrolcmpset_options' | 'usrrolcmpset_group'>;
