import { logger } from "../../utils/logger";
import { Request, Response } from "express";
import { WorkDetailUseCase } from "../../../application/work-detail/work-detail-use-case";
import SocketAdapter from "../../services/socketAdapter";
import { paginator } from "../../services/paginator.service";

export class WorkDetailController {
    constructor(private workDetailUseCase: WorkDetailUseCase, private socketAdapter: SocketAdapter) {
        this.getAllCtrl = this.getAllCtrl.bind(this);
        this.getCtrl = this.getCtrl.bind(this);
        this.insertCtrl = this.insertCtrl.bind(this);
        this.updateCtrl = this.updateCtrl.bind(this);
        this.deleteCtrl = this.deleteCtrl.bind(this);
    }

    public async getAllCtrl(req: Request, res: Response) {
        try {
            const cmp_uuid = req.params.cmp_uuid;
            const page = (req.params.page ? parseInt(req.params.page) : null);
            const perPage = (req.params.perPage ? parseInt(req.params.perPage) : null);
            if(!cmp_uuid || cmp_uuid.toLowerCase() === 'null' || cmp_uuid.toLowerCase() === 'undefined') {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo recuperar los work details.',
                    error: 'Debe proporcionar un Id de company.'
                });
            }
            if (page && perPage) {
                const workDetails = await this.workDetailUseCase.getWorkDetails(cmp_uuid)
                return res.status(200).send({
                    success: true,
                    message: 'Work details retornados.',
                    ...paginator(workDetails, page.toString(), perPage.toString())
                });
            } else {
                const workDetails = await this.workDetailUseCase.getWorkDetails(cmp_uuid)
                return res.status(200).send({
                    success: true,
                    message: 'Work details retornados.',
                    data: workDetails
                });
            }
        } catch (error: any) {
            logger.error('Error en getAllCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo recuperar los work details.',
                error: error.message, // Mensaje claro del error
            });
        }
    }

    public async getCtrl(req: Request, res: Response) {
        try {
            const cmp_uuid = req.params.cmp_uuid;
            const wrk_uuid = req.params.wrk_uuid;
            const wrkd_uuid = req.params.wrkd_uuid;
            if(!cmp_uuid || cmp_uuid.toLowerCase() === 'null' || cmp_uuid.toLowerCase() === 'undefined') {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo recuperar el work detail.',
                    error: 'Debe proporcionar un Id de work detail.'
                });
            }
            const workdetail = await this.workDetailUseCase.getDetailWorkDetail(`${cmp_uuid}`, `${wrk_uuid}`, `${wrkd_uuid}`)
            return res.status(200).send({
                success: true,
                message: 'Work detail retornado.',
                data: workdetail
            });
        } catch (error: any) {
            logger.error('Error en getCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo recuperar el work detail.',
                error: error.message, // Mensaje claro del error
            });
        }
    }

    public async insertCtrl({ body }: Request, res: Response) {
        try {
            const workdetail = await this.workDetailUseCase.createWorkDetail(body)
            return res.status(200).json({
                success: true,
                message: 'WorkDetail insertado.',
                data: workdetail
            });
        } catch (error: any) {
            logger.error('Error en insertCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo insertar el work detail.',
                error: error.message, // Mensaje claro del error
            });
        }
    }

    public async updateCtrl(req: Request, res: Response) {
        try {
            const cmp_uuid = req.params.cmp_uuid;
            const wrk_uuid = req.params.wrk_uuid || req.body.wrk_uuid;
            const wrkd_uuid = req.params.wrkd_uuid || req.body.wrkd_uuid;
            const update = req.body;
            const workdetail = await this.workDetailUseCase.updateWorkDetail(cmp_uuid, wrk_uuid, wrkd_uuid, update)
            return res.status(200).json({
                success: true,
                message: 'WorkDetail actualizado.',
                data: workdetail
            });
        } catch (error: any) {
            logger.error('Error en updateCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo actualizar el workdetail.',
                error: error.message, // Mensaje claro del error
            });
        }
    }

    public async deleteCtrl(req: Request, res: Response) {
        try {
            const cmp_uuid = req.params.cmp_uuid;
            const wrk_uuid = req.params.wrk_uuid;
            const wrkd_uuid = req.params.wrkd_uuid;
            if(!cmp_uuid) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo eliminar el workdetail.',
                    error: 'Debe proporcionar un Id de workdetail.'
                });
            };
            const workdetail = await this.workDetailUseCase.deleteWorkDetail(cmp_uuid, wrk_uuid, wrkd_uuid)
            return res.status(200).json({
                success: true,
                message: 'WorkDetail eliminado.',
                data: workdetail
            });
        } catch (error: any) {
            logger.error('Error en deleteCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo eliminar el workdetail.',
                error: error.message, // Mensaje claro del error
            });
        }
    }
}