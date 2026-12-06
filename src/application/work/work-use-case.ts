import { v4 as uuid } from "uuid";
import { WorkRepository } from "../../domain/work/work.repository";
import { WorkEntity } from "../../domain/work/work.entity";
import { WorkValue } from "../../domain/work/work.value";
import { PaginationOptions } from "../../domain/shared/pagination.types";
import { TimezoneConverter } from "../../infrastructure/utils/TimezoneConverter";
import { WorkDetailRepository } from "../../domain/work-detail/work-detail.repository";
import { WorkDetailEntity } from "../../domain/work-detail/work-detail.entity";

export class WorkUseCase {
    constructor(
        private readonly workRepository: WorkRepository,
        private readonly workDetailRepository: WorkDetailRepository
    ) {
        this.getWorks = this.getWorks.bind(this);
        this.getWorksPaginated = this.getWorksPaginated.bind(this);
        this.getDetailWork = this.getDetailWork.bind(this);
        this.createWork = this.createWork.bind(this);
        this.updateWork = this.updateWork.bind(this);
        this.deleteWork = this.deleteWork.bind(this);
        this.existWork = this.existWork.bind(this);
        this.getPendingWorks = this.getPendingWorks.bind(this);
        this.getPendingWorksPaginated = this.getPendingWorksPaginated.bind(this);
        this.getWorksScheduler = this.getWorksScheduler.bind(this);
        this.getWorksSchedulerPaginated = this.getWorksSchedulerPaginated.bind(this);
        this.getWorksByAddress = this.getWorksByAddress.bind(this);
        this.getWorksByAddressPaginated = this.getWorksByAddressPaginated.bind(this);
        this.getPendingWorksByUser = this.getPendingWorksByUser.bind(this);
        this.getPendingWorksByUserPaginated = this.getPendingWorksByUserPaginated.bind(this);
        this.updateWorksOrder = this.updateWorksOrder.bind(this);
    }

    private formatWork(work: WorkEntity) {
        return {
            cmp_uuid: work.cmp_uuid,
            wrk_uuid: work.wrk_uuid,
            adr_uuid: work.adr_uuid,
            adr: this.mapWorkRoutes(work.adr),
            wrk_description: work.wrk_description,
            wrk_workdate: TimezoneConverter.toIsoStringInTimezone(work.wrk_workdate, 'America/Argentina/Buenos_Aires'),
            wrk_workdateinit: TimezoneConverter.toIsoStringInTimezone(work.wrk_workdateinit, 'America/Argentina/Buenos_Aires'),
            wrk_workdatefinish: TimezoneConverter.toIsoStringInTimezone(work.wrk_workdatefinish, 'America/Argentina/Buenos_Aires'),
            wrks_uuid: work.wrks_uuid,
            wrks: work.wrks,
            wrk_user_uuid: work.wrk_user_uuid,
            wrk_user: work.wrk_user,
            wrk_operator_uuid1: work.wrk_operator_uuid1,
            wrk_operator1: work.wrk_operator1,
            wrk_operator_uuid2: work.wrk_operator_uuid2,
            wrk_user2: work.wrk_operator2,
            wrk_operator_uuid3: work.wrk_operator_uuid3,
            wrk_operator3: work.wrk_operator3,
            wrk_operator_uuid4: work.wrk_operator_uuid4,
            wrk_operator4: work.wrk_operator4,
            wrk_customer: work.wrk_customer,
            wrk_address: work.wrk_address,
            wrk_lat: work.wrk_lat,
            wrk_lng: work.wrk_lng,
            wrk_phone: work.wrk_phone,
            twrk_uuid: work.twrk_uuid,
            wrk_route: work.wrk_route,
            itm_uuid: work.itm_uuid,
            cmpitm_uuid: work.cmpitm_uuid,
            mitm_uuid: work.mitm_uuid,
            mitm: work.mitm,
            wrk_order: work.wrk_order,
            wrk_defaultroute: work.wrk_defaultroute,
            wrk_createdat: TimezoneConverter.toIsoStringInTimezone(work.wrk_createdat, 'America/Argentina/Buenos_Aires'),
            wrk_updatedat: TimezoneConverter.toIsoStringInTimezone(work.wrk_updatedat, 'America/Argentina/Buenos_Aires')
        };
    }

