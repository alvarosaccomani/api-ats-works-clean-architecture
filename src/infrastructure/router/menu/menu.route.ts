import { timezoneConverter } from "../../utils/TimezoneConverter";
import { Express } from "express";
import { SequelizeRepository as SequelizeMenuRepository } from "../../repository/menu/sequelize-menu.repository";
import { MenuUseCase } from "../../../application/menu/menu-use-case";
import { MenuController } from "../../controller/menu/menu.controller";
import { authMiddleware } from "../../middleware/auth.middleware";

function configureMenuRoutes(app: Express) {
    /*
    *   Iniciar repository
    */
    
    const sequelizeMenuRepository = new SequelizeMenuRepository();
    
    /*
    *   Iniciar casos de uso
    */
    
    const menuUseCase = new MenuUseCase(sequelizeMenuRepository, timezoneConverter);
    
    /*
    *   Iniciar controller
    */
    
    const menuCtrl = new MenuController(menuUseCase);

    /**
     * @swagger
     * /api/menus:
     *   get:
     *     summary: Obtener lista completa de menús
     *     tags: [Menus]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Menús retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/menus`, menuCtrl.getAllCtrl);

    /**
     * @swagger
     * /api/menu-tree:
     *   get:
     *     summary: Obtener estructura jerárquica de menús (árbol)
     *     tags: [Menus]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Árbol de navegación retornado.
     */
    app.get(`/${process.env.BASE_URL_API}/menu-tree`, menuCtrl.getMenuItemsCtrl);

    /**
     * @swagger
     * /api/menu-dashboard:
     *   get:
     *     summary: Obtener accesos y atajos del dashboard
     *     tags: [Menus]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Ítems del dashboard retornados.
     */
    app.get(`/${process.env.BASE_URL_API}/menu-dashboard`, menuCtrl.getDashboardItemsCtrl);

    /**
     * @swagger
     * /api/menu/{mnu_uuid}:
     *   get:
     *     summary: Obtener detalle de ítem de menú por ID
     *     tags: [Menus]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: mnu_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Menú retornado.
     */
    app.get(`/${process.env.BASE_URL_API}/menu/:mnu_uuid`, menuCtrl.getDetailCtrl);

    /**
     * @swagger
     * /api/menu:
     *   post:
     *     summary: Crear nuevo ítem de menú
     *     tags: [Menus]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/MenuEntity'
     *     responses:
     *       200:
     *         description: Menú creado.
     */
    app.post(`/${process.env.BASE_URL_API}/menu`, authMiddleware, menuCtrl.insertCtrl);

    /**
     * @swagger
     * /api/menu/{mnu_uuid}:
     *   put:
     *     summary: Actualizar ítem de menú
     *     tags: [Menus]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: mnu_uuid
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/MenuEntity'
     *     responses:
     *       200:
     *         description: Menú actualizado.
     */
    app.put(`/${process.env.BASE_URL_API}/menu/:mnu_uuid`, authMiddleware, menuCtrl.updateCtrl);

    /**
     * @swagger
     * /api/menu/{mnu_uuid}:
     *   delete:
     *     summary: Eliminar ítem de menú
     *     tags: [Menus]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: mnu_uuid
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Menú eliminado.
     */
    app.delete(`/${process.env.BASE_URL_API}/menu/:mnu_uuid`, authMiddleware, menuCtrl.deleteCtrl);
}

export default configureMenuRoutes;
