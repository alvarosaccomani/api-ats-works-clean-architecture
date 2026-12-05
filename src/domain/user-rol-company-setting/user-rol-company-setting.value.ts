import { resolveUuid } from "../shared/uuid.helper";
import moment from 'moment';
import { UserRolCompanySettingEntity } from "./user-rol-company-setting.entity";

export class UserRolCompanySettingValue implements UserRolCompanySettingEntity {
    cmp_uuid: string;
    usr_uuid: string;
    rol_uuid: string;
    usrrolcmpset_uuid: string;
    usrrolcmpset_key: string;
    usrrolcmpset_parameter: string;
    usrrolcmpset_description: string;
    usrrolcmpset_value: string;
    dtp_uuid: string;
    usrrolcmpset_options: string;
    usrrolcmpset_group: string;
    usrrolcmpset_createdat: Date;
    usrrolcmpset_updatedat: Date;
    
    constructor({
            cmp_uuid,
            usr_uuid,
            rol_uuid,
            usrrolcmpset_uuid,
            usrrolcmpset_key,    
            usrrolcmpset_parameter,
            usrrolcmpset_description,
            usrrolcmpset_value,
            dtp_uuid,
            usrrolcmpset_options,
            usrrolcmpset_group,
            usrrolcmpset_createdat,
            usrrolcmpset_updatedat
        }:{ 
            cmp_uuid: string,
            usr_uuid: string,
            rol_uuid: string,
            usrrolcmpset_uuid?: string,
            usrrolcmpset_key: string,    
            usrrolcmpset_parameter: string,
            usrrolcmpset_description: string,
            usrrolcmpset_value: string,
            dtp_uuid: string,
            usrrolcmpset_options: string,
            usrrolcmpset_group: string,
            usrrolcmpset_createdat?: Date,
            usrrolcmpset_updatedat?: Date
        }) {
        this.cmp_uuid = cmp_uuid;
        this.usr_uuid = usr_uuid;
        this.rol_uuid = rol_uuid;
        this.usrrolcmpset_uuid = resolveUuid(usrrolcmpset_uuid);
        this.usrrolcmpset_key = usrrolcmpset_key;    
        this.usrrolcmpset_parameter = usrrolcmpset_parameter;
        this.usrrolcmpset_description = usrrolcmpset_description;
        this.usrrolcmpset_value = usrrolcmpset_value;
        this.dtp_uuid = dtp_uuid;
        this.usrrolcmpset_options = usrrolcmpset_options;
        this.usrrolcmpset_group = usrrolcmpset_group;
        this.usrrolcmpset_createdat = usrrolcmpset_createdat ?? moment().toDate();
        this.usrrolcmpset_updatedat = usrrolcmpset_updatedat ?? moment().toDate();
    }
}