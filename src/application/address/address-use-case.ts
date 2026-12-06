import { AddressRepository } from "../../domain/address/address.repository";
import { AddressValue } from "../../domain/address/address.value";
import { AddressEntity } from "../../domain/address/address.entity";
import { PaginationOptions } from "../../domain/shared/pagination.types";
import { TimezoneConverter } from "../../infrastructure/utils/TimezoneConverter";

export class AddressUseCase {
    constructor(
        private readonly addressRepository: AddressRepository
    ) {
        this.getAddresses = this.getAddresses.bind(this);
        this.getAddressesPaginated = this.getAddressesPaginated.bind(this);
        this.getDetailAddress = this.getDetailAddress.bind(this);
        this.createAddress = this.createAddress.bind(this);
        this.updateAddress = this.updateAddress.bind(this);
        this.deleteAddress = this.deleteAddress.bind(this);
        this.findAddressByName = this.findAddressByName.bind(this);
        this.getAddressesWithClient = this.getAddressesWithClient.bind(this);
        this.getAddressesWithClientPaginated = this.getAddressesWithClientPaginated.bind(this);
    }

    private formatAddress(address: AddressEntity) {
        return {
            cmp_uuid: address.cmp_uuid,
            cus_uuid: address.cus_uuid,
            adr_uuid: address.adr_uuid,
            adr_address: address.adr_address,
            adr_lat: address.adr_lat,
            adr_lng: address.adr_lng,
            adr_city: address.adr_city,
            adr_province: address.adr_province,
            adr_postalcode: address.adr_postalcode,
            adr_dimensions: address.adr_dimensions,
            subp_uuid: address.subp_uuid,
            subp: address.subp,
            adr_active: address.adr_active,
            adr_createdat: TimezoneConverter.toIsoStringInTimezone(address.adr_createdat, 'America/Buenos_Aires'),
            adr_updatedat: TimezoneConverter.toIsoStringInTimezone(address.adr_updatedat, 'America/Buenos_Aires')
        };
    }

    private formatAddressWithClient(address: AddressEntity) {
        return {
            cmp_uuid: address.cmp_uuid,
            cus_uuid: address.cus_uuid,
            cus: address.cus,
            adr_uuid: address.adr_uuid,
            adr_address: address.adr_address,
            adr_lat: address.adr_lat,
            adr_lng: address.adr_lng,
            adr_city: address.adr_city,
            adr_province: address.adr_province,
            adr_postalcode: address.adr_postalcode,
            adr_dimensions: address.adr_dimensions,
            subp_uuid: address.subp_uuid,
            subp: address.subp,
            adr_active: address.adr_active,
            adr_createdat: TimezoneConverter.toIsoStringInTimezone(address.adr_createdat, 'America/Buenos_Aires'),
            adr_updatedat: TimezoneConverter.toIsoStringInTimezone(address.adr_updatedat, 'America/Buenos_Aires')
        };
    }

