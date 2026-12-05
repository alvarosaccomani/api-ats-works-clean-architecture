import { resolveUuid } from "../shared/uuid.helper";
import moment from 'moment';
import { WorkEntity } from "./work.entity";
import { WorkDetailEntity } from "../work-detail/work-detail.entity";

export class WorkValue implements WorkEntity {
    cmp_uuid: string;
    wrk_uuid: string;
    adr_uuid: string;
    wrk_description: string;
    wrk_workdate: Date;
    wrk_workdateinit: Date;
    wrk_workdatefinish: Date;
    wrks_uuid: string;
    wrk_user_uuid: string;
    wrk_operator_uuid1: string;
    wrk_operator_uuid2: string;
    wrk_operator_uuid3: string;
    wrk_operator_uuid4: string;
    wrk_customer: string;
    wrk_address: string;
    wrk_lat: number;
    wrk_lng: number;
    wrk_phone: string;
    wrk_route: string;
    twrk_uuid: string;
    itm_uuid: string;
    cmpitm_uuid: string;
    mitm_uuid: string;
    wrk_createdat: Date;
    wrk_updatedat: Date;
    workDetails: WorkDetailEntity[];
    wrk_order: number;
    wrk_defaultroute?: string;

    constructor({
        cmp_uuid,
        wrk_uuid,
        adr_uuid,
        wrk_description,
        wrk_workdate,
        wrk_workdateinit,
        wrk_workdatefinish,
        wrks_uuid,
        wrk_user_uuid,
        wrk_operator_uuid1,
        wrk_operator_uuid2,
        wrk_operator_uuid3,
        wrk_operator_uuid4,
        wrk_customer,
        wrk_address,
        wrk_lat,
        wrk_lng,
        wrk_phone,
        wrk_route,
        twrk_uuid,
        itm_uuid,
        cmpitm_uuid,
        mitm_uuid,
        wrk_createdat,
        wrk_updatedat,
        workDetails,
        wrk_order,
        wrk_defaultroute
    }: {
        cmp_uuid: string,
        wrk_uuid?: string,
        adr_uuid: string,
        wrk_description: string,
        wrk_workdate: Date,
        wrk_workdateinit: Date,
        wrk_workdatefinish: Date,
        wrks_uuid: string,
        wrk_user_uuid: string,
        wrk_operator_uuid1: string,
        wrk_operator_uuid2: string,
        wrk_operator_uuid3: string,
        wrk_operator_uuid4: string,
        wrk_customer: string,
        wrk_address: string,
        wrk_lat: number,
        wrk_lng: number,
        wrk_phone: string,
        wrk_route: string,
        twrk_uuid: string,
        itm_uuid: string,
        cmpitm_uuid: string,
        mitm_uuid: string,
        wrk_createdat?: Date,
        wrk_updatedat?: Date,
        workDetails?: WorkDetailEntity[],
        wrk_order: number,
        wrk_defaultroute?: string
    }) {
        this.cmp_uuid = cmp_uuid;
        this.wrk_uuid = resolveUuid(wrk_uuid);
        this.adr_uuid = adr_uuid;
        this.wrk_description = wrk_description;
        this.wrk_workdate = wrk_workdate;
        this.wrk_workdateinit = wrk_workdateinit;
        this.wrk_workdatefinish = wrk_workdatefinish;
        this.wrks_uuid = wrks_uuid;
        this.wrk_user_uuid = wrk_user_uuid;
        this.wrk_operator_uuid1 = wrk_operator_uuid1;
        this.wrk_operator_uuid2 = wrk_operator_uuid2;
        this.wrk_operator_uuid3 = wrk_operator_uuid3;
        this.wrk_operator_uuid4 = wrk_operator_uuid4;
        this.wrk_customer = wrk_customer;
        this.wrk_address = wrk_address;
        this.wrk_lat = wrk_lat;
        this.wrk_lng = wrk_lng;
        this.wrk_phone = wrk_phone;
        this.wrk_route = wrk_route;
        this.twrk_uuid = twrk_uuid;
        this.itm_uuid = itm_uuid;
        this.cmpitm_uuid = cmpitm_uuid;
        this.mitm_uuid = mitm_uuid;
        this.wrk_createdat = wrk_createdat ?? moment().toDate();
        this.wrk_updatedat = wrk_updatedat ?? moment().toDate();
        this.workDetails = workDetails ?? [];
        this.wrk_order = wrk_order;
        this.wrk_defaultroute = wrk_defaultroute;
    }
}