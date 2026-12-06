import { logger } from "../../utils/logger";
import { Request, Response } from "express";
import { UserUseCase } from "../../../application/user/user-use-case";
import SocketAdapter from "../../services/socketAdapter";
import { buildPaginatedResponse, parsePagination } from "../../utils/pagination";
import { SequelizeUserRolCompany } from "../../model/user-rol-company/user-rol-company.model";
import { hasCompanyAccess } from "../../middleware/tenant.middleware";

export class UserController {
    constructor(private userUseCase: UserUseCase, private socketAdapter: SocketAdapter) {
        this.getAllCtrl = this.getAllCtrl.bind(this);
        this.getCtrl = this.getCtrl.bind(this);
        this.insertCtrl = this.insertCtrl.bind(this);
        this.updateCtrl = this.updateCtrl.bind(this);
        this.deleteCtrl = this.deleteCtrl.bind(this);
        this.userNickExistCtrl = this.userNickExistCtrl.bind(this);
        this.userEmailExistCtrl = this.userEmailExistCtrl.bind(this);
    }

    public async getAllCtrl(req: Request, res: Response) {
        try {
            const pagination = parsePagination(
                req.params.page ?? req.query.page,
                req.params.perPage ?? req.query.perPage
            );
            if (pagination) {
                const { rows, total } = await this.userUseCase.getUsersPaginated(pagination);
                return res.status(200).send({
                    success: true,
                    message: 'Usuarios retornados.',
                    ...buildPaginatedResponse(rows, total, pagination.page, pagination.perPage)
                });
            } else {
                const users = await this.userUseCase.getUsers();
                return res.status(200).send({
                    success: true,
                    message: 'Usuarios retornados.',
                    data: users
                });
            }
        } catch (error: any) {
            logger.error('Error en getAllCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo recuperar los usuarios.',
                error: error.message, // Mensaje claro del error
            });
        }
    }

    public async getCtrl(req: Request, res: Response) {
        try {
            const usr_uuid = req.params.usr_uuid;
            if(!usr_uuid || usr_uuid.toLowerCase() === 'null' || usr_uuid.toLowerCase() === 'undefined') {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo recuperar el usuario.',
                    error: 'Debe proporcionar un Id de usuario.'
                });
            }
            const user = await this.userUseCase.getDetailUser(`${usr_uuid}`)
            return res.status(200).send({
                success: true,
                message: 'Usuario retornado.',
                data: user
            });
        } catch (error: any) {
            logger.error('Error en getCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo recuperar el usuario.',
                error: error.message, // Mensaje claro del error
            });
        }
    }

    public async insertCtrl(req: Request, res: Response) {
        try {
            const { body } = req;
            const usr_nick = body.usr_nick;
            const usr_email = body.usr_email;        
            if(!usr_nick) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo insertar el usuario.',
                    error: 'Debe proporcionar un Nick para el usuario.'
                })
            }
            if(!usr_email) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo insertar el usuario.',
                    error: 'Debe proporcionar un Email para el usuario.'
                })
            }
            const userExist = await this.userUseCase.userExist(usr_nick, usr_email);
            if(userExist) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo insertar el usuario.',
                    error: 'El usuario ya existe.'
                });
            }
            const user = await this.userUseCase.registerUser(body)
            const cmp_uuid =
                typeof body.cmp_uuid === 'string' && body.cmp_uuid.trim()
                    ? body.cmp_uuid.trim()
                    : undefined;
            if (cmp_uuid) {
                const actorUuid = (req as any).user?.usr_uuid;
                const verified =
                    (req as any).verifiedCmpUuids?.has(cmp_uuid) ||
                    (actorUuid ? await hasCompanyAccess(actorUuid, cmp_uuid) : false);
                if (verified) {
                    this.socketAdapter.emitEvent('user_created', { cmp_uuid, user }, cmp_uuid);
                }
            }
            return res.status(200).json({
                success: true,
                message: 'Usuario insertado.',
                data: user
            });
        } catch (error: any) {
            logger.error('Error en insertCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo insertar el usuario.',
                error: error.message, // Mensaje claro del error
            });
        }
    }

    public async updateCtrl(req: Request, res: Response) {
        try {
            const usr_uuid = req.params.usr_uuid;
            const update = req.body;
            if(!update.usr_nick) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo actualizar el usuario.',
                    error: 'Debe proporcionar un Nick para el usuario.'
                })
            }
            if(!update.usr_email) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo actualizar el usuario.',
                    error: 'Debe proporcionar un Email para el usuario.'
                })
            }
            const user = await this.userUseCase.updateUser(usr_uuid, update)
            return res.status(200).json({
                success: true,
                message: 'Usuario actualizado.',
                data: user
            });
        } catch (error: any) {
            logger.error('Error en updateCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo actualizar el usuario.',
                error: error.message, // Mensaje claro del error
            });
        }
    }

    public async deleteCtrl(req: Request, res: Response) {
        try {
            const usr_uuid = req.params.usr_uuid;
            if(!usr_uuid) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo eliminar el usuario.',
                    error: 'Debe proporcionar un Id de usuario.'
                });
            };
            const memberships = await SequelizeUserRolCompany.findAll({
                where: { usr_uuid },
                attributes: ['cmp_uuid'],
            });
            const companyUuids = Array.from(
                new Set(memberships.map((m) => m.cmp_uuid).filter((id): id is string => Boolean(id)))
            );
            const user = await this.userUseCase.deleteUser(usr_uuid)
            for (const cmp_uuid of companyUuids) {
                this.socketAdapter.emitEvent('user_deleted', { cmp_uuid, usr_uuid }, cmp_uuid);
            }
            return res.status(200).json({
                success: true,
                message: 'Usuario eliminado.',
                data: user
            });
        } catch (error: any) {
            logger.error('Error en deleteCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo eliminar el usuario.',
                error: error.message, // Mensaje claro del error
            });
        }
    }


    public async userNickExistCtrl({ body }: Request, res: Response) {
        try {
            const usr_nick = body.usr_nick;

            if (!usr_nick) {
                return res.status(400).json({
                    success: false,
                    message: 'El nick de usuario es obligatorio.',
                });
            }
            const exists = await this.userUseCase.userNickExist(usr_nick);
            
            return res.status(200).json({
                success: true,
                message: exists ? 'El nick de usuario existe.' : 'El nick de usuario no existe.',
                data: exists,
            });
        } catch (error: any) {
            logger.error('Error en userNickExistCtrl (controller):', error.message);
            return res.status(500).json({
                success: false,
                message: 'No se pudo verificar el nick de usuario.',
                error: error.message, // Mensaje claro del error
            });
        }
    }

    public async userEmailExistCtrl({ body }: Request, res: Response) {
        try {
            const usr_email = body.usr_email;

            if (!usr_email) {
                return res.status(400).json({
                    success: false,
                    message: 'El correo electrónico es obligatorio.',
                });
            }
            const exists = await this.userUseCase.userEmailExist(usr_email);
            
            return res.status(200).json({
                success: true,
                message: exists ? 'El correo electrónico existe.' : 'El correo electrónico no existe.',
                data: exists,
            });
        } catch (error: any) {
            logger.error('Error en userEmailExistCtrl (controller):', error.message);
            return res.status(500).json({
                success: false,
                message: 'No se pudo verificar el correo electrónico.',
                error: error.message, // Mensaje claro del error
            });
        }
    }
}