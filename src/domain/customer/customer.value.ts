import { resolveUuid } from "../shared/uuid.helper";
import moment from 'moment';
import { CustomerEntity } from "./customer.entity";

export class CustomerValue implements CustomerEntity {
    cmp_uuid: string;
    cus_uuid: string;
    cus_fullname: string;
    cus_email: string;
    cus_phone: string;
    cus_dateofbirth: Date;
    rou_uuid: string;
    rou_uuids?: string[];
    pmt_uuid: string;
    usr_uuid: string;
    cus_subscriptionplanbycustomer: boolean;
    subp_uuid: string;
    cus_order: number;
    cus_active: boolean;
    cus_createdat: Date;
    cus_updatedat: Date;
    
    constructor({
            cmp_uuid,
            cus_uuid,
            cus_fullname,
            cus_email,
            cus_phone,
            cus_dateofbirth,
            rou_uuid,
            rou_uuids,
            pmt_uuid,
            usr_uuid,
            cus_subscriptionplanbycustomer,
            subp_uuid,
            cus_order,
            cus_active,
            cus_createdat,
            cus_updatedat
        }:{ 
            cmp_uuid: string,
            cus_uuid: string,
            cus_fullname: string,
            cus_email: string,
            cus_phone: string,
            cus_dateofbirth: Date,
            rou_uuid: string,
            rou_uuids?: string[],
            pmt_uuid: string,
            usr_uuid: string,
            cus_subscriptionplanbycustomer: boolean,
            subp_uuid: string,
            cus_order: number,
            cus_active: boolean,
            cus_createdat?: Date,
            cus_updatedat?: Date
        }) {
        this.cmp_uuid = cmp_uuid;
        this.cus_uuid = resolveUuid(cus_uuid);
        this.cus_fullname = cus_fullname;
        this.cus_email = cus_email;
        this.cus_phone = cus_phone;
        this.cus_dateofbirth = cus_dateofbirth;
        this.rou_uuid = rou_uuid;
        this.rou_uuids = rou_uuids;
        this.pmt_uuid = pmt_uuid;
        this.usr_uuid = usr_uuid;
        this.cus_subscriptionplanbycustomer = cus_subscriptionplanbycustomer;
        this.subp_uuid = subp_uuid;
        this.cus_order = cus_order;
        this.cus_active = cus_active;
        this.cus_createdat = cus_createdat ?? moment().toDate();
        this.cus_updatedat = cus_updatedat ?? moment().toDate();
    }
}