import { logger } from "../../utils/logger";
import { Request, Response } from "express";
import { UserRolCompanySettingUseCase } from "../../../application/user-rol-company-setting/user-rol-company-setting-use-case";
import SocketAdapter from "../../services/socketAdapter";
import { paginator } from "../../services/paginator.service";

export class UserRolCompanySettingController {
    constructor(private useCase: UserRolCompanySettingUseCase, private socketAdapter: SocketAdapter) {
        this.getAllCtrl = this.getAllCtrl.bind(this);
        this.getCtrl = this.getCtrl.bind(this);
        this.insertCtrl = this.insertCtrl.bind(this);
        this.updateCtrl = this.updateCtrl.bind(this);
        this.deleteCtrl = this.deleteCtrl.bind(this);
    }

    public async getAllCtrl(req: Request, res: Response) {
        try {
            const { cmp_uuid, usr_uuid, rol_uuid } = req.params;
            const page = (req.params.page ? parseInt(req.params.page) : null);
            const perPage = (req.params.perPage ? parseInt(req.params.perPage) : null);
            if (page && perPage) {
                const settings = await this.useCase.getUserRolCompanySettings(cmp_uuid, usr_uuid, rol_uuid);
                return res.status(200).send({
                    success: true,
                    message: 'Configuraciones de roles por usuario retornadas.',
                    ...paginator(settings, page.toString(), perPage.toString())
                });
            } else {
                const settings = await this.useCase.getUserRolCompanySettings(cmp_uuid, usr_uuid, rol_uuid);
                return res.status(200).send({
                    success: true,
                    message: 'Configuraciones de roles por usuario retornadas.',
                    data: settings
                });
            }
        } catch (error: any) {
            logger.error('Error en getAllCtrl UserRolCompanySetting:', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo recuperar las configuraciones de roles por usuario.',
                error: error.message,
            });
        }
    }

    public async getCtrl(req: Request, res: Response) {
        try {
            const { cmp_uuid, usr_uuid, rol_uuid, usrrolcmpset_uuid } = req.params;
            if(!cmp_uuid || cmp_uuid.toLowerCase() === 'null' || cmp_uuid.toLowerCase() === 'undefined') {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo recuperar la configuración.',
                    error: 'Debe proporcionar un Id de company.'
                });
            }
            if(!usr_uuid || usr_uuid.toLowerCase() === 'null' || usr_uuid.toLowerCase() === 'undefined') {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo recuperar la configuración.',
                    error: 'Debe proporcionar un Id de user.'
                });
            }
            if(!rol_uuid || rol_uuid.toLowerCase() === 'null' || rol_uuid.toLowerCase() === 'undefined') {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo recuperar la configuración.',
                    error: 'Debe proporcionar un Id de rol.'
                });
            }
            if(!usrrolcmpset_uuid || usrrolcmpset_uuid.toLowerCase() === 'null' || usrrolcmpset_uuid.toLowerCase() === 'undefined') {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo recuperar la configuración.',
                    error: 'Debe proporcionar un Id de configuración.'
                });
            }
            const setting = await this.useCase.getDetailUserRolCompanySetting(cmp_uuid, usr_uuid, rol_uuid, usrrolcmpset_uuid);
            return res.status(200).send({
                success: true,
                message: 'Configuración de rol por usuario retornada.',
                data: setting
            });
        } catch (error: any) {
            logger.error('Error en getCtrl UserRolCompanySetting:', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo recuperar la configuración.',
                error: error.message,
            });
        }
    }

    public async insertCtrl({ body }: Request, res: Response) {
        try {
            const { cmp_uuid, usr_uuid, rol_uuid, usrrolcmpset_key, usrrolcmpset_uuid } = body;
            if(!cmp_uuid || cmp_uuid.toLowerCase() === 'null' || cmp_uuid.toLowerCase() === 'undefined') {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo insertar la configuración.',
                    error: 'Debe proporcionar un Id de company.'
                });
            }
            if(!usr_uuid || usr_uuid.toLowerCase() === 'null' || usr_uuid.toLowerCase() === 'undefined') {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo insertar la configuración.',
                    error: 'Debe proporcionar un Id de user.'
                });
            }
            if(!rol_uuid || rol_uuid.toLowerCase() === 'null' || rol_uuid.toLowerCase() === 'undefined') {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo insertar la configuración.',
                    error: 'Debe proporcionar un Id de rol.'
                });
            }
            if(!usrrolcmpset_key) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo insertar la configuración.',
                    error: 'Debe proporcionar un key para la configuración.'
                });
            }
            // Check uniqueness
            await this.useCase.findUserRolCompanySettingByKey(cmp_uuid, usr_uuid, rol_uuid, usrrolcmpset_key, usrrolcmpset_uuid);
            const setting = await this.useCase.createUserRolCompanySetting(body);
            return res.status(200).json({
                success: true,
                message: 'Configuración de rol por usuario insertada.',
                data: setting
            });
        } catch (error: any) {
            logger.error('Error en insertCtrl UserRolCompanySetting:', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo insertar la configuración.',
                error: error.message,
            });
        }
    }

    public async updateCtrl(req: Request, res: Response) {
        try {
            const { cmp_uuid, usr_uuid, rol_uuid, usrrolcmpset_uuid } = req.params;
            const update = req.body;
            const setting = await this.useCase.updateUserRolCompanySetting(cmp_uuid, usr_uuid, rol_uuid, usrrolcmpset_uuid, update);
            return res.status(200).json({
                success: true,
                message: 'Configuración de rol por usuario actualizada.',
                data: setting
            });
        } catch (error: any) {
            logger.error('Error en updateCtrl UserRolCompanySetting:', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo actualizar la configuración.',
                error: error.message,
            });
        }
    }

    public async deleteCtrl(req: Request, res: Response) {
        try {
            const { cmp_uuid, usr_uuid, rol_uuid, usrrolcmpset_uuid } = req.params;
            const setting = await this.useCase.deleteUserRolCompanySetting(cmp_uuid, usr_uuid, rol_uuid, usrrolcmpset_uuid);
            return res.status(200).json({
                success: true,
                message: 'Configuración de rol por usuario eliminada.',
                data: setting
            });
        } catch (error: any) {
            logger.error('Error en deleteCtrl UserRolCompanySetting:', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo eliminar la configuración.',
                error: error.message,
            });
        }
    }
}
