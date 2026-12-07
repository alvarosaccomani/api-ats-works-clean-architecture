import { SequelizeCustomer } from './customer/customer.model';
import { SequelizeRoute } from './route/route.model';
import { SequelizeAddress } from './address/address.model';
import { SequelizeCustomerRoute } from './customer-route/customer-route.model';
import { SequelizeMetricType } from './metric-type/metric-type.model';
import { SequelizeDetailModelItem } from './detail-model-item/detail-model-item.model';

//----------------------------------------------------------------
// CUSTOMERS
//----------------------------------------------------------------

//Sequelize Route Foreign Key
SequelizeCustomer.belongsTo(SequelizeRoute, {
    foreignKey: "cmp_uuid",
    targetKey: "cmp_uuid"
});
SequelizeCustomer.belongsTo(SequelizeRoute, {
    foreignKey: 'rou_uuid',
    targetKey: "rou_uuid",
    as: 'rou'
});

//Sequelize Customer Route Foreign Key
SequelizeCustomer.hasMany(SequelizeCustomerRoute, {
    foreignKey: "cmp_uuid",
    sourceKey: 'cmp_uuid'
});
SequelizeCustomer.hasMany(SequelizeCustomerRoute, {
    foreignKey: 'cus_uuid',
    sourceKey: 'cus_uuid',
    as: 'customerRoutes'
});

SequelizeCustomerRoute.belongsTo(SequelizeRoute, {
    foreignKey: "cmp_uuid",
    targetKey: "cmp_uuid"
});
SequelizeCustomerRoute.belongsTo(SequelizeRoute, {
    foreignKey: 'rou_uuid',
    targetKey: "rou_uuid",
    as: 'rou'
});

//Sequelize Address Foreign Key
SequelizeCustomer.hasMany(SequelizeAddress, {
    foreignKey: "cmp_uuid",
    sourceKey: 'cmp_uuid'
});
SequelizeCustomer.hasMany(SequelizeAddress, {
    foreignKey: 'cus_uuid',
    sourceKey: 'cus_uuid',
    as: 'adrs'
});

//----------------------------------------------------------------
// ADDRESS
//----------------------------------------------------------------

//Sequelize Address Foreign Key
SequelizeAddress.belongsTo(SequelizeCustomer, {
    foreignKey: "cmp_uuid",
    targetKey: "cmp_uuid"
});
SequelizeAddress.belongsTo(SequelizeCustomer, {
    foreignKey: 'cus_uuid',
    targetKey: "cus_uuid",
    as: 'cus'
});

import { SequelizeWorkDetail } from './work-detail/work-detail.model';

//----------------------------------------------------------------
// DETAIL MODEL ITEMS & METRIC TYPES
//----------------------------------------------------------------
SequelizeDetailModelItem.belongsTo(SequelizeMetricType, {
    foreignKey: 'mety_uuid',
    as: 'mety'
});

SequelizeWorkDetail.belongsTo(SequelizeMetricType, {
    foreignKey: 'wrkd_metrictype',
    as: 'mety'
});

import { SequelizeBudget } from './budget/budget.model';
import { SequelizeBudgetItem } from './budget-item/budget-item.model';
import { SequelizeWork } from './work/work.model';

//----------------------------------------------------------------
// BUDGETS
//----------------------------------------------------------------
SequelizeBudget.hasMany(SequelizeBudgetItem, {
    foreignKey: 'bud_uuid',
    sourceKey: 'bud_uuid',
    as: 'items',
});

SequelizeBudgetItem.belongsTo(SequelizeBudget, {
    foreignKey: 'bud_uuid',
    targetKey: 'bud_uuid',
    as: 'budget',
});

SequelizeBudget.belongsTo(SequelizeCustomer, {
    foreignKey: 'cus_uuid',
    targetKey: 'cus_uuid',
    as: 'cus',
});

SequelizeBudget.belongsTo(SequelizeAddress, {
    foreignKey: 'adr_uuid',
    targetKey: 'adr_uuid',
    as: 'adr',
});

SequelizeBudget.belongsTo(SequelizeWork, {
    foreignKey: 'wrk_uuid',
    targetKey: 'wrk_uuid',
    as: 'wrk',
});