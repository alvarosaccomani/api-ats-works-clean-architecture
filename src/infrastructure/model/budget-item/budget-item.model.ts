import { DataTypes, Model } from 'sequelize';
import {
    BudgetItemCategory,
    BudgetItemEntity,
    BudgetItemHighlight,
} from '../../../domain/budget/budget.entity';
import { sequelize } from '../../db/sequelize';

export class SequelizeBudgetItem extends Model<
    BudgetItemEntity,
    Omit<BudgetItemEntity, 'id'>
> {
    declare cmp_uuid: string;
    declare bud_uuid: string;
    declare budi_uuid: string;
    declare bcat_uuid: string | null;
    declare budi_name: string;
    declare budi_detail: string | null;
    declare budi_category: BudgetItemCategory;
    declare budi_quantity: number;
    declare budi_unit: string;
    declare budi_billingfactor: number;
    declare budi_unitprice: number;
    declare budi_subtotal: number;
    declare budi_highlight: BudgetItemHighlight;
    declare budi_order: number;
    declare budi_createdat: Date;
    declare budi_updatedat: Date;
}

SequelizeBudgetItem.init(
    {
        cmp_uuid: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        bud_uuid: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        budi_uuid: {
            type: DataTypes.STRING,
            primaryKey: true,
        },
        bcat_uuid: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        budi_name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        budi_detail: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        budi_category: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'MATERIAL',
        },
        budi_quantity: {
            type: DataTypes.DECIMAL(12, 4),
            allowNull: false,
            defaultValue: 1,
        },
        budi_unit: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'u',
        },
        budi_billingfactor: {
            type: DataTypes.DECIMAL(12, 4),
            allowNull: false,
            defaultValue: 1,
        },
        budi_unitprice: {
            type: DataTypes.DECIMAL(14, 2),
            allowNull: false,
            defaultValue: 0,
        },
        budi_subtotal: {
            type: DataTypes.DECIMAL(14, 2),
            allowNull: false,
            defaultValue: 0,
        },
        budi_highlight: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'none',
        },
        budi_order: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
        },
        budi_createdat: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        budi_updatedat: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    },
    {
        sequelize,
        timestamps: true,
        createdAt: 'budi_createdat',
        updatedAt: 'budi_updatedat',
        tableName: 'budi_budgetitems',
    }
);
