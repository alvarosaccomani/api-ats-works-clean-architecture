import { logger } from "../../utils/logger";
import { Request, Response } from "express";
import { CustomerUseCase } from "../../../application/customer/customer-use-case";
import SocketAdapter from "../../services/socketAdapter";
import { getStringFromQuery } from "../../utils/util";
import { buildPaginatedResponse, parsePagination } from "../../utils/pagination";

export class CustomerController {
    constructor(private customerUseCase: CustomerUseCase, private socketAdapter: SocketAdapter) {
        this.getAllCtrl = this.getAllCtrl.bind(this);
        this.getCtrl = this.getCtrl.bind(this);
        this.insertCtrl = this.insertCtrl.bind(this);
        this.updateCtrl = this.updateCtrl.bind(this);
        this.deleteCtrl = this.deleteCtrl.bind(this);
        this.softDeleteCtrl = this.softDeleteCtrl.bind(this);
        this.getByUserIdCtrl = this.getByUserIdCtrl.bind(this);
        this.updateCustomersOrderCtrl = this.updateCustomersOrderCtrl.bind(this);
    }

    public async getAllCtrl(req: Request, res: Response) {
        try {
            const cmp_uuid = req.params.cmp_uuid;
            const { cus_fullname, cus_email, rou_uuid, page, perPage, field_order, cus_orderby } = req.query;
            if(!cmp_uuid || cmp_uuid.toLowerCase() === 'null' || cmp_uuid.toLowerCase() === 'undefined') {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo recuperar los customers.',
                    error: 'Debe proporcionar un Id de company.'
                });
            }
            const pagination = parsePagination(page, perPage);
            if (pagination) {
                const { rows, total } = await this.customerUseCase.getCustomersPaginated(
                    cmp_uuid,
                    getStringFromQuery(cus_fullname),
                    getStringFromQuery(cus_email),
                    getStringFromQuery(rou_uuid),
                    getStringFromQuery(field_order),
                    getStringFromQuery(cus_orderby),
                    pagination
                );
                return res.status(200).send({
                    success: true,
                    message: 'Customers retornados.',
                    ...buildPaginatedResponse(rows, total, pagination.page, pagination.perPage)
                });
            } else {
                const customers = await this.customerUseCase.getCustomers(
                    cmp_uuid,
                    getStringFromQuery(cus_fullname),
                    getStringFromQuery(cus_email),
                    getStringFromQuery(rou_uuid),
                    getStringFromQuery(field_order),
                    getStringFromQuery(cus_orderby)
                );
                return res.status(200).send({
                    success: true,
                    message: 'Customers retornados.',
                    data: customers
                });
            }
        } catch (error: any) {
            logger.error('Error en getAllCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo recuperar los customers.',
                error: error.message, // Mensaje claro del error
            });
        }
    }

    public async getCtrl(req: Request, res: Response) {
        try {
            const cmp_uuid = req.params.cmp_uuid;
            const cus_uuid = req.params.cus_uuid;
            if(!cmp_uuid || cmp_uuid.toLowerCase() === 'null' || cmp_uuid.toLowerCase() === 'undefined') {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo recuperar el customer.',
                    error: 'Debe proporcionar un Id de company.'
                });
            }
            if(!cus_uuid || cus_uuid.toLowerCase() === 'null' || cus_uuid.toLowerCase() === 'undefined') {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo recuperar el customer.',
                    error: 'Debe proporcionar un Id de customer.'
                });
            }
            const customer = await this.customerUseCase.getDetailCustomer(`${cmp_uuid}`,`${cus_uuid}`)
            return res.status(200).send({
                success: true,
                message: 'Customer retornado.',
                data: customer
            });
        } catch (error: any) {
            logger.error('Error en getCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo recuperar el customer.',
                error: error.message, // Mensaje claro del error
            });
        }
    }

    public async insertCtrl({ body }: Request, res: Response) {
        try {
            const cmp_uuid = body.cmp_uuid;
            const cus_fullname = body.cus_fullname;
            if(!cmp_uuid || cmp_uuid.toLowerCase() === 'null' || cmp_uuid.toLowerCase() === 'undefined') {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo recuperar el customer.',
                    error: 'Debe proporcionar un Id de company.'
                });
            }
            if(!cus_fullname) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo insertar el customer.',
                    error: 'Debe proporcionar un Nombre para el customer.'
                })
            };
            const customerByName = await this.customerUseCase.findCustomerByName(cmp_uuid, cus_fullname);
            if(customerByName) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo insertar el customer.',
                    error: `El nombre ${cus_fullname} de customer ya existe.`
                });
            }
            const customer = await this.customerUseCase.createCustomer(body)
            this.socketAdapter.emitEvent('customer_created', { cmp_uuid, customer }, cmp_uuid);
            return res.status(200).json({
                success: true,
                message: 'Customer insertado.',
                data: customer
            });
        } catch (error: any) {
            logger.error('Error en insertCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo insertar el customer.',
                error: error.message, // Mensaje claro del error
            });
        }
    }

    public async updateCtrl(req: Request, res: Response) {
        try {
            const cmp_uuid = req.params.cmp_uuid;
            const cus_uuid = req.params.cus_uuid;
            const update = req.body;
            if(!update.cus_fullname) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo actualizar el customer.',
                    error: 'Debe proporcionar un Nombre para el customer.'
                })
            };
            const customerByName = await this.customerUseCase.findCustomerByName(update.cmp_uuid, update.cus_fullname);
            if(customerByName) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo actualizar el customer.',
                    error: `El nombre ${update.cus_fullname} de customer ya existe.`
                });
            }
            const customer = await this.customerUseCase.updateCustomer(cmp_uuid, cus_uuid, update)
            return res.status(200).json({
                success: true,
                message: 'Customer actualizado.',
                data: customer
            });
        } catch (error: any) {
            logger.error('Error en updateCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo actualizar el customer.',
                error: error.message, // Mensaje claro del error
            });
        }
    }

    public async deleteCtrl(req: Request, res: Response) {
        try {
            const cus_uuid = req.params.cus_uuid;
            const cmp_uuid = req.params.cmp_uuid;
            if(!cmp_uuid) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo eliminar el customer.',
                    error: 'Debe proporcionar un Id de company.'
                });
            };
            if(!cus_uuid) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo eliminar el customer.',
                    error: 'Debe proporcionar un Id de customer.'
                });
            };
            const customer = await this.customerUseCase.deleteCustomer(cmp_uuid, cus_uuid)
            this.socketAdapter.emitEvent('customer_deleted', { cmp_uuid, cus_uuid }, cmp_uuid);
            return res.status(200).json({
                success: true,
                message: 'Customer eliminada.',
                data: customer
            });
        } catch (error: any) {
            logger.error('Error en deleteCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo eliminar el customer.',
                error: error.message, // Mensaje claro del error
            });
        }
    }

    public async softDeleteCtrl(req: Request, res: Response) {
        try {
            const cus_uuid = req.params.cus_uuid;
            const cmp_uuid = req.params.cmp_uuid;
            if(!cmp_uuid) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo desactivar el customer.',
                    error: 'Debe proporcionar un Id de company.'
                });
            };
            if(!cus_uuid) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo desactivar el customer.',
                    error: 'Debe proporcionar un Id de customer.'
                });
            };
            const customer = await this.customerUseCase.softDeleteCustomer(cmp_uuid, cus_uuid);
            return res.status(200).json({
                success: true,
                message: 'Customer desactivado (borrado lógico).',
                data: customer
            });
        } catch (error: any) {
            logger.error('Error en softDeleteCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo desactivar el customer.',
                error: error.message,
            });
        }
    }

    public async getByUserIdCtrl(req: Request, res: Response) {
        try {
            const cmp_uuid = req.params.cmp_uuid;
            const usr_uuid = req.params.usr_uuid;
            if(!cmp_uuid || cmp_uuid.toLowerCase() === 'null' || cmp_uuid.toLowerCase() === 'undefined') {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo recuperar el customer.',
                    error: 'Debe proporcionar un Id de company.'
                });
            }
            if(!usr_uuid || usr_uuid.toLowerCase() === 'null' || usr_uuid.toLowerCase() === 'undefined') {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo recuperar el customer.',
                    error: 'Debe proporcionar un Id de usuario.'
                });
            }
            const customer = await this.customerUseCase.findCustomerByUserId(`${cmp_uuid}`,`${usr_uuid}`)
            return res.status(200).send({
                success: true,
                message: 'Customer retornado.',
                data: customer
            });
        } catch (error: any) {
            logger.error('Error en getByUserIdCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo recuperar el customer.',
                error: error.message,
            });
        }
    }

    public async updateCustomersOrderCtrl(req: Request, res: Response) {
        try {
            const cmp_uuid = req.params.cmp_uuid;
            const rou_uuid = req.params.rou_uuid;
            const { orders } = req.body;

            if(!cmp_uuid || cmp_uuid.toLowerCase() === 'null' || cmp_uuid.toLowerCase() === 'undefined') {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo actualizar el orden de los clientes.',
                    error: 'Debe proporcionar un Id de company.'
                });
            }
            if(!rou_uuid || rou_uuid.toLowerCase() === 'null' || rou_uuid.toLowerCase() === 'undefined') {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo actualizar el orden de los clientes.',
                    error: 'Debe proporcionar un Id de recorrido.'
                });
            }
            if (!orders || !Array.isArray(orders)) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo actualizar el orden de los clientes.',
                    error: 'Debe proporcionar un listado de órdenes válido.'
                });
            }
            await this.customerUseCase.updateCustomersOrder(cmp_uuid, rou_uuid, orders);
            return res.status(200).send({
                success: true,
                message: 'Orden de clientes actualizado con éxito.'
            });
        } catch (error: any) {
            logger.error('Error en updateCustomersOrderCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo actualizar el orden de los clientes.',
                error: error.message,
            });
        }
    }
}