import { CustomerRepository } from "../../domain/customer/customer.repository";
import { CustomerValue } from "../../domain/customer/customer.value";
import { CustomerEntity } from "../../domain/customer/customer.entity";
import { PaginationOptions } from "../../domain/shared/pagination.types";
import { TimezoneConverter } from "../../infrastructure/utils/TimezoneConverter";

export class CustomerUseCase {
    constructor(
        private readonly customerRepository: CustomerRepository
    ) {
        this.getCustomers = this.getCustomers.bind(this);
        this.getCustomersPaginated = this.getCustomersPaginated.bind(this);
        this.getDetailCustomer = this.getDetailCustomer.bind(this);
        this.createCustomer = this.createCustomer.bind(this);
        this.updateCustomer = this.updateCustomer.bind(this);
        this.deleteCustomer = this.deleteCustomer.bind(this);
        this.softDeleteCustomer = this.softDeleteCustomer.bind(this);
        this.findCustomerByName = this.findCustomerByName.bind(this);
        this.findCustomerByUserId = this.findCustomerByUserId.bind(this);
        this.updateCustomersOrder = this.updateCustomersOrder.bind(this);
    }

    private formatCustomer(customer: CustomerEntity) {
        return {
            cmp_uuid: customer.cmp_uuid,
            cus_uuid: customer.cus_uuid,
            cus_fullname: customer.cus_fullname,
            cus_email: customer.cus_email,
            cus_phone: customer.cus_phone,
            cus_dateofbirth: TimezoneConverter.toIsoStringInTimezone(customer.cus_dateofbirth, 'America/Buenos_Aires'),
            cus_addresses: customer.cus_addresses,
            rou_uuid: customer.rou_uuid,
            rou_uuids: customer.rou_uuids,
            routes: customer.routes,
            rou: customer.rou,
            pmt_uuid: customer.pmt_uuid,
            usr_uuid: customer.usr_uuid,
            cus_subscriptionplanbycustomer: customer.cus_subscriptionplanbycustomer,
            subp_uuid: customer.subp_uuid,
            subp: customer.subp,
            cus_order: customer.cus_order,
            cus_active: customer.cus_active,
            cus_createdat: TimezoneConverter.toIsoStringInTimezone(customer.cus_createdat, 'America/Buenos_Aires'),
            cus_updatedat: TimezoneConverter.toIsoStringInTimezone(customer.cus_updatedat, 'America/Buenos_Aires')
        };
    }

    public async getCustomers(cmp_uuid: string, cus_fullname: string | undefined, cus_email: string | undefined, rou_uuid: string | undefined, field_order: string | undefined, cus_orderby: string | undefined) {
        try {
            const customers = await this.customerRepository.getCustomers(cmp_uuid, cus_fullname, cus_email, rou_uuid, field_order, cus_orderby);
            if(!customers) {
                throw new Error('No hay customers.');
            }
            return customers.map((customer) => this.formatCustomer(customer));
        } catch (error: any) {
            console.error('Error en getCustomers (use case):', error.message);
            throw error;
        }
    }

    public async getCustomersPaginated(
        cmp_uuid: string,
        cus_fullname: string | undefined,
        cus_email: string | undefined,
        rou_uuid: string | undefined,
        field_order: string | undefined,
        cus_orderby: string | undefined,
        pagination: PaginationOptions
    ) {
        try {
            const { rows, total } = await this.customerRepository.getCustomersPaginated(
                cmp_uuid,
                cus_fullname,
                cus_email,
                rou_uuid,
                field_order,
                cus_orderby,
                pagination
            );
            return {
                rows: rows.map((customer) => this.formatCustomer(customer)),
                total
            };
        } catch (error: any) {
            console.error('Error en getCustomersPaginated (use case):', error.message);
            throw error;
        }
    }

