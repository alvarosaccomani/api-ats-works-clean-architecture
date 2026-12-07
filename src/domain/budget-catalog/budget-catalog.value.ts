import moment from 'moment';
import { resolveUuid } from '../shared/uuid.helper';
import {
    BudgetCatalogCategory,
    BudgetCatalogItemCreateData,
    BudgetCatalogItemEntity,
} from './budget-catalog.entity';

export class BudgetCatalogItemValue implements BudgetCatalogItemEntity {
    cmp_uuid: string;
    bcat_uuid: string;
    bcat_cod: string | null;
    bcat_name: string;
    bcat_detail: string | null;
    bcat_category: BudgetCatalogCategory;
    bcat_unit: string;
    bcat_billingfactor: number;
    bcat_unitprice: number;
    bcat_calculatorkey: string | null;
    bcat_active: boolean;
    bcat_createdat: Date;
    bcat_updatedat: Date;

    constructor({
        cmp_uuid,
        bcat_uuid,
        bcat_cod = null,
        bcat_name,
        bcat_detail = null,
        bcat_category = 'MATERIAL',
        bcat_unit = 'u',
        bcat_billingfactor = 1,
        bcat_unitprice = 0,
        bcat_calculatorkey = null,
        bcat_active = true,
        bcat_createdat,
        bcat_updatedat,
    }: BudgetCatalogItemCreateData) {
        this.cmp_uuid = cmp_uuid;
        this.bcat_uuid = resolveUuid(bcat_uuid);
        this.bcat_cod = bcat_cod ?? null;
        this.bcat_name = bcat_name;
        this.bcat_detail = bcat_detail ?? null;
        this.bcat_category = bcat_category ?? 'MATERIAL';
        this.bcat_unit = bcat_unit ?? 'u';
        this.bcat_billingfactor = Number(bcat_billingfactor ?? 1);
        this.bcat_unitprice = Number(bcat_unitprice ?? 0);
        this.bcat_calculatorkey = bcat_calculatorkey ?? null;
        this.bcat_active = bcat_active ?? true;
        this.bcat_createdat = bcat_createdat ?? moment().toDate();
        this.bcat_updatedat = bcat_updatedat ?? moment().toDate();
    }
}
