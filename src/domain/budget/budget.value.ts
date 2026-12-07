import moment from 'moment';
import { resolveUuid } from '../shared/uuid.helper';
import {
    BudgetCreateInput,
    BudgetEntity,
    BudgetItemCategory,
    BudgetItemCreateInput,
    BudgetItemEntity,
    BudgetItemHighlight,
    BudgetMetadata,
    BudgetStatus,
    BudgetType,
} from './budget.entity';

export function roundCents(value: number): number {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export class BudgetItemValue implements BudgetItemEntity {
    cmp_uuid: string;
    bud_uuid: string;
    budi_uuid: string;
    bcat_uuid: string | null;
    budi_name: string;
    budi_detail: string | null;
    budi_category: BudgetItemCategory;
    budi_quantity: number;
    budi_unit: string;
    budi_billingfactor: number;
    budi_unitprice: number;
    budi_subtotal: number;
    budi_highlight: BudgetItemHighlight;
    budi_order: number;
    budi_createdat: Date;
    budi_updatedat: Date;

    constructor(
        cmp_uuid: string,
        bud_uuid: string,
        item: BudgetItemCreateInput,
        index = 0
    ) {
        const quantity = Number(item.budi_quantity ?? 1);
        const billingFactor = Number(item.budi_billingfactor ?? 1);
        const unitPrice = Number(item.budi_unitprice ?? 0);

        this.cmp_uuid = cmp_uuid;
        this.bud_uuid = bud_uuid;
        this.budi_uuid = resolveUuid(item.budi_uuid);
        this.bcat_uuid = item.bcat_uuid ?? null;
        this.budi_name = item.budi_name;
        this.budi_detail = item.budi_detail ?? null;
        this.budi_category = item.budi_category ?? 'MATERIAL';
        this.budi_quantity = quantity;
        this.budi_unit = item.budi_unit ?? 'u';
        this.budi_billingfactor = billingFactor;
        this.budi_unitprice = unitPrice;
        this.budi_subtotal = roundCents(quantity * billingFactor * unitPrice);
        this.budi_highlight = item.budi_highlight ?? 'none';
        this.budi_order = Number(item.budi_order ?? index);
        this.budi_createdat = item.budi_createdat ?? moment().toDate();
        this.budi_updatedat = item.budi_updatedat ?? moment().toDate();
    }
}

export class BudgetValue implements BudgetEntity {
    cmp_uuid: string;
    bud_uuid: string;
    cus_uuid: string | null;
    adr_uuid: string | null;
    wrk_uuid: string | null;
    usr_uuid: string | null;
    bud_number: string;
    bud_type: BudgetType;
    bud_status: BudgetStatus;
    bud_title: string | null;
    bud_date: Date;
    bud_validuntil: Date | null;
    bud_customername: string | null;
    bud_customercontact: string | null;
    bud_notes: string | null;
    bud_calculatorkey: string | null;
    bud_metadata: BudgetMetadata;
    bud_total: number;
    bud_deposit: number;
    bud_balance: number;
    bud_createdat: Date;
    bud_updatedat: Date;
    items: BudgetItemEntity[];

    constructor(input: BudgetCreateInput) {
        const bud_uuid = resolveUuid(input.bud_uuid);
        const items = (input.items ?? []).map(
            (item, idx) => new BudgetItemValue(input.cmp_uuid, bud_uuid, item, idx)
        );
        const total = roundCents(
            items.reduce((acc, item) => acc + Number(item.budi_subtotal ?? 0), 0)
        );
        const deposit = roundCents(Number(input.bud_deposit ?? 0));
        const balance = roundCents(Math.max(0, total - deposit));

        const rawMetadata: Partial<BudgetMetadata> =
            input.bud_metadata && typeof input.bud_metadata === 'object'
                ? input.bud_metadata
                : {};
        const metadata: BudgetMetadata = {
            ...rawMetadata,
            schemaVersion:
                typeof rawMetadata.schemaVersion === 'number'
                    ? rawMetadata.schemaVersion
                    : 1,
        };

        this.cmp_uuid = input.cmp_uuid;
        this.bud_uuid = bud_uuid;
        this.cus_uuid = input.cus_uuid ?? null;
        this.adr_uuid = input.adr_uuid ?? null;
        this.wrk_uuid = input.wrk_uuid ?? null;
        this.usr_uuid = input.usr_uuid ?? null;
        this.bud_number = input.bud_number?.trim() ?? '';
        this.bud_type = input.bud_type ?? 'PRESUPUESTO';
        this.bud_status = input.bud_status ?? 'DRAFT';
        this.bud_title = input.bud_title ?? null;
        this.bud_date = input.bud_date ? new Date(input.bud_date) : moment().toDate();
        this.bud_validuntil = input.bud_validuntil ? new Date(input.bud_validuntil) : null;
        this.bud_customername = input.bud_customername ?? null;
        this.bud_customercontact = input.bud_customercontact ?? null;
        this.bud_notes = input.bud_notes ?? null;
        this.bud_calculatorkey = input.bud_calculatorkey ?? null;
        this.bud_metadata = metadata;
        this.bud_total = total;
        this.bud_deposit = deposit;
        this.bud_balance = balance;
        this.bud_createdat = input.bud_createdat ?? moment().toDate();
        this.bud_updatedat = input.bud_updatedat ?? moment().toDate();
        this.items = items;
    }
}