    private formatPendingWork(work: WorkEntity) {
        return {
            cmp_uuid: work.cmp_uuid,
            wrk_uuid: work.wrk_uuid,
            adr_uuid: work.adr_uuid,
            adr: this.mapWorkRoutes(work.adr),
            wrk_description: work.wrk_description,
            wrk_workdate: TimezoneConverter.toIsoStringInTimezone(work.wrk_workdate, 'America/Argentina/Buenos_Aires'),
            wrk_workdateinit: TimezoneConverter.toIsoStringInTimezone(work.wrk_workdateinit, 'America/Argentina/Buenos_Aires'),
            wrk_workdatefinish: TimezoneConverter.toIsoStringInTimezone(work.wrk_workdatefinish, 'America/Argentina/Buenos_Aires'),
            wrks_uuid: work.wrks_uuid,
            wrks: work.wrks,
            wrk_user_uuid: work.wrk_user_uuid,
            wrk_user: work.wrk_user,
            wrk_operator_uuid1: work.wrk_operator_uuid1,
            wrk_operator1: work.wrk_operator1,
            wrk_operator_uuid2: work.wrk_operator_uuid2,
            wrk_user2: work.wrk_operator2,
            wrk_operator_uuid3: work.wrk_operator_uuid3,
            wrk_operator3: work.wrk_operator3,
            wrk_operator_uuid4: work.wrk_operator_uuid4,
            wrk_operator4: work.wrk_operator4,
            wrk_customer: work.wrk_customer,
            wrk_address: work.wrk_address,
            wrk_lat: work.wrk_lat,
            wrk_lng: work.wrk_lng,
            wrk_route: work.wrk_route,
            wrk_phone: work.wrk_phone,
            itm_uuid: work.itm_uuid,
            cmpitm_uuid: work.cmpitm_uuid,
            mitm_uuid: work.mitm_uuid,
            mitm: work.mitm,
            wrk_order: work.wrk_order,
            wrk_defaultroute: work.wrk_defaultroute,
            wrk_createdat: TimezoneConverter.toIsoStringInTimezone(work.wrk_createdat, 'America/Argentina/Buenos_Aires'),
            wrk_updatedat: TimezoneConverter.toIsoStringInTimezone(work.wrk_updatedat, 'America/Argentina/Buenos_Aires')
        };
    }

    private formatSchedulerWork(work: WorkEntity) {
        return {
            cmp_uuid: work.cmp_uuid,
            wrk_uuid: work.wrk_uuid,
            adr_uuid: work.adr_uuid,
            wrk_description: work.wrk_description,
            wrk_workdate: TimezoneConverter.toIsoStringInTimezone(work.wrk_workdate, 'America/Argentina/Buenos_Aires'),
            wrks_uuid: work.wrks_uuid,
            wrks: work.wrks,
            wrk_user_uuid: work.wrk_user_uuid,
            wrk_operator_uuid1: work.wrk_operator_uuid1,
            wrk_operator_uuid2: work.wrk_operator_uuid2,
            wrk_operator_uuid3: work.wrk_operator_uuid3,
            wrk_operator_uuid4: work.wrk_operator_uuid4,
            wrk_customer: work.wrk_customer,
            wrk_address: work.wrk_address,
            wrk_lat: work.wrk_lat,
            wrk_lng: work.wrk_lng,
            wrk_route: work.wrk_route,
            wrk_phone: work.wrk_phone,
            wrk_order: work.wrk_order,
            wrk_defaultroute: work.wrk_defaultroute
        };
    }

    private formatAddressWork(work: WorkEntity) {
        return {
            cmp_uuid: work.cmp_uuid,
            wrk_uuid: work.wrk_uuid,
            adr_uuid: work.adr_uuid,
            wrk_description: work.wrk_description,
            wrk_workdate: TimezoneConverter.toIsoStringInTimezone(work.wrk_workdate, 'America/Argentina/Buenos_Aires'),
            wrks_uuid: work.wrks_uuid,
            wrks: work.wrks,
            wrk_user_uuid: work.wrk_user_uuid,
            wrk_operator_uuid1: work.wrk_operator_uuid1,
            wrk_operator_uuid2: work.wrk_operator_uuid2,
            wrk_operator_uuid3: work.wrk_operator_uuid3,
            wrk_operator_uuid4: work.wrk_operator_uuid4,
            wrk_customer: work.wrk_customer,
            wrk_address: work.wrk_address,
            wrk_lat: work.wrk_lat,
            wrk_lng: work.wrk_lng,
            wrk_route: work.wrk_route,
            wrk_phone: work.wrk_phone,
            mitm_uuid: work.mitm_uuid,
            mitm: work.mitm,
            wrk_order: work.wrk_order,
            wrk_defaultroute: work.wrk_defaultroute
        };
    }