    public async getDetailCustomer(cmp_uuid: string, cus_uuid: string) {
        try {
            const customer = await this.customerRepository.findCustomerById(cmp_uuid, cus_uuid);
            if(!customer) {
                throw new Error(`No hay customer con el Id: ${cmp_uuid}, ${cus_uuid}`);
            }
            return {
                cmp_uuid: customer.cmp_uuid,
                cus_uuid: customer.cus_uuid,
                cus_fullname: customer.cus_fullname,
                cus_email: customer.cus_email,
                cus_phone: customer.cus_phone,
                cus_dateofbirth: TimezoneConverter.toIsoStringInTimezone(customer.cus_dateofbirth, 'America/Buenos_Aires'),
                rou_uuid: customer.rou_uuid,
                rou_uuids: customer.rou_uuids,
                routes: customer.routes,
                rou: customer.rou,
                pmt_uuid: customer.pmt_uuid,
                usr_uuid: customer.usr_uuid,
                cus_subscriptionplanbycustomer: customer.cus_subscriptionplanbycustomer,
                subp_uuid: customer.subp_uuid,
                subp: customer.subp,
                cus_order: customer.cus_order,
                cus_active: customer.cus_active,
                cus_createdat: TimezoneConverter.toIsoStringInTimezone(customer.cus_createdat, 'America/Buenos_Aires'),
                cus_updatedat: TimezoneConverter.toIsoStringInTimezone(customer.cus_updatedat, 'America/Buenos_Aires')
            };
        } catch (error: any) {
            console.error('Error en getDetailCustomer (use case):', error.message);
            throw error;
        }
    }
    
    public async createCustomer({ cmp_uuid, cus_uuid, cus_fullname, cus_email, cus_phone, cus_dateofbirth, rou_uuid, rou_uuids, pmt_uuid, usr_uuid, cus_subscriptionplanbycustomer, subp_uuid, cus_order, cus_active } : { cmp_uuid: string, cus_uuid: string, cus_fullname: string, cus_email: string, cus_phone: string, cus_dateofbirth: Date, rou_uuid: string, rou_uuids?: string[], pmt_uuid: string, usr_uuid: string, cus_subscriptionplanbycustomer: boolean, subp_uuid: string, cus_order: number, cus_active: boolean }) {
        try {
            const customerValue = new CustomerValue({ cmp_uuid, cus_uuid, cus_fullname, cus_email, cus_phone, cus_dateofbirth, rou_uuid, rou_uuids, pmt_uuid, usr_uuid, cus_subscriptionplanbycustomer, subp_uuid, cus_order, cus_active });
            const customerCreated = await this.customerRepository.createCustomer(customerValue);
            if(!customerCreated) {
                throw new Error(`No se pudo insertar el customer.`);
            }
            return {
                cmp_uuid: customerCreated.cmp_uuid,
                cus_uuid: customerCreated.cus_uuid,
                cus_fullname: customerCreated.cus_fullname,
                cus_email: customerCreated.cus_email,
                cus_phone: customerCreated.cus_phone,
                cus_dateofbirth: TimezoneConverter.toIsoStringInTimezone(customerCreated.cus_dateofbirth, 'America/Buenos_Aires'),
                rou_uuid: customerCreated.rou_uuid,
                rou_uuids: customerCreated.rou_uuids,
                routes: customerCreated.routes,
                rou: customerCreated.rou,
                pmt_uuid: customerCreated.pmt_uuid,
                usr_uuid: customerCreated.usr_uuid,
                cus_subscriptionplanbycustomer: customerCreated.cus_subscriptionplanbycustomer,
                subp_uuid: customerCreated.subp_uuid,
                subp: customerCreated.subp,
                cus_order: customerCreated.cus_order,
                cus_active: customerCreated.cus_active,
                cus_createdat: TimezoneConverter.toIsoStringInTimezone(customerCreated.cus_createdat, 'America/Buenos_Aires'),
                cus_updatedat: TimezoneConverter.toIsoStringInTimezone(customerCreated.cus_updatedat, 'America/Buenos_Aires')
            };
        } catch (error: any) {
            console.error('Error en createCustomer (use case):', error.message);
            throw error;
        }
    }

