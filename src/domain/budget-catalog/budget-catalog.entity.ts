export type BudgetCatalogCategory = 'MATERIAL' | 'LABOR' | 'OTHER';

export interface BudgetCatalogItemEntity {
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
}

export type BudgetCatalogItemCreateData = Omit<
    BudgetCatalogItemEntity,
    'bcat_uuid' | 'bcat_createdat' | 'bcat_updatedat'
> & {
    bcat_uuid?: string;
    bcat_createdat?: Date;
    bcat_updatedat?: Date;
};

export type BudgetCatalogItemUpdateData = Partial<
    Pick<
        BudgetCatalogItemEntity,
        | 'bcat_cod'
        | 'bcat_name'
        | 'bcat_detail'
        | 'bcat_category'
        | 'bcat_unit'
        | 'bcat_billingfactor'
        | 'bcat_unitprice'
        | 'bcat_calculatorkey'
        | 'bcat_active'
    >
>;