    private formatPendingWorkByUser(work: WorkEntity) {
        return {
            cmp_uuid: work.cmp_uuid,
            wrk_uuid: work.wrk_uuid,
            adr_uuid: work.adr_uuid,
            adr: this.mapWorkRoutes(work.adr),
            wrk_description: work.wrk_description,
            wrk_workdate: TimezoneConverter.toIsoStringInTimezone(work.wrk_workdate, 'America/Argentina/Buenos_Aires'),
            wrk_workdateinit: TimezoneConverter.toIsoStringInTimezone(work.wrk_workdateinit, 'America/Argentina/Buenos_Aires'),
            wrk_workdatefinish: TimezoneConverter.toIsoStringInTimezone(work.wrk_workdatefinish, 'America/Argentina/Buenos_Aires'),
            wrks_uuid: work.wrks_uuid,
            wrks: work.wrks,
            wrk_user_uuid: work.wrk_user_uuid,
            wrk_user: work.wrk_user,
            wrk_operator_uuid1: work.wrk_operator_uuid1,
            wrk_operator1: work.wrk_operator1,
            wrk_operator_uuid2: work.wrk_operator_uuid2,
            wrk_user2: work.wrk_operator2,
            wrk_operator_uuid3: work.wrk_operator_uuid3,
            wrk_operator3: work.wrk_operator3,
            wrk_operator_uuid4: work.wrk_operator_uuid4,
            wrk_operator4: work.wrk_operator4,
            wrk_customer: work.wrk_customer,
            wrk_address: work.wrk_address,
            wrk_lat: work.wrk_lat,
            wrk_lng: work.wrk_lng,
            wrk_phone: work.wrk_phone,
            twrk_uuid: work.twrk_uuid,
            wrk_route: work.wrk_route,
            itm_uuid: work.itm_uuid,
            cmpitm_uuid: work.cmpitm_uuid,
            mitm_uuid: work.mitm_uuid,
            mitm: work.mitm,
            workDetails: work.workDetails,
            workAttachments: work.workAttachments,
            wrk_order: work.wrk_order,
            wrk_defaultroute: work.wrk_defaultroute,
            wrk_createdat: TimezoneConverter.toIsoStringInTimezone(work.wrk_createdat, 'America/Argentina/Buenos_Aires'),
            wrk_updatedat: TimezoneConverter.toIsoStringInTimezone(work.wrk_updatedat, 'America/Argentina/Buenos_Aires')
        };
    }