    public async updateCustomer(cmp_uuid: string, cus_uuid: string, { cus_fullname, cus_email, cus_phone, cus_dateofbirth, rou_uuid, rou_uuids, pmt_uuid, usr_uuid, cus_subscriptionplanbycustomer, subp_uuid, cus_order, cus_active } : { cus_fullname: string, cus_email: string, cus_phone: string, cus_dateofbirth: Date, rou_uuid: string, rou_uuids?: string[], pmt_uuid: string, usr_uuid: string, cus_subscriptionplanbycustomer: boolean, subp_uuid: string, cus_order: number, cus_active: boolean }) {
        try {
            const customerUpdated = await this.customerRepository.updateCustomer(cmp_uuid, cus_uuid, { cus_fullname, cus_email, cus_phone, cus_dateofbirth, rou_uuid, rou_uuids, pmt_uuid, usr_uuid, cus_subscriptionplanbycustomer, subp_uuid, cus_order, cus_active });
            if(!customerUpdated) {
                throw new Error(`No se pudo actualizar el customer.`);
            }
            return {
                cmp_uuid: customerUpdated.cmp_uuid,
                cus_uuid: customerUpdated.cus_uuid,
                cus_fullname: customerUpdated.cus_fullname,
                cus_email: customerUpdated.cus_email,
                cus_phone: customerUpdated.cus_phone,
                cus_dateofbirth: TimezoneConverter.toIsoStringInTimezone(customerUpdated.cus_dateofbirth, 'America/Buenos_Aires'),
                rou_uuid: customerUpdated.rou_uuid,
                rou_uuids: customerUpdated.rou_uuids,
                routes: customerUpdated.routes,
                rou: customerUpdated.rou,
                pmt_uuid: customerUpdated.pmt_uuid,
                usr_uuid: customerUpdated.usr_uuid,
                cus_subscriptionplanbycustomer: customerUpdated.cus_subscriptionplanbycustomer,
                subp_uuid: customerUpdated.subp_uuid,
                subp: customerUpdated.subp,
                cus_order: customerUpdated.cus_order,
                cus_active: customerUpdated.cus_active,
                cus_createdat: TimezoneConverter.toIsoStringInTimezone(customerUpdated.cus_createdat, 'America/Buenos_Aires'),
                cus_updatedat: TimezoneConverter.toIsoStringInTimezone(customerUpdated.cus_updatedat, 'America/Buenos_Aires')
            };
        } catch (error: any) {
            console.error('Error en updateCustomer (use case):', error.message);
            throw error;
        }
    }

    public async deleteCustomer(cmp_uuid: string, cus_uuid: string) {
        try {
            const customerDeleted = await this.customerRepository.deleteCustomer(cmp_uuid, cus_uuid);
            if(!customerDeleted) {
                throw new Error(`No se pudo eliminar el customer.`);
            }
            return {
                cmp_uuid: customerDeleted.cmp_uuid,
                cus_uuid: customerDeleted.cus_uuid,
                cus_fullname: customerDeleted.cus_fullname,
                cus_email: customerDeleted.cus_email,
                cus_phone: customerDeleted.cus_phone,
                cus_dateofbirth: TimezoneConverter.toIsoStringInTimezone(customerDeleted.cus_dateofbirth, 'America/Buenos_Aires'),
                rou_uuid: customerDeleted.rou_uuid,
                rou_uuids: customerDeleted.rou_uuids,
                pmt_uuid: customerDeleted.pmt_uuid,
                usr_uuid: customerDeleted.usr_uuid,
                cus_subscriptionplanbycustomer: customerDeleted.cus_subscriptionplanbycustomer,
                subp_uuid: customerDeleted.subp_uuid,
                subp: customerDeleted.subp,
                cus_order: customerDeleted.cus_order,
                cus_active: customerDeleted.cus_active,
                cus_createdat: TimezoneConverter.toIsoStringInTimezone(customerDeleted.cus_createdat, 'America/Buenos_Aires'),
                cus_updatedat: TimezoneConverter.toIsoStringInTimezone(customerDeleted.cus_updatedat, 'America/Buenos_Aires')
            };
        } catch (error: any) {
            console.error('Error en deleteCustomer (use case):', error.message);
            throw error;
        }
    }

