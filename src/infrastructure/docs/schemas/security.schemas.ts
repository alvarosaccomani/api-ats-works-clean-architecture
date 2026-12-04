export const securitySchemas = {
  RolEntity: {
    type: 'object',
    properties: {
      rol_uuid: { type: 'string' },
      rol_name: { type: 'string', example: 'Administrador' },
      rol_description: { type: 'string', example: 'Acceso total a la plataforma' },
      rol_active: { type: 'boolean', example: true },
    },
  },
  PermissionEntity: {
    type: 'object',
    properties: {
      per_uuid: { type: 'string' },
      per_name: { type: 'string', example: 'USUARIOS_CREAR' },
      per_description: { type: 'string', example: 'Permite crear nuevos usuarios' },
      per_active: { type: 'boolean', example: true },
    },
  },
  RolPermissionEntity: {
    type: 'object',
    properties: {
      rol_uuid: { type: 'string' },
      per_uuid: { type: 'string' },
      rop_active: { type: 'boolean', example: true },
    },
  },
  UserRolCompanyEntity: {
    type: 'object',
    properties: {
      cmp_uuid: { type: 'string' },
      usr_uuid: { type: 'string' },
      rol_uuid: { type: 'string' },
      urc_active: { type: 'boolean', example: true },
    },
  },
  UserRolCompanySettingEntity: {
    type: 'object',
    properties: {
      cmp_uuid: { type: 'string' },
      usr_uuid: { type: 'string' },
      rol_uuid: { type: 'string' },
      usrrolcmpset_uuid: { type: 'string' },
      usrrolcmpset_key: { type: 'string', example: 'notificaciones_email' },
      usrrolcmpset_value: { type: 'string', example: 'true' },
    },
  },
  ResourceModuleEntity: {
    type: 'object',
    properties: {
      remo_uuid: { type: 'string' },
      remo_name: { type: 'string', example: 'Módulo Trabajos' },
      remo_description: { type: 'string', example: 'Gestión operativa de órdenes de trabajo' },
    },
  },
  ResourceTypeEntity: {
    type: 'object',
    properties: {
      rety_uuid: { type: 'string' },
      rety_name: { type: 'string', example: 'API_ENDPOINT' },
      rety_description: { type: 'string', example: 'Recurso tipo endpoint' },
    },
  },
  RouteEntity: {
    type: 'object',
    properties: {
      cmp_uuid: { type: 'string' },
      rou_uuid: { type: 'string' },
      rou_name: { type: 'string', example: 'Zona Norte' },
      rou_description: { type: 'string', example: 'Recorrido para clientes de zona norte' },
      rou_active: { type: 'boolean', example: true },
    },
  },
  MenuEntity: {
    type: 'object',
    properties: {
      mnu_uuid: { type: 'string' },
      mnu_name: { type: 'string', example: 'Órdenes de Trabajo' },
      mnu_icon: { type: 'string', example: 'work' },
      mnu_route: { type: 'string', example: '/works' },
      mnu_order: { type: 'integer', example: 1 },
      mnu_parent_uuid: { type: 'string' },
    },
  },
  SubscriptionPlanEntity: {
    type: 'object',
    properties: {
      cmp_uuid: { type: 'string' },
      subp_uuid: { type: 'string' },
      subp_name: { type: 'string', example: 'Plan Premium' },
      subp_description: { type: 'string', example: 'Mantenimiento mensual preventivo' },
      subp_price: { type: 'number', example: 12000 },
      subp_active: { type: 'boolean', example: true },
    },
  },
  PaymentMethodEntity: {
    type: 'object',
    properties: {
      cmp_uuid: { type: 'string' },
      pmt_uuid: { type: 'string' },
      pmt_name: { type: 'string', example: 'Transferencia Bancaria' },
      pmt_description: { type: 'string', example: 'Pago por CBU/CVU' },
      pmt_active: { type: 'boolean', example: true },
    },
  },
  CompanySettingEntity: {
    type: 'object',
    properties: {
      cmp_uuid: { type: 'string' },
      cmps_uuid: { type: 'string' },
      cmps_key: { type: 'string', example: 'hora_inicio_jornada' },
      cmps_value: { type: 'string', example: '08:00' },
    },
  },
};
