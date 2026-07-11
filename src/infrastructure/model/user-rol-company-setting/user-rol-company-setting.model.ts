import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../db/sequelize';
import { UserRolCompanySettingEntity } from "../../../domain/user-rol-company-setting/user-rol-company-setting.entity";
import { SequelizeUserRolCompany } from '../user-rol-company/user-rol-company.model';

export class SequelizeUserRolCompanySetting extends Model<UserRolCompanySettingEntity, Omit<UserRolCompanySettingEntity, 'id'>> {
  declare cmp_uuid: string;
  declare usr_uuid: string;
  declare rol_uuid: string;
  declare usrrolcmpset_uuid: string;
  declare usrrolcmpset_key: string;
  declare usrrolcmpset_parameter: string;
  declare usrrolcmpset_description: string;
  declare usrrolcmpset_value: string;
  declare dtp_uuid: string;
  declare usrrolcmpset_options: string;
  declare usrrolcmpset_group: string;
  declare usrrolcmpset_createdat: Date;
  declare usrrolcmpset_updatedat: Date;
}

SequelizeUserRolCompanySetting.init({
  cmp_uuid: {
    type: DataTypes.STRING, 
    primaryKey: true
  },
  usr_uuid: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  rol_uuid: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  usrrolcmpset_uuid: {
    type: DataTypes.STRING, 
    primaryKey: true
  },
  usrrolcmpset_key: {
    type: DataTypes.STRING,
    allowNull: true
  },
  usrrolcmpset_parameter: {
    type: DataTypes.STRING,
    allowNull: true
  },
  usrrolcmpset_description: {
    type: DataTypes.STRING,
    allowNull: true
  },
  usrrolcmpset_value: {
    type: DataTypes.STRING,
    allowNull: true
  },
  dtp_uuid: {
    type: DataTypes.STRING,
    allowNull: true
  },
  usrrolcmpset_options: {
    type: DataTypes.STRING,
    allowNull: true
  },
  usrrolcmpset_group: {
    type: DataTypes.STRING,
    allowNull: true
  },
  usrrolcmpset_createdat: {
    type: DataTypes.DATE,
    allowNull: true
  },
  usrrolcmpset_updatedat: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  sequelize,
  timestamps: true,
  createdAt: 'usrrolcmpset_createdat', 
  updatedAt: 'usrrolcmpset_updatedat',
  tableName: 'usrrolcmpset_usersrolescompaniessettings'
});

// Relationships
SequelizeUserRolCompanySetting.belongsTo(SequelizeUserRolCompany, {
  foreignKey: 'cmp_uuid',
  targetKey: 'cmp_uuid',
  as: 'userRolCompanyCmp'
});
SequelizeUserRolCompanySetting.belongsTo(SequelizeUserRolCompany, {
  foreignKey: 'usr_uuid',
  targetKey: 'usr_uuid',
  as: 'userRolCompanyUsr'
});
SequelizeUserRolCompanySetting.belongsTo(SequelizeUserRolCompany, {
  foreignKey: 'rol_uuid',
  targetKey: 'rol_uuid',
  as: 'userRolCompanyRol'
});

// Sincronizar (solo en desarrollo)
if (process.env.NODE_ENV !== "production") {
    SequelizeUserRolCompanySetting.sync();
}
