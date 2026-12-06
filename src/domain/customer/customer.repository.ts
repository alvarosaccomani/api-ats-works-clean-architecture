import { CustomerEntity, CustomerUpdateData } from "./customer.entity";
import { PaginatedResult, PaginationOptions } from "../shared/pagination.types";

export interface CustomerRepository {
    getCustomers(cmp_uuid: string, cus_fullname: string | undefined, cus_email: string | undefined, rou_uuid: string | undefined, field_order: string | undefined, cus_orderby: string | undefined): Promise<CustomerEntity[] | null>;
    getCustomersPaginated(cmp_uuid: string, cus_fullname: string | undefined, cus_email: string | undefined, rou_uuid: string | undefined, field_order: string | undefined, cus_orderby: string | undefined, pagination: PaginationOptions): Promise<PaginatedResult<CustomerEntity>>;
    findCustomerById(cmp_uuid: string, cus_uuid: string): Promise<CustomerEntity | null>;
    createCustomer(customer: CustomerEntity): Promise<CustomerEntity | null>;
    updateCustomer(cmp_uuid: string, cus_uuid: string, customer: CustomerUpdateData): Promise<CustomerEntity | null>;
    deleteCustomer(cmp_uuid: string, cus_uuid: string): Promise<CustomerEntity | null>;
    softDeleteCustomer(cmp_uuid: string, cus_uuid: string): Promise<CustomerEntity | null>;
    findCustomerByName(cmp_uuid: string, cus_fullname: string, excludeUuid?: string | null): Promise<CustomerEntity | null>;
    findCustomerByUserId(cmp_uuid: string, usr_uuid: string): Promise<CustomerEntity | null>;
    updateCustomersOrder(cmp_uuid: string, rou_uuid: string, orders: { cus_uuid: string, cus_order: number }[]): Promise<boolean>;
}