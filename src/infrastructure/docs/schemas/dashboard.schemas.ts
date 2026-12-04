export const dashboardSchemas = {
  DashboardEntity: {
    type: 'object',
    properties: {
      cmp_uuid: { type: 'string' },
      companiesCount: { type: 'string', example: '1' },
      usersCount: { type: 'string', example: '10' },
      itemsCount: { type: 'string', example: '50' },
      modelsItemsCount: { type: 'string', example: '15' },
      worksCount: { type: 'string', example: '120' },
      customersCount: { type: 'string', example: '35' },
    },
  },
  DashboardAnalytics: {
    type: 'object',
    properties: {
      workStates: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'En Progreso' },
            value: { type: 'number', example: 5 },
          },
        },
      },
      workTrends: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            date: { type: 'string', example: '2026-10-13' },
            count: { type: 'number', example: 3 },
          },
        },
      },
      recentActivity: {
        type: 'array',
        items: {
          type: 'object',
        },
      },
      dynamicMetrics: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            key: { type: 'string', example: 'metric_1' },
            name: { type: 'string', example: 'Horas Trabajadas' },
            metricCode: { type: 'string', example: 'SUM' },
            value: { type: 'number', example: 45.5 },
          },
        },
      },
    },
  },
};
