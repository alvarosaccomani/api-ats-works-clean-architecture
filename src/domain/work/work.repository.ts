import { WorkEntity, WorkUpdateData } from "./work.entity";
import { PaginatedResult, PaginationOptions } from "../shared/pagination.types";

export interface WorkRepository {
    startTransaction(): Promise<any>;
    getWorks(cmp_uuid: string, wrk_dateFrom: Date | undefined, wrk_dateTo: Date | undefined, wrk_fullname: string | undefined, wrks_uuid: string | undefined, field_order: string | undefined, wrk_orderby: string | undefined): Promise<WorkEntity[] | null>;
    getWorksPaginated(cmp_uuid: string, wrk_dateFrom: Date | undefined, wrk_dateTo: Date | undefined, wrk_fullname: string | undefined, wrks_uuid: string | undefined, field_order: string | undefined, wrk_orderby: string | undefined, pagination: PaginationOptions): Promise<PaginatedResult<WorkEntity>>;
    findWorkById(cmp_uuid: string, wrk_uuid: string): Promise<WorkEntity | null>;
    createWork(work: WorkEntity, options?: { transaction?: any }): Promise<WorkEntity | null>;
    updateWork(cmp_uuid: string, wrk_uuid: string, work: WorkUpdateData, options?: { transaction?: any }): Promise<WorkEntity | null>;
    deleteWork(cmp_uuid: string, wrk_uuid: string, options?: { transaction?: any }): Promise<WorkEntity | null>;
    existWork(cmp_uuid: string, wrk_uuid: string): Promise<WorkEntity | null>;
    getPendingWorks(cmp_uuid: string, wrks_uuid: string | undefined, wrk_route: string | undefined, field_order: string | undefined, wrk_orderby: string | undefined): Promise<WorkEntity[] | null>;
    getPendingWorksPaginated(cmp_uuid: string, wrks_uuid: string | undefined, wrk_route: string | undefined, field_order: string | undefined, wrk_orderby: string | undefined, pagination: PaginationOptions): Promise<PaginatedResult<WorkEntity>>;
    getWorksScheduler(cmp_uuid: string, wrk_dateFrom: Date | undefined, wrk_dateTo: Date | undefined, wrks_uuid: string | undefined, wrk_route: string | undefined, field_order: string | undefined, wrk_orderby: string | undefined): Promise<WorkEntity[] | null>;
    getWorksSchedulerPaginated(cmp_uuid: string, wrk_dateFrom: Date | undefined, wrk_dateTo: Date | undefined, wrks_uuid: string | undefined, wrk_route: string | undefined, field_order: string | undefined, wrk_orderby: string | undefined, pagination: PaginationOptions): Promise<PaginatedResult<WorkEntity>>;
    getWorksByAddress(cmp_uuid: string, cus_uuid: string | undefined, adr_uuid: string | undefined, field_order: string | undefined, wrk_orderby: string | undefined): Promise<WorkEntity[] | null>;
    getWorksByAddressPaginated(cmp_uuid: string, cus_uuid: string | undefined, adr_uuid: string | undefined, field_order: string | undefined, wrk_orderby: string | undefined, pagination: PaginationOptions): Promise<PaginatedResult<WorkEntity>>;
    getPendingWorksByUser(cmp_uuid: string, usr_uuid: string, wrks_uuid: string | undefined, wrk_route: string | undefined, field_order: string | undefined, wrk_orderby: string | undefined): Promise<WorkEntity[] | null>;
    getPendingWorksByUserPaginated(cmp_uuid: string, usr_uuid: string, wrks_uuid: string | undefined, wrk_route: string | undefined, field_order: string | undefined, wrk_orderby: string | undefined, pagination: PaginationOptions): Promise<PaginatedResult<WorkEntity>>;
    updateWorksOrder(cmp_uuid: string, orders: { wrk_uuid: string, wrk_order: number }[]): Promise<boolean>;
}