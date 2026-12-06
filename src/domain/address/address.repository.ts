import { AddressEntity, AddressUpdateData } from "./address.entity";
import { PaginatedResult, PaginationOptions } from "../shared/pagination.types";

export interface AddressRepository {
    getAddresses(cmp_uuid: string, cus_uuid: string): Promise<AddressEntity[] | null>;
    getAddressesPaginated(cmp_uuid: string, cus_uuid: string, pagination: PaginationOptions): Promise<PaginatedResult<AddressEntity>>;
    findAddressById(cmp_uuid: string, cus_uuid: string, adr_uuid: string): Promise<AddressEntity | null>;
    createAddress(address: AddressEntity): Promise<AddressEntity | null>;
    updateAddress(cmp_uuid: string, cus_uuid: string, adr_uuid: string, address: AddressUpdateData): Promise<AddressEntity | null>;
    deleteAddress(cmp_uuid: string, cus_uuid: string, adr_uuid: string): Promise<AddressEntity | null>;
    findAddressByName(cmp_uuid: string, cus_uuid: string, adr_address: string, excludeUuid?: string | null): Promise<AddressEntity | null>;
    getAddressesWithClient(cmp_uuid: string, rou_uuid: string): Promise<AddressEntity[] | null>;
    getAddressesWithClientPaginated(cmp_uuid: string, rou_uuid: string, pagination: PaginationOptions): Promise<PaginatedResult<AddressEntity>>;
}