import { DataTypes, Model } from 'sequelize';
import {
    BudgetEntity,
    BudgetMetadata,
    BudgetStatus,
    BudgetType,
} from '../../../domain/budget/budget.entity';
import { sequelize } from '../../db/sequelize';

export class SequelizeBudget extends Model<
    BudgetEntity,
    Omit<BudgetEntity, 'id' | 'items'>
> {
    declare cmp_uuid: string;
    declare bud_uuid: string;
    declare cus_uuid: string | null;
    declare adr_uuid: string | null;
    declare wrk_uuid: string | null;
    declare usr_uuid: string | null;
    declare bud_number: string;
    declare bud_type: BudgetType;
    declare bud_status: BudgetStatus;
    declare bud_title: string | null;
    declare bud_date: Date;
    declare bud_validuntil: Date | null;
    declare bud_customername: string | null;
    declare bud_customercontact: string | null;
    declare bud_notes: string | null;
    declare bud_calculatorkey: string | null;
    declare bud_metadata: BudgetMetadata;
    declare bud_total: number;
    declare bud_deposit: number;
    declare bud_balance: number;
    declare bud_createdat: Date;
    declare bud_updatedat: Date;
}

SequelizeBudget.init(
    {
        cmp_uuid: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        bud_uuid: {
            type: DataTypes.STRING,
            primaryKey: true,
        },
        cus_uuid: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        adr_uuid: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        wrk_uuid: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        usr_uuid: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        bud_number: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        bud_type: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'PRESUPUESTO',
        },
        bud_status: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'DRAFT',
        },
        bud_title: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        bud_date: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        bud_validuntil: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        bud_customername: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        bud_customercontact: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        bud_notes: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        bud_calculatorkey: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        bud_metadata: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: { schemaVersion: 1 },
        },
        bud_total: {
            type: DataTypes.DECIMAL(14, 2),
            allowNull: false,
            defaultValue: 0,
        },
        bud_deposit: {
            type: DataTypes.DECIMAL(14, 2),
            allowNull: false,
            defaultValue: 0,
        },
        bud_balance: {
            type: DataTypes.DECIMAL(14, 2),
            allowNull: false,
            defaultValue: 0,
        },
        bud_createdat: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        bud_updatedat: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    },
    {
        sequelize,
        timestamps: true,
        createdAt: 'bud_createdat',
        updatedAt: 'bud_updatedat',
        tableName: 'bud_budgets',
    }
);
