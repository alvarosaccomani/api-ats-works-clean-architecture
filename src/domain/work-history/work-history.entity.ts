export interface WorkHistoryEntity {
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
}

//Update
export type WorkHistoryUpdateData = Pick<WorkHistoryEntity, 'wrkh_comment'>;
