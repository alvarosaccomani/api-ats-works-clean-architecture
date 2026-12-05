import { resolveUuid } from "../shared/uuid.helper";
import moment from 'moment';
import { WorkHistoryEntity } from "./work-history.entity";

export class WorkHistoryValue implements WorkHistoryEntity {
    cmp_uuid: string;
    wrk_uuid: string;
    wrkh_uuid: string;
    wrks_uuid: string;
    usr_uuid: string;
    wrkh_olddate?: Date | null;
    wrkh_newdate?: Date | null;
    wrkh_oldroute?: string | null;
    wrkh_newroute?: string | null;
    wrkh_comment: string;
    wrkh_createdat: Date;
    
    constructor({
            cmp_uuid,
            wrk_uuid,
            wrkh_uuid,
            wrks_uuid,
            usr_uuid,
            wrkh_olddate,
            wrkh_newdate,
            wrkh_oldroute,
            wrkh_newroute,
            wrkh_comment,
            wrkh_createdat
        }:{ 
            cmp_uuid: string,
            wrk_uuid: string,
            wrkh_uuid?: string,
            wrks_uuid: string,
            usr_uuid: string,
            wrkh_olddate?: Date | null,
            wrkh_newdate?: Date | null,
            wrkh_oldroute?: string | null,
            wrkh_newroute?: string | null,
            wrkh_comment: string,
            wrkh_createdat?: Date
        }) {
        this.cmp_uuid = cmp_uuid;
        this.wrk_uuid = wrk_uuid;
        this.wrkh_uuid = resolveUuid(wrkh_uuid);
        this.wrks_uuid = wrks_uuid;
        this.usr_uuid = usr_uuid;
        this.wrkh_olddate = wrkh_olddate ?? null;
        this.wrkh_newdate = wrkh_newdate ?? null;
        this.wrkh_oldroute = wrkh_oldroute ?? null;
        this.wrkh_newroute = wrkh_newroute ?? null;
        this.wrkh_comment = wrkh_comment;
        this.wrkh_createdat = wrkh_createdat ?? moment().toDate();
    }
}