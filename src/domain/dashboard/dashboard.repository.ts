import { DashboardEntity } from "./dashboard.entity";

export interface DashboardAnalyticsWindow {
    startDate?: Date | string;
    endDate?: Date | string;
}

export interface DashboardRepository {
    getDashboards(cmp_uuid: string): Promise<DashboardEntity | null>;
    getDashboardAnalytics(cmp_uuid: string, window?: DashboardAnalyticsWindow): Promise<any>;
}