    public async getWorks(cmp_uuid: string, wrk_dateFrom: Date | undefined, wrk_dateTo: Date | undefined, wrk_fullname: string | undefined, wrks_uuid: string | undefined, field_order: string | undefined, wrk_orderby: string | undefined) {
        try {
            const works = await this.workRepository.getWorks(cmp_uuid, wrk_dateFrom, wrk_dateTo, wrk_fullname, wrks_uuid, field_order, wrk_orderby);
            if (!works) {
                throw new Error('No hay works.');
            }
            return works.map((work) => this.formatWork(work));
        } catch (error: any) {
            console.error('Error en getWorks (use case):', error.message);
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async getWorksPaginated(
        cmp_uuid: string,
        wrk_dateFrom: Date | undefined,
        wrk_dateTo: Date | undefined,
        wrk_fullname: string | undefined,
        wrks_uuid: string | undefined,
        field_order: string | undefined,
        wrk_orderby: string | undefined,
        pagination: PaginationOptions
    ) {
        try {
            const { rows, total } = await this.workRepository.getWorksPaginated(
                cmp_uuid,
                wrk_dateFrom,
                wrk_dateTo,
                wrk_fullname,
                wrks_uuid,
                field_order,
                wrk_orderby,
                pagination
            );
            return {
                rows: rows.map((work) => this.formatWork(work)),
                total
            };
        } catch (error: any) {
            console.error('Error en getWorksPaginated (use case):', error.message);
            throw error;
        }
    }

    public async getDetailWork(cmp_uuid: string, wrk_uuid: string) {
        try {
            const works = await this.workRepository.findWorkById(cmp_uuid, wrk_uuid);
            if (!works) {
                throw new Error(`No hay works con el Id: ${cmp_uuid}, ${wrk_uuid}`);
            }
            return {
                cmp_uuid: works.cmp_uuid,
                wrk_uuid: works.wrk_uuid,
                adr_uuid: works.adr_uuid,
                adr: this.mapWorkRoutes(works.adr),
                wrk_description: works.wrk_description,
                wrk_workdate: TimezoneConverter.toIsoStringInTimezone(works.wrk_workdate, 'America/Argentina/Buenos_Aires'),
                wrk_workdateinit: TimezoneConverter.toIsoStringInTimezone(works.wrk_workdateinit, 'America/Argentina/Buenos_Aires'),
                wrk_workdatefinish: TimezoneConverter.toIsoStringInTimezone(works.wrk_workdatefinish, 'America/Argentina/Buenos_Aires'),
                wrks_uuid: works.wrks_uuid,
                wrks: works.wrks,
                wrk_user_uuid: works.wrk_user_uuid,
                wrk_user: works.wrk_user,
                wrk_operator_uuid1: works.wrk_operator_uuid1,
                wrk_operator1: works.wrk_operator1,
                wrk_operator_uuid2: works.wrk_operator_uuid2,
                wrk_user2: works.wrk_operator2,
                wrk_operator_uuid3: works.wrk_operator_uuid3,
                wrk_operator3: works.wrk_operator3,
                wrk_operator_uuid4: works.wrk_operator_uuid4,
                wrk_operator4: works.wrk_operator4,
                wrk_customer: works.wrk_customer,
                wrk_address: works.wrk_address,
                wrk_lat: works.wrk_lat,
                wrk_lng: works.wrk_lng,
                wrk_phone: works.wrk_phone,
                twrk_uuid: works.twrk_uuid,
                wrk_route: works.wrk_route,
                itm_uuid: works.itm_uuid,
                cmpitm_uuid: works.cmpitm_uuid,
                mitm_uuid: works.mitm_uuid,
                mitm: works.mitm,
                workDetails: works.workDetails,
                workAttachments: works.workAttachments,
                wrk_order: works.wrk_order,
                wrk_defaultroute: works.wrk_defaultroute,
                wrk_createdat: TimezoneConverter.toIsoStringInTimezone(works.wrk_createdat, 'America/Argentina/Buenos_Aires'),
                wrk_updatedat: TimezoneConverter.toIsoStringInTimezone(works.wrk_updatedat, 'America/Argentina/Buenos_Aires')
            };
        } catch (error: any) {
            console.error('Error en getDetailWorks (use case):', error.message);
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async createWork({ cmp_uuid, wrk_uuid, adr_uuid, wrk_description, wrk_workdate, wrk_workdateinit, wrk_workdatefinish, wrks_uuid, wrk_user_uuid, wrk_operator_uuid1, wrk_operator_uuid2, wrk_operator_uuid3, wrk_operator_uuid4, wrk_customer, wrk_address, wrk_phone, wrk_lat, wrk_lng, twrk_uuid, wrk_route, itm_uuid, cmpitm_uuid, mitm_uuid, workDetails, wrk_order, wrk_defaultroute }: { cmp_uuid: string, wrk_uuid: string, adr_uuid: string, wrk_description: string, wrk_workdate: Date, wrk_workdateinit: Date, wrk_workdatefinish: Date, wrks_uuid: string, wrk_user_uuid: string, wrk_operator_uuid1: string, wrk_operator_uuid2: string, wrk_operator_uuid3: string, wrk_operator_uuid4: string, wrk_customer: string, wrk_address: string, wrk_phone: string, wrk_lat: number, wrk_lng: number, twrk_uuid: string, wrk_route: string, itm_uuid: string, cmpitm_uuid: string, mitm_uuid: string, workDetails: WorkDetailEntity[], wrk_order: number, wrk_defaultroute?: string }) {
        const transaction = await this.workRepository.startTransaction();
        try {
            const worksValue = new WorkValue({ cmp_uuid, wrk_uuid, adr_uuid, wrk_description, wrk_workdate, wrk_workdateinit, wrk_workdatefinish, wrks_uuid, wrk_user_uuid, wrk_operator_uuid1, wrk_operator_uuid2, wrk_operator_uuid3, wrk_operator_uuid4, wrk_customer, wrk_address, wrk_phone, wrk_lat, wrk_lng, twrk_uuid, wrk_route, itm_uuid, cmpitm_uuid, mitm_uuid, workDetails, wrk_order, wrk_defaultroute });
            const worksCreated = await this.workRepository.createWork(worksValue, { transaction });
            if (!worksCreated) {
                throw new Error(`No se pudo insertar el work.`);
            }
            if (worksValue.workDetails && worksValue.workDetails.length) {
                const workDetailsCreated = [];
                for (const workDetail of worksValue.workDetails) {
                    workDetail.wrk_uuid = worksCreated.wrk_uuid;
                    workDetail.wrkd_uuid = uuid();
                    if (!workDetail.wrkd_createdat) {
                        workDetail.wrkd_createdat = new Date();
                    }
                    const workDetailCreated = await this.workDetailRepository.createWorkDetail(workDetail, { transaction });
                    if (!workDetailCreated) {
                        throw new Error(`No se pudo insertar el work detail.`);
                    }
                    workDetailsCreated.push(workDetailCreated);
                }
            }
            await transaction.commit();
            return {
                cmp_uuid: worksCreated.cmp_uuid,
                wrk_uuid: worksCreated.wrk_uuid,
                adr_uuid: worksCreated.adr_uuid,
                wrk_description: worksCreated.wrk_description,
                wrk_workdate: TimezoneConverter.toIsoStringInTimezone(worksCreated.wrk_workdate, 'America/Argentina/Buenos_Aires'),
                wrk_workdateinit: TimezoneConverter.toIsoStringInTimezone(worksCreated.wrk_workdateinit, 'America/Argentina/Buenos_Aires'),
                wrk_workdatefinish: TimezoneConverter.toIsoStringInTimezone(worksCreated.wrk_workdatefinish, 'America/Argentina/Buenos_Aires'),
                wrks_uuid: worksCreated.wrks_uuid,
                wrk_user_uuid: worksCreated.wrk_user_uuid,
                wrk_operator_uuid1: worksCreated.wrk_operator_uuid1,
                wrk_operator_uuid2: worksCreated.wrk_operator_uuid2,
                wrk_operator_uuid3: worksCreated.wrk_operator_uuid3,
                wrk_operator_uuid4: worksCreated.wrk_operator_uuid4,
                wrk_customer: worksCreated.wrk_customer,
                wrk_address: worksCreated.wrk_address,
                wrk_phone: worksCreated.wrk_phone,
                itm_uuid: worksCreated.itm_uuid,
                cmpitm_uuid: worksCreated.cmpitm_uuid,
                mitm_uuid: worksCreated.mitm_uuid,
                wrk_order: worksCreated.wrk_order,
                wrk_defaultroute: worksCreated.wrk_defaultroute,
                wrk_createdat: TimezoneConverter.toIsoStringInTimezone(worksCreated.wrk_createdat, 'America/Argentina/Buenos_Aires'),
                wrk_updatedat: TimezoneConverter.toIsoStringInTimezone(worksCreated.wrk_updatedat, 'America/Argentina/Buenos_Aires')
            };
        } catch (error: any) {
            await transaction.rollback();
            console.error('Error en createWorks (use case):', error.message);
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async updateWork(cmp_uuid: string, wrk_uuid: string, data: { adr_uuid: string, wrk_description: string, wrk_workdate: Date, wrk_workdateinit: Date, wrk_workdatefinish: Date, wrks_uuid: string, wrk_user_uuid: string, wrk_operator_uuid1: string, wrk_operator_uuid2: string, wrk_operator_uuid3: string, wrk_operator_uuid4: string, wrk_customer: string, wrk_address: string, wrk_phone: string, wrk_lat: number, wrk_lng: number, twrk_uuid: string, wrk_route: string, itm_uuid: string, cmpitm_uuid: string, mitm_uuid: string, wrk_order: number, wrk_defaultroute?: string, wrkh_comment?: string, workDetails?: WorkDetailEntity[] }) {
        const transaction = await this.workRepository.startTransaction();
        try {
            const worksUpdated = await this.workRepository.updateWork(cmp_uuid, wrk_uuid, data, { transaction });
            if (!worksUpdated) {
                throw new Error(`No se pudo actualizar el work.`);
            }

            // Sync/Orphan Cleanup on workDetails
            if (data.workDetails) {
                const existingDetails = await this.workDetailRepository.getWorkDetailsByWorkId(cmp_uuid, wrk_uuid, { transaction }) || [];
                const payloadDetailIds = data.workDetails
                    .map(d => d.wrkd_uuid)
                    .filter((id): id is string => !!id);

                // Delete orphans (física/hard delete)
                const detailsToDelete = existingDetails.filter(
                    ext => !payloadDetailIds.includes(ext.wrkd_uuid!)
                );
                for (const detailToDelete of detailsToDelete) {
                    await this.workDetailRepository.deleteWorkDetail(cmp_uuid, wrk_uuid, detailToDelete.wrkd_uuid!, { transaction });
                }

                // Create or update remaining details
                for (const workDetail of data.workDetails) {
                    workDetail.cmp_uuid = cmp_uuid;
                    workDetail.wrk_uuid = wrk_uuid;

                    if (!workDetail.wrkd_uuid) {
                        workDetail.wrkd_uuid = uuid();
                        if (!workDetail.wrkd_createdat) {
                            workDetail.wrkd_createdat = new Date();
                        }
                        await this.workDetailRepository.createWorkDetail(workDetail, { transaction });
                    } else {
                        if (!workDetail.wrkd_updatedat) {
                            workDetail.wrkd_updatedat = new Date();
                        }
                        await this.workDetailRepository.updateWorkDetail(cmp_uuid, wrk_uuid, workDetail.wrkd_uuid, workDetail, { transaction });
                    }
                }
            }

            await transaction.commit();
            return {
                cmp_uuid: worksUpdated.cmp_uuid,
                wrk_uuid: worksUpdated.wrk_uuid,
                adr_uuid: worksUpdated.adr_uuid,
                wrk_description: worksUpdated.wrk_description,
                wrk_workdate: TimezoneConverter.toIsoStringInTimezone(worksUpdated.wrk_workdate, 'America/Argentina/Buenos_Aires'),
                wrk_workdateinit: TimezoneConverter.toIsoStringInTimezone(worksUpdated.wrk_workdateinit, 'America/Argentina/Buenos_Aires'),
                wrk_workdatefinish: TimezoneConverter.toIsoStringInTimezone(worksUpdated.wrk_workdatefinish, 'America/Argentina/Buenos_Aires'),
                wrks_uuid: worksUpdated.wrks_uuid,
                wrk_user_uuid: worksUpdated.wrk_user_uuid,
                wrk_operator_uuid1: worksUpdated.wrk_operator_uuid1,
                wrk_operator_uuid2: worksUpdated.wrk_operator_uuid2,
                wrk_operator_uuid3: worksUpdated.wrk_operator_uuid3,
                wrk_operator_uuid4: worksUpdated.wrk_operator_uuid4,
                wrk_customer: worksUpdated.wrk_customer,
                wrk_address: worksUpdated.wrk_address,
                wrk_phone: worksUpdated.wrk_phone,
                itm_uuid: worksUpdated.itm_uuid,
                cmpitm_uuid: worksUpdated.cmpitm_uuid,
                mitm_uuid: worksUpdated.mitm_uuid,
                wrk_order: worksUpdated.wrk_order,
                wrk_defaultroute: worksUpdated.wrk_defaultroute,
                wrk_createdat: TimezoneConverter.toIsoStringInTimezone(worksUpdated.wrk_createdat, 'America/Argentina/Buenos_Aires'),
                wrk_updatedat: TimezoneConverter.toIsoStringInTimezone(worksUpdated.wrk_updatedat, 'America/Argentina/Buenos_Aires')
            };
        } catch (error: any) {
            await transaction.rollback();
            console.error('Error en updateWorks (use case):', error.message);
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async deleteWork(cmp_uuid: string, wrk_uuid: string) {
        try {
            const worksDeleted = await this.workRepository.deleteWork(cmp_uuid, wrk_uuid);
            if (!worksDeleted) {
                throw new Error(`No se pudo eliminar el work.`);
            }
            return {
                cmp_uuid: worksDeleted.cmp_uuid,
                wrk_uuid: worksDeleted.wrk_uuid,
                adr_uuid: worksDeleted.adr_uuid,
                wrk_description: worksDeleted.wrk_description,
                wrk_workdate: TimezoneConverter.toIsoStringInTimezone(worksDeleted.wrk_workdate, 'America/Argentina/Buenos_Aires'),
                wrk_workdateinit: TimezoneConverter.toIsoStringInTimezone(worksDeleted.wrk_workdateinit, 'America/Argentina/Buenos_Aires'),
                wrk_workdatefinish: TimezoneConverter.toIsoStringInTimezone(worksDeleted.wrk_workdatefinish, 'America/Argentina/Buenos_Aires'),
                wrks_uuid: worksDeleted.wrks_uuid,
                wrk_user_uuid: worksDeleted.wrk_user_uuid,
                wrk_operator_uuid1: worksDeleted.wrk_operator_uuid1,
                wrk_operator_uuid2: worksDeleted.wrk_operator_uuid2,
                wrk_operator_uuid3: worksDeleted.wrk_operator_uuid3,
                wrk_operator_uuid4: worksDeleted.wrk_operator_uuid4,
                wrk_customer: worksDeleted.wrk_customer,
                wrk_address: worksDeleted.wrk_address,
                wrk_phone: worksDeleted.wrk_phone,
                itm_uuid: worksDeleted.itm_uuid,
                cmpitm_uuid: worksDeleted.cmpitm_uuid,
                mitm_uuid: worksDeleted.mitm_uuid,
                wrk_order: worksDeleted.wrk_order,
                wrk_defaultroute: worksDeleted.wrk_defaultroute,
                wrk_createdat: TimezoneConverter.toIsoStringInTimezone(worksDeleted.wrk_createdat, 'America/Argentina/Buenos_Aires'),
                wrk_updatedat: TimezoneConverter.toIsoStringInTimezone(worksDeleted.wrk_updatedat, 'America/Argentina/Buenos_Aires')
            };
        } catch (error: any) {
            console.error('Error en deleteWorks (use case):', error.message);
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async existWork(cmp_uuid: string, wrk_uuid: string) {
        try {
            const work = this.workRepository.existWork(cmp_uuid, wrk_uuid);
            return work;
        } catch (error: any) {
            console.error('Error en existWork (use case):', error.message);
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async getPendingWorks(cmp_uuid: string, wrks_uuid: string | undefined, wrk_route: string | undefined, field_order: string | undefined, wrk_orderby: string | undefined) {
        try {
            const works = await this.workRepository.getPendingWorks(cmp_uuid, wrks_uuid, wrk_route, field_order, wrk_orderby);
            if (!works) {
                throw new Error('No hay works.');
            }
            return works.map((work) => this.formatPendingWork(work));
        } catch (error: any) {
            console.error('Error en getPendingWorks (use case):', error.message);
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async getPendingWorksPaginated(
        cmp_uuid: string,
        wrks_uuid: string | undefined,
        wrk_route: string | undefined,
        field_order: string | undefined,
        wrk_orderby: string | undefined,
        pagination: PaginationOptions
    ) {
        try {
            const { rows, total } = await this.workRepository.getPendingWorksPaginated(
                cmp_uuid,
                wrks_uuid,
                wrk_route,
                field_order,
                wrk_orderby,
                pagination
            );
            return {
                rows: rows.map((work) => this.formatPendingWork(work)),
                total
            };
        } catch (error: any) {
            console.error('Error en getPendingWorksPaginated (use case):', error.message);
            throw error;
        }
    }

    public async getWorksScheduler(cmp_uuid: string, wrk_dateFrom: Date | undefined, wrk_dateTo: Date | undefined, wrks_uuid: string | undefined, wrk_route: string | undefined, field_order: string | undefined, wrk_orderby: string | undefined) {
        try {
            const works = await this.workRepository.getWorksScheduler(cmp_uuid, wrk_dateFrom, wrk_dateTo, wrks_uuid, wrk_route, field_order, wrk_orderby);
            if (!works) {
                throw new Error('No hay works.');
            }
            return works.map((work) => this.formatSchedulerWork(work));
        } catch (error: any) {
            console.error('Error en getWorkScheduler (use case):', error.message);
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async getWorksSchedulerPaginated(
        cmp_uuid: string,
        wrk_dateFrom: Date | undefined,
        wrk_dateTo: Date | undefined,
        wrks_uuid: string | undefined,
        wrk_route: string | undefined,
        field_order: string | undefined,
        wrk_orderby: string | undefined,
        pagination: PaginationOptions
    ) {
        try {
            const { rows, total } = await this.workRepository.getWorksSchedulerPaginated(
                cmp_uuid,
                wrk_dateFrom,
                wrk_dateTo,
                wrks_uuid,
                wrk_route,
                field_order,
                wrk_orderby,
                pagination
            );
            return {
                rows: rows.map((work) => this.formatSchedulerWork(work)),
                total
            };
        } catch (error: any) {
            console.error('Error en getWorksSchedulerPaginated (use case):', error.message);
            throw error;
        }
    }

    public async getWorksByAddress(cmp_uuid: string, cus_uuid: string | undefined, adr_uuid: string | undefined, field_order: string | undefined, wrk_orderby: string | undefined) {
        try {
            const works = await this.workRepository.getWorksByAddress(cmp_uuid, cus_uuid, adr_uuid, field_order, wrk_orderby);
            if (!works) {
                throw new Error('No hay works.');
            }
            return works.map((work) => this.formatAddressWork(work));
        } catch (error: any) {
            console.error('Error en getWorksByAddress (use case):', error.message);
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async getWorksByAddressPaginated(
        cmp_uuid: string,
        cus_uuid: string | undefined,
        adr_uuid: string | undefined,
        field_order: string | undefined,
        wrk_orderby: string | undefined,
        pagination: PaginationOptions
    ) {
        try {
            const { rows, total } = await this.workRepository.getWorksByAddressPaginated(
                cmp_uuid,
                cus_uuid,
                adr_uuid,
                field_order,
                wrk_orderby,
                pagination
            );
            return {
                rows: rows.map((work) => this.formatAddressWork(work)),
                total
            };
        } catch (error: any) {
            console.error('Error en getWorksByAddressPaginated (use case):', error.message);
            throw error;
        }
    }

    public async getPendingWorksByUser(
        cmp_uuid: string,
        usr_uuid: string,
        wrks_uuid: string | undefined,
        wrk_route: string | undefined,
        field_order: string | undefined,
        wrk_orderby: string | undefined
    ) {
        try {
            const works = await this.workRepository.getPendingWorksByUser(
                cmp_uuid,
                usr_uuid,
                wrks_uuid,
                wrk_route,
                field_order,
                wrk_orderby
            );
            if (!works) {
                throw new Error('No hay works.');
            }
            return works.map((work) => this.formatPendingWorkByUser(work));
        } catch (error: any) {
            console.error('Error en getPendingWorksByUser (use case):', error.message);
            throw error;
        }
    }

    public async getPendingWorksByUserPaginated(
        cmp_uuid: string,
        usr_uuid: string,
        wrks_uuid: string | undefined,
        wrk_route: string | undefined,
        field_order: string | undefined,
        wrk_orderby: string | undefined,
        pagination: PaginationOptions
    ) {
        try {
            const { rows, total } = await this.workRepository.getPendingWorksByUserPaginated(
                cmp_uuid,
                usr_uuid,
                wrks_uuid,
                wrk_route,
                field_order,
                wrk_orderby,
                pagination
            );
            return {
                rows: rows.map((work) => this.formatPendingWorkByUser(work)),
                total
            };
        } catch (error: any) {
            console.error('Error en getPendingWorksByUserPaginated (use case):', error.message);
            throw error;
        }
    }

    private mapWorkRoutes(adr: any): any {
        if (adr) {
            const adrPlain = typeof adr.get === 'function' ? adr.get({ plain: true }) : adr;
            if (adrPlain.cus) {
                const customerRoutes = adrPlain.cus.customerRoutes;
                const activeRoute = customerRoutes?.find((cr: any) => cr.cusrou_active);
                adrPlain.cus.rou = activeRoute?.rou || null;
            }
            return adrPlain;
        }
        return adr;
    }

    public async updateWorksOrder(cmp_uuid: string, orders: { wrk_uuid: string, wrk_order: number }[]) {
        try {
            return await this.workRepository.updateWorksOrder(cmp_uuid, orders);
        } catch (error: any) {
            console.error('Error en updateWorksOrder (usecase):', error.message);
            throw error;
        }
    }
}