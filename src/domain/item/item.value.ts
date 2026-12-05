import { resolveUuid } from "../shared/uuid.helper";
import moment from 'moment';
import { ItemEntity } from "./item.entity";

export class ItemValue implements ItemEntity {
    itm_uuid: string;
    itm_name: string;
    itm_description: string;
    itm_createdat: Date;
    itm_updatedat: Date;
    
    constructor({
            itm_uuid,
            itm_name,
            itm_description,
            itm_createdat,
            itm_updatedat
        }:{ 
            itm_uuid: string,
            itm_name: string,
            itm_description: string,
            itm_createdat?: Date,
            itm_updatedat?: Date
        }) {
        this.itm_uuid = resolveUuid(itm_uuid);
        this.itm_name = itm_name;
        this.itm_description = itm_description;
        this.itm_createdat = itm_createdat ?? moment().toDate();
        this.itm_updatedat = itm_updatedat ?? moment().toDate();
    }
}