    public async softDeleteCustomer(cmp_uuid: string, cus_uuid: string) {
        try {
            const customerDeleted = await this.customerRepository.softDeleteCustomer(cmp_uuid, cus_uuid);
            if(!customerDeleted) {
                throw new Error(`No se pudo desactivar el customer.`);
            }
            return {
                cmp_uuid: customerDeleted.cmp_uuid,
                cus_uuid: customerDeleted.cus_uuid,
                cus_fullname: customerDeleted.cus_fullname,
                cus_email: customerDeleted.cus_email,
                cus_phone: customerDeleted.cus_phone,
                cus_dateofbirth: TimezoneConverter.toIsoStringInTimezone(customerDeleted.cus_dateofbirth, 'America/Buenos_Aires'),
                rou_uuid: customerDeleted.rou_uuid,
                rou_uuids: customerDeleted.rou_uuids,
                pmt_uuid: customerDeleted.pmt_uuid,
                usr_uuid: customerDeleted.usr_uuid,
                cus_subscriptionplanbycustomer: customerDeleted.cus_subscriptionplanbycustomer,
                subp_uuid: customerDeleted.subp_uuid,
                subp: customerDeleted.subp,
                cus_order: customerDeleted.cus_order,
                cus_active: customerDeleted.cus_active,
                cus_createdat: TimezoneConverter.toIsoStringInTimezone(customerDeleted.cus_createdat, 'America/Buenos_Aires'),
                cus_updatedat: TimezoneConverter.toIsoStringInTimezone(customerDeleted.cus_updatedat, 'America/Buenos_Aires')
            };
        } catch (error: any) {
            console.error('Error en softDeleteCustomer (use case):', error.message);
            throw error;
        }
    }

    public async findCustomerByName(cmp_uuid: string, cus_fullname: string, excludeUuid?: string) {
        try {
            const customer = await this.customerRepository.findCustomerByName(cmp_uuid, cus_fullname, excludeUuid)
            if(customer) {
                throw new Error(`Ya existe un customer con el nombre ${cus_fullname}.`);
            }
            return customer
        } catch (error: any) {
            console.error('Error en findCustomerByName (use case):', error.message);
            throw error;
        }
    }

    public async findCustomerByUserId(cmp_uuid: string, usr_uuid: string) {
        try {
            const customer = await this.customerRepository.findCustomerByUserId(cmp_uuid, usr_uuid);
            if(!customer) {
                return null;
            }
            return {
                cmp_uuid: customer.cmp_uuid,
                cus_uuid: customer.cus_uuid,
                cus_fullname: customer.cus_fullname,
                cus_email: customer.cus_email,
                cus_phone: customer.cus_phone,
                cus_dateofbirth: TimezoneConverter.toIsoStringInTimezone(customer.cus_dateofbirth, 'America/Buenos_Aires'),
                rou_uuid: customer.rou_uuid,
                rou_uuids: customer.rou_uuids,
                routes: customer.routes,
                rou: customer.rou,
                pmt_uuid: customer.pmt_uuid,
                usr_uuid: customer.usr_uuid,
                cus_subscriptionplanbycustomer: customer.cus_subscriptionplanbycustomer,
                subp_uuid: customer.subp_uuid,
                subp: customer.subp,
                cus_order: customer.cus_order,
                cus_active: customer.cus_active,
                cus_createdat: TimezoneConverter.toIsoStringInTimezone(customer.cus_createdat, 'America/Buenos_Aires'),
                cus_updatedat: TimezoneConverter.toIsoStringInTimezone(customer.cus_updatedat, 'America/Buenos_Aires')
            };
        } catch (error: any) {
            console.error('Error en findCustomerByUserId (use case):', error.message);
            throw error;
        }
    }

    public async updateCustomersOrder(cmp_uuid: string, rou_uuid: string, orders: { cus_uuid: string, cus_order: number }[]) {
        try {
            return await this.customerRepository.updateCustomersOrder(cmp_uuid, rou_uuid, orders);
        } catch (error: any) {
            console.error('Error en updateCustomersOrder (usecase):', error.message);
            throw error;
        }
    }
}