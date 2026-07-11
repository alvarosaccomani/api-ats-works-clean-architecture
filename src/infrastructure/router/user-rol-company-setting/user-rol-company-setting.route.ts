import { Express } from "express";
import { SequelizeRepository as SequelizeUserRolCompanySettingRepository } from "../../repository/user-rol-company-setting/sequelize-user-rol-company-setting.repository";
import { UserRolCompanySettingUseCase } from "../../../application/user-rol-company-setting/user-rol-company-setting-use-case";
import { UserRolCompanySettingController } from "../../controller/user-rol-company-setting/user-rol-company-setting.controller";
import SocketAdapter from "../../services/socketAdapter";
import { authMiddleware } from "../../middleware/auth.middleware";

function configureUserRolCompanySettingRoutes(app: Express, socketAdapter: SocketAdapter) {
    const repository = new SequelizeUserRolCompanySettingRepository();
    const useCase = new UserRolCompanySettingUseCase(repository);
    const controller = new UserRolCompanySettingController(useCase, socketAdapter);
    
    app.get(`/${process.env.BASE_URL_API}/user-roles-companies-settings/:cmp_uuid/:usr_uuid/:rol_uuid/:filter?/:page?/:perPage?`, controller.getAllCtrl);
    app.get(`/${process.env.BASE_URL_API}/user-roles-company-setting/:cmp_uuid/:usr_uuid/:rol_uuid/:usrrolcmpset_uuid`, controller.getCtrl);
    app.post(`/${process.env.BASE_URL_API}/user-roles-company-setting`, authMiddleware, controller.insertCtrl);
    app.put(`/${process.env.BASE_URL_API}/user-roles-company-setting/:cmp_uuid/:usr_uuid/:rol_uuid/:usrrolcmpset_uuid`, authMiddleware, controller.updateCtrl);
    app.delete(`/${process.env.BASE_URL_API}/user-roles-company-setting/:cmp_uuid/:usr_uuid/:rol_uuid/:usrrolcmpset_uuid`, authMiddleware, controller.deleteCtrl);
}

export default configureUserRolCompanySettingRoutes;
