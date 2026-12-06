import { logger } from "../../utils/logger";
import { Request, Response } from "express";
import { DashboardUseCase } from "../../../application/dashboard/dashboard-use-case";
import SocketAdapter from "../../services/socketAdapter";
import { isPlatformAdmin } from "../../middleware/tenant.middleware";

export class DashboardController {
    constructor(private dashboardUseCase: DashboardUseCase, private socketAdapter: SocketAdapter) {
        this.getAllCtrl = this.getAllCtrl.bind(this);
        this.getAnalyticsCtrl = this.getAnalyticsCtrl.bind(this);
    }

    public async getAllCtrl(req: Request, res: Response) {
        try {
            const rawCmpUuid = req.params.cmp_uuid?.trim();
            const isMissingCmp =
                !rawCmpUuid ||
                rawCmpUuid.toLowerCase() === 'null' ||
                rawCmpUuid.toLowerCase() === 'undefined';

            if (isMissingCmp) {
                const usr_uuid = (req as any).user?.usr_uuid;
                const admin = await isPlatformAdmin(usr_uuid);
                if (!admin) {
                    return res.status(403).json({
                        success: false,
                        message: 'Acceso denegado.',
                        error: 'Acceso denegado: requiere permisos de administrador de plataforma o especificar cmp_uuid.',
                    });
                }
            }

            const cmp_uuid = isMissingCmp ? '' : rawCmpUuid;
            const dashboard = await this.dashboardUseCase.getDashboards(cmp_uuid)
            return res.status(200).send({
                success: true,
                message: 'Dashboard retornado.',
                data: dashboard
            });
        } catch (error: any) {
            logger.error('Error en getAllCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo recuperar los dashboards.',
                error: error.message, // Mensaje claro del error
            });
        }
    }

    public async getAnalyticsCtrl(req: Request, res: Response) {
        try {
            const cmp_uuid = req.params.cmp_uuid;
            const normalizeDateQuery = (val: unknown): string | undefined => {
                if (typeof val !== 'string') return undefined;
                const trimmed = val.trim();
                if (!trimmed || trimmed.toLowerCase() === 'null' || trimmed.toLowerCase() === 'undefined') {
                    return undefined;
                }
                return trimmed;
            };

            const window = {
                startDate: normalizeDateQuery(req.query.startDate),
                endDate: normalizeDateQuery(req.query.endDate),
            };

            const analytics = await this.dashboardUseCase.getDashboardAnalytics(cmp_uuid, window);
            return res.status(200).send({
                success: true,
                message: 'Métricas de dashboard retornadas.',
                data: analytics
            });
        } catch (error: any) {
            logger.error('Error en getAnalyticsCtrl (controller):', error.message);
            return res.status(400).json({
                success: false,
                message: 'No se pudo recuperar los datos de analíticas.',
                error: error.message,
            });
        }
    }
}