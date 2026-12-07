import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../db/sequelize';
import {
    BudgetCatalogCategory,
    BudgetCatalogItemEntity,
} from '../../../domain/budget-catalog/budget-catalog.entity';

export class SequelizeBudgetCatalogItem extends Model<
    BudgetCatalogItemEntity,
    Omit<BudgetCatalogItemEntity, 'id'>
> {
    declare cmp_uuid: string;
    declare bcat_uuid: string;
    declare bcat_cod: string | null;
    declare bcat_name: string;
    declare bcat_detail: string | null;
    declare bcat_category: BudgetCatalogCategory;
    declare bcat_unit: string;
    declare bcat_billingfactor: number;
    declare bcat_unitprice: number;
    declare bcat_calculatorkey: string | null;
    declare bcat_active: boolean;
    declare bcat_createdat: Date;
    declare bcat_updatedat: Date;
}

SequelizeBudgetCatalogItem.init(
    {
        cmp_uuid: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        bcat_uuid: {
            type: DataTypes.STRING,
            primaryKey: true,
        },
        bcat_cod: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        bcat_name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        bcat_detail: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        bcat_category: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'MATERIAL',
        },
        bcat_unit: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'u',
        },
        bcat_billingfactor: {
            type: DataTypes.DECIMAL(12, 4),
            allowNull: false,
            defaultValue: 1,
        },
        bcat_unitprice: {
            type: DataTypes.DECIMAL(14, 2),
            allowNull: false,
            defaultValue: 0,
        },
        bcat_calculatorkey: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        bcat_active: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },
        bcat_createdat: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        bcat_updatedat: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    },
    {
        sequelize,
        timestamps: true,
        createdAt: 'bcat_createdat',
        updatedAt: 'bcat_updatedat',
        tableName: 'bcat_budgetcatalogitems',
    }
);
