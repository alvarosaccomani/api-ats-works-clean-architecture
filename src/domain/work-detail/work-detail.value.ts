import { resolveUuid } from "../shared/uuid.helper";
import moment from 'moment';
import { WorkDetailEntity } from "./work-detail.entity";

export class WorkDetailValue implements WorkDetailEntity {
    cmp_uuid: string;
    wrk_uuid: string;
    wrkd_uuid: string;
    wrkd_key: string;	
    wrkd_name: string;
    wrkd_description: string;
    dtp_uuid: string;
    wrkd_value: string;
    wrkd_order: string;
    wrkd_groupkey: string;
    wrkd_metrictype: string;
    wrkd_isdashboard: boolean;
    wrkd_worker: string;
    wrkd_createdat: Date;
    wrkd_updatedat: Date;
    
    constructor({
            cmp_uuid,
            wrk_uuid,
            wrkd_uuid,
            wrkd_key,	
            wrkd_name,
            wrkd_description,
            dtp_uuid,
            wrkd_value,
            wrkd_order,
            wrkd_groupkey,
            wrkd_metrictype,
            wrkd_isdashboard,
            wrkd_worker,
            wrkd_createdat,
            wrkd_updatedat
        }:{ 
            cmp_uuid: string,
            wrk_uuid: string,
            wrkd_uuid: string,
            wrkd_key: string,	
            wrkd_name: string,
            wrkd_description: string,
            dtp_uuid: string,
            wrkd_value: string,
            wrkd_order: string,
            wrkd_groupkey: string,
            wrkd_metrictype: string,
            wrkd_isdashboard: boolean,
            wrkd_worker: string,
            wrkd_createdat?: Date,
            wrkd_updatedat?: Date
        }) {
        this.cmp_uuid = cmp_uuid;
        this.wrk_uuid = wrk_uuid;
        this.wrkd_uuid = resolveUuid(wrkd_uuid);
        this.wrkd_key = wrkd_key;
        this.wrkd_name = wrkd_name;
        this.wrkd_description = wrkd_description;
        this.dtp_uuid = dtp_uuid;
        this.wrkd_value = wrkd_value;
        this.wrkd_order = wrkd_order;
        this.wrkd_groupkey = wrkd_groupkey;
        this.wrkd_metrictype = wrkd_metrictype;
        this.wrkd_isdashboard = wrkd_isdashboard;
        this.wrkd_worker = wrkd_worker;
        this.wrkd_createdat = wrkd_createdat ?? moment().toDate();
        this.wrkd_updatedat = wrkd_updatedat ?? moment().toDate();
    }
}