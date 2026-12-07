export type BudgetType = 'PRESUPUESTO' | 'REMITO';
export type BudgetStatus = 'DRAFT' | 'SENT' | 'APPROVED' | 'REJECTED';
export type BudgetItemCategory = 'MATERIAL' | 'LABOR' | 'OTHER';
export type BudgetItemHighlight = 'none' | 'amber' | 'rose';

export interface BudgetMetadata {
    schemaVersion: number;
    [key: string]: unknown;
}

export interface BudgetItemEntity {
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
}

export interface BudgetEntity {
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
    items?: BudgetItemEntity[];
}

export type BudgetItemCreateInput = Omit<
    BudgetItemEntity,
    'cmp_uuid' | 'bud_uuid' | 'budi_uuid' | 'budi_subtotal' | 'budi_createdat' | 'budi_updatedat'
> & {
    budi_uuid?: string;
    budi_subtotal?: number;
    budi_createdat?: Date;
    budi_updatedat?: Date;
};

export type BudgetCreateInput = Omit<
    BudgetEntity,
    'bud_uuid' | 'bud_number' | 'bud_total' | 'bud_balance' | 'bud_createdat' | 'bud_updatedat' | 'items'
> & {
    bud_uuid?: string;
    bud_number?: string;
    bud_total?: number;
    bud_balance?: number;
    bud_createdat?: Date;
    bud_updatedat?: Date;
    items?: BudgetItemCreateInput[];
};

export type BudgetUpdateInput = Partial<
    Omit<BudgetCreateInput, 'cmp_uuid' | 'bud_uuid' | 'bud_createdat' | 'bud_updatedat'>
>;

export interface ConvertBudgetToWorkInput {
    wrk_workdate?: Date | string;
    wrks_uuid?: string;
    wrk_user_uuid?: string;
    wrk_description?: string;
    twrk_uuid?: string;
}

export interface ConvertBudgetToWorkResult {
    budget: BudgetEntity;
    wrk_uuid: string;
}
