import { ResourceModuleRepository } from "../../domain/resource-module/resource-module.repository";
import { ResourceModuleValue } from "../../domain/resource-module/resource-module.value";
import { DateConverterPort } from "../../domain/shared/date-converter.port";

export class ResourceModuleUseCase {
    constructor(
        private readonly resourceModuleRepository: ResourceModuleRepository
    ,
        private readonly dateConverter: DateConverterPort = { toIsoStringInTimezone: (date: Date) => (date ? date.toISOString() : null) }
    ) {
        this.getResourceModules = this.getResourceModules.bind(this);
        this.getDetailResourceModule = this.getDetailResourceModule.bind(this);
        this.createResourceModule = this.createResourceModule.bind(this);
        this.updateResourceModule = this.updateResourceModule.bind(this);
        this.deleteResourceModule = this.deleteResourceModule.bind(this);
        this.findResourceModuleByName = this.findResourceModuleByName.bind(this);
    }

    public async getResourceModules(filter?: string) {
        try {
            const resourceModules = await this.resourceModuleRepository.getResourceModules(filter);
            if(!resourceModules) {
                throw new Error('No hay módulos de recurso.');
            }
            return resourceModules.map(resourceModule => ({
                remo_uuid: resourceModule.remo_uuid,
                remo_name: resourceModule.remo_name,
                remo_description: resourceModule.remo_description,
                remo_createdat: this.dateConverter.toIsoStringInTimezone(resourceModule.remo_createdat, 'America/Argentina/Buenos_Aires'),
                remo_updatedat: this.dateConverter.toIsoStringInTimezone(resourceModule.remo_updatedat, 'America/Argentina/Buenos_Aires')
            }));
        } catch (error: any) {
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async getDetailResourceModule(remo_uuid: string) {
        try {
            const resourceModule = await this.resourceModuleRepository.findResourceModuleById(remo_uuid);
            if(!resourceModule) {
                throw new Error(`No hay módulo de recurso con el Id: ${remo_uuid}`);
            }
            return {
                remo_uuid: resourceModule.remo_uuid,
                remo_name: resourceModule.remo_name,
                remo_description: resourceModule.remo_description,
                remo_createdat: this.dateConverter.toIsoStringInTimezone(resourceModule.remo_createdat, 'America/Argentina/Buenos_Aires'),
                remo_updatedat: this.dateConverter.toIsoStringInTimezone(resourceModule.remo_updatedat, 'America/Argentina/Buenos_Aires')
            };
        } catch (error: any) {
            throw error; // Propagar el error hacia el controlador
        }
    }
    
    public async createResourceModule({ remo_uuid, remo_name, remo_description } : { remo_uuid: string, remo_name: string, remo_description: string }) {
        try {
            const resourceModuleValue = new ResourceModuleValue({ remo_uuid, remo_name, remo_description });
            const resourceModuleCreated = await this.resourceModuleRepository.createResourceModule(resourceModuleValue);
            if(!resourceModuleCreated) {
                throw new Error(`No se pudo insertar el módulo de recurso.`);
            }
            return {
                remo_uuid: resourceModuleCreated.remo_uuid,
                remo_name: resourceModuleCreated.remo_name,
                remo_description: resourceModuleCreated.remo_description,
                remo_createdat: this.dateConverter.toIsoStringInTimezone(resourceModuleCreated.remo_createdat, 'America/Argentina/Buenos_Aires'),
                remo_updatedat: this.dateConverter.toIsoStringInTimezone(resourceModuleCreated.remo_updatedat, 'America/Argentina/Buenos_Aires')
            };
        } catch (error: any) {
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async updateResourceModule(remo_uuid: string, { remo_name, remo_description } : { remo_name: string, remo_description: string }) {
        try {
            const resourceModuleUpdated = await this.resourceModuleRepository.updateResourceModule(remo_uuid, { remo_name, remo_description });
            if(!resourceModuleUpdated) {
                throw new Error(`No se pudo actualizar el módulo de recurso.`);
            }
            return {
                remo_uuid: resourceModuleUpdated.remo_uuid,
                remo_name: resourceModuleUpdated.remo_name,
                remo_description: resourceModuleUpdated.remo_description,
                remo_createdat: this.dateConverter.toIsoStringInTimezone(resourceModuleUpdated.remo_createdat, 'America/Argentina/Buenos_Aires'),
                remo_updatedat: this.dateConverter.toIsoStringInTimezone(resourceModuleUpdated.remo_updatedat, 'America/Argentina/Buenos_Aires')
            };
        } catch (error: any) {
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async deleteResourceModule(remo_uuid: string) {
        try {
            const resourceModuleDeleted = await this.resourceModuleRepository.deleteResourceModule(remo_uuid);
            if(!resourceModuleDeleted) {
                throw new Error(`No se pudo eliminar el módulo de recurso.`);
            }
            return {
                remo_uuid: resourceModuleDeleted.remo_uuid,
                remo_name: resourceModuleDeleted.remo_name,
                remo_description: resourceModuleDeleted.remo_description,
                remo_createdat: this.dateConverter.toIsoStringInTimezone(resourceModuleDeleted.remo_createdat, 'America/Argentina/Buenos_Aires'),
                remo_updatedat: this.dateConverter.toIsoStringInTimezone(resourceModuleDeleted.remo_updatedat, 'America/Argentina/Buenos_Aires')
            };
        } catch (error: any) {
            throw error; // Propagar el error hacia el controlador
        }
    }

    public async findResourceModuleByName(remo_name: string, excludeUuid?: string) {
        try {
            const resourceModule = await this.resourceModuleRepository.findResourceModuleByName(remo_name, excludeUuid)
            if(resourceModule) {
                throw new Error(`Ya existe un módulo de recurso con el nombre ${remo_name}.`);
            }
            return resourceModule
        } catch (error: any) {
            throw error; // Propagar el error hacia el controlador
        }
    }

}