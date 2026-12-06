import { RolRepository } from "../../domain/rol/rol.repository";
import { RolValue } from "../../domain/rol/rol.value";
import { DateConverterPort } from "../../domain/shared/date-converter.port";

export class RolUseCase {
    constructor(
        private readonly rolRepository: RolRepository
    ,
        private readonly dateConverter: DateConverterPort = { toIsoStringInTimezone: (date: Date) => (date ? date.toISOString() : null) }
    ) {
        this.getRoles = this.getRoles.bind(this);
        this.getDetailRol = this.getDetailRol.bind(this);
        this.createRol = this.createRol.bind(this);
        this.updateRol = this.updateRol.bind(this);
        this.deleteRol = this.deleteRol.bind(this);
        this.findRolByName = this.findRolByName.bind(this);
    }

    public async getRoles() {
        try {
            const roles = await this.rolRepository.getRoles();
            if(!roles) {
                throw new Error('No hay roles.');
            }
            return roles.map(rol => ({
                rol_uuid: rol.rol_uuid,
                rol_name: rol.rol_name,
                rol_createdat: this.dateConverter.toIsoStringInTimezone(rol.rol_createdat, 'America/Buenos_Aires'),
                rol_updatedat: this.dateConverter.toIsoStringInTimezone(rol.rol_updatedat, 'America/Buenos_Aires'),
            }));
        } catch (error: any) {
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async getDetailRol(rol_uuid: string) {
        try {
            const rol = await this.rolRepository.findRolById(rol_uuid);
            if(!rol) {
                throw new Error(`No hay rol con el Id: ${rol_uuid}`);
            }
            return {
                rol_uuid: rol.rol_uuid,
                rol_name: rol.rol_name,
                rol_createdat: this.dateConverter.toIsoStringInTimezone(rol.rol_createdat, 'America/Buenos_Aires'),
                rol_updatedat: this.dateConverter.toIsoStringInTimezone(rol.rol_updatedat, 'America/Buenos_Aires'),
            };
        } catch (error: any) {
            throw error; // Propagar el error hacia el controlador
        }
    }
    
    public async createRol({ rol_uuid, rol_name } : { rol_uuid: string, rol_name: string }) {
        try {
            const rolValue = new RolValue({ rol_uuid, rol_name });
            const rolCreated = await this.rolRepository.createRol(rolValue);
            if(!rolCreated) {
                throw new Error(`No se pudo insertar el rol.`);
            }
            return {
                rol_uuid: rolCreated.rol_uuid,
                rol_name: rolCreated.rol_name,
                rol_createdat: this.dateConverter.toIsoStringInTimezone(rolCreated.rol_createdat, 'America/Buenos_Aires'),
                rol_updatedat: this.dateConverter.toIsoStringInTimezone(rolCreated.rol_updatedat, 'America/Buenos_Aires'),
            };
        } catch (error: any) {
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async updateRol(rol_uuid: string, { rol_name } : { rol_name: string }) {
        try {
            const rolUpdated = await this.rolRepository.updateRol(rol_uuid, { rol_name });
            if(!rolUpdated) {
                throw new Error(`No se pudo actualizar el rol.`);
            }
            return {
                rol_uuid: rolUpdated.rol_uuid,
                rol_name: rolUpdated.rol_name,
                rol_createdat: this.dateConverter.toIsoStringInTimezone(rolUpdated.rol_createdat, 'America/Buenos_Aires'),
                rol_updatedat: this.dateConverter.toIsoStringInTimezone(rolUpdated.rol_updatedat, 'America/Buenos_Aires'),
            };
        } catch (error: any) {
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async deleteRol(rol_uuid: string) {
        try {
            const rolDeleted = await this.rolRepository.deleteRol(rol_uuid);
            if(!rolDeleted) {
                throw new Error(`No se pudo eliminar el rol.`);
            }
            return {
                rol_uuid: rolDeleted.rol_uuid,
                rol_name: rolDeleted.rol_name,
                rol_createdat: this.dateConverter.toIsoStringInTimezone(rolDeleted.rol_createdat, 'America/Buenos_Aires'),
                rol_updatedat: this.dateConverter.toIsoStringInTimezone(rolDeleted.rol_updatedat, 'America/Buenos_Aires'),
            };
        } catch (error: any) {
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async findRolByName(rol_name: string, excludeUuid?: string) {
        try {
            const rol = await this.rolRepository.findRolByName(rol_name, excludeUuid)
            if(rol) {
                throw new Error(`Ya existe un rol con el nombre ${rol_name}.`);
            }
            return rol
        } catch (error: any) {
            throw error; // Propagar el error hacia el controlador
        }
    }

}