    public async getAddresses(cmp_uuid: string, cus_uuid: string) {
        try {
            const address = await this.addressRepository.getAddresses(cmp_uuid, cus_uuid);
            if (!address) {
                throw new Error('No hay addresses.');
            }
            return address.map(item => this.formatAddress(item));
        } catch (error: any) {
            console.error('Error en getAddresses (use case):', error.message);
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async getAddressesPaginated(cmp_uuid: string, cus_uuid: string, pagination: PaginationOptions) {
        try {
            const { rows, total } = await this.addressRepository.getAddressesPaginated(cmp_uuid, cus_uuid, pagination);
            return {
                rows: rows.map(item => this.formatAddress(item)),
                total
            };
        } catch (error: any) {
            console.error('Error en getAddressesPaginated (use case):', error.message);
            throw error;
        }
    }

    public async getDetailAddress(cmp_uuid: string, cus_uuid: string, adr_uuid: string) {
        try {
            const address = await this.addressRepository.findAddressById(cmp_uuid, cus_uuid, adr_uuid);
            if (!address) {
                throw new Error(`No hay address con el Id: ${cmp_uuid}, ${cus_uuid}, ${adr_uuid}`);
            }
            return {
                cmp_uuid: address.cmp_uuid,
                cus_uuid: address.cus_uuid,
                cus: address.cus,
                adr_uuid: address.adr_uuid,
                adr_address: address.adr_address,
                adr_lat: address.adr_lat,
                adr_lng: address.adr_lng,
                adr_city: address.adr_city,
                adr_province: address.adr_province,
                adr_postalcode: address.adr_postalcode,
                adr_dimensions: address.adr_dimensions,
                subp_uuid: address.subp_uuid,
                subp: address.subp,
                adr_active: address.adr_active,
                adr_createdat: TimezoneConverter.toIsoStringInTimezone(address.adr_createdat, 'America/Buenos_Aires'),
                adr_updatedat: TimezoneConverter.toIsoStringInTimezone(address.adr_updatedat, 'America/Buenos_Aires')
            };
        } catch (error: any) {
            console.error('Error en getDetailAddress (use case):', error.message);
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async createAddress({ cmp_uuid, adr_uuid, cus_uuid, adr_address, adr_lat, adr_lng, adr_city, adr_province, adr_postalcode, adr_dimensions, subp_uuid, adr_active }: { cmp_uuid: string, adr_uuid: string, cus_uuid: string, adr_address: string, adr_lat: number, adr_lng: number, adr_city: string, adr_province: string, adr_postalcode: string, adr_dimensions: string, subp_uuid: string, adr_active: boolean }) {
        try {
            const addressValue = new AddressValue({ cmp_uuid, adr_uuid, cus_uuid, adr_address, adr_lat, adr_lng, adr_city, adr_province, adr_postalcode, adr_dimensions, subp_uuid, adr_active });
            const addressCreated = await this.addressRepository.createAddress(addressValue);
            if (!addressCreated) {
                throw new Error(`No se pudo insertar el address.`);
            }
            return {
                cmp_uuid: addressCreated.cmp_uuid,
                cus_uuid: addressCreated.cus_uuid,
                adr_uuid: addressCreated.adr_uuid,
                adr_address: addressCreated.adr_address,
                adr_lat: addressCreated.adr_lat,
                adr_lng: addressCreated.adr_lng,
                adr_city: addressCreated.adr_city,
                adr_province: addressCreated.adr_province,
                adr_postalcode: addressCreated.adr_postalcode,
                adr_dimensions: addressCreated.adr_dimensions,
                subp_uuid: addressCreated.subp_uuid,
                adr_active: addressCreated.adr_active,
                adr_createdat: TimezoneConverter.toIsoStringInTimezone(addressCreated.adr_createdat, 'America/Buenos_Aires'),
                adr_updatedat: TimezoneConverter.toIsoStringInTimezone(addressCreated.adr_updatedat, 'America/Buenos_Aires')
            };
        } catch (error: any) {
            console.error('Error en createAddress (use case):', error.message);
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async updateAddress(cmp_uuid: string, cus_uuid: string, adr_uuid: string, { adr_address, adr_lat, adr_lng, adr_city, adr_province, adr_postalcode, adr_dimensions, subp_uuid, adr_active }: { adr_address: string, adr_lat: number, adr_lng: number, adr_city: string, adr_province: string, adr_postalcode: string, adr_dimensions: string, subp_uuid: string, adr_active: boolean }) {
        try {
            const addressUpdated = await this.addressRepository.updateAddress(cmp_uuid, cus_uuid, adr_uuid, { adr_address, adr_lat, adr_lng, adr_city, adr_province, adr_postalcode, adr_dimensions, subp_uuid, adr_active });
            if (!addressUpdated) {
                throw new Error(`No se pudo actualizar el address.`);
            }
            return {
                cmp_uuid: addressUpdated.cmp_uuid,
                cus_uuid: addressUpdated.cus_uuid,
                adr_uuid: addressUpdated.adr_uuid,
                adr_address: addressUpdated.adr_address,
                adr_lat: addressUpdated.adr_lat,
                adr_lng: addressUpdated.adr_lng,
                adr_city: addressUpdated.adr_city,
                adr_province: addressUpdated.adr_province,
                adr_postalcode: addressUpdated.adr_postalcode,
                adr_dimensions: addressUpdated.adr_dimensions,
                subp_uuid: addressUpdated.subp_uuid,
                adr_active: addressUpdated.adr_active,
                adr_createdat: TimezoneConverter.toIsoStringInTimezone(addressUpdated.adr_createdat, 'America/Buenos_Aires'),
                adr_updatedat: TimezoneConverter.toIsoStringInTimezone(addressUpdated.adr_updatedat, 'America/Buenos_Aires')
            };
        } catch (error: any) {
            console.error('Error en updateAddress (use case):', error.message);
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async deleteAddress(cmp_uuid: string, cus_uuid: string, adr_uuid: string) {
        try {
            const addressDeleted = await this.addressRepository.deleteAddress(cmp_uuid, cus_uuid, adr_uuid);
            if (!addressDeleted) {
                throw new Error(`No se pudo eliminar el address.`);
            }
            return {
                cmp_uuid: addressDeleted.cmp_uuid,
                cus_uuid: addressDeleted.cus_uuid,
                adr_uuid: addressDeleted.adr_uuid,
                adr_address: addressDeleted.adr_address,
                adr_lat: addressDeleted.adr_lat,
                adr_lng: addressDeleted.adr_lng,
                adr_city: addressDeleted.adr_city,
                adr_province: addressDeleted.adr_province,
                adr_postalcode: addressDeleted.adr_postalcode,
                adr_dimensions: addressDeleted.adr_dimensions,
                subp_uuid: addressDeleted.subp_uuid,
                adr_active: addressDeleted.adr_active,
                adr_createdat: TimezoneConverter.toIsoStringInTimezone(addressDeleted.adr_createdat, 'America/Buenos_Aires'),
                adr_updatedat: TimezoneConverter.toIsoStringInTimezone(addressDeleted.adr_updatedat, 'America/Buenos_Aires')
            };;
        } catch (error: any) {
            console.error('Error en deleteAddress (use case):', error.message);
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async findAddressByName(cmp_uuid: string, cus_uuid: string, adr_address: string, excludeUuid?: string) {
        try {
            const address = await this.addressRepository.findAddressByName(cmp_uuid, cus_uuid, adr_address, excludeUuid)
            if (address) {
                throw new Error(`Ya existe un address con el nombre ${adr_address}.`);
            }
            return address
        } catch (error: any) {
            console.error('Error en findAddressByName (use case):', error.message);
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async getAddressesWithClient(cmp_uuid: string, rou_uuid: string) {
        try {
            const address = await this.addressRepository.getAddressesWithClient(cmp_uuid, rou_uuid);
            if (!address) {
                throw new Error('No hay addresses.');
            }
            return address.map(item => this.formatAddressWithClient(item));
        } catch (error: any) {
            console.error('Error en getAddressesWithClient (use case):', error.message);
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async getAddressesWithClientPaginated(cmp_uuid: string, rou_uuid: string, pagination: PaginationOptions) {
        try {
            const { rows, total } = await this.addressRepository.getAddressesWithClientPaginated(cmp_uuid, rou_uuid, pagination);
            return {
                rows: rows.map(item => this.formatAddressWithClient(item)),
                total
            };
        } catch (error: any) {
            console.error('Error en getAddressesWithClientPaginated (use case):', error.message);
            throw error;
        }
    }

}