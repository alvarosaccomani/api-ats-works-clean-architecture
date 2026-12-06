import { logger } from "../../utils/logger";
import moment from "moment-timezone";
import { Op, QueryTypes } from "sequelize";
import { DashboardEntity } from "../../../domain/dashboard/dashboard.entity";
import { DashboardAnalyticsWindow, DashboardRepository } from "../../../domain/dashboard/dashboard.repository";
import { sequelize } from "../../db/sequelize";
import { SequelizeCompany } from "../../model/company/company.model";
import { SequelizeUser } from "../../model/user/user.model";
import { SequelizeItem } from "../../model/item/item.model";
import { SequelizeModelItem } from "../../model/model-item/model-item.model";
import { SequelizeWork } from "../../model/work/work.model";
import { SequelizeCustomer } from "../../model/customer/customer.model";
import { SequelizeWorkState } from "../../model/work-state/work-state.model";
import { SequelizeWorkHistory } from "../../model/work-history/work-history.model";
import { SequelizeUserRolCompany } from "../../model/user-rol-company/user-rol-company.model";
import { SequelizeRol } from "../../model/rol/rol.model";

const ANALYTICS_TIMEZONE = "America/Argentina/Buenos_Aires";
const DEFAULT_ANALYTICS_WINDOW_DAYS = 30;
const DEFAULT_TRENDS_WINDOW_DAYS = 15;
const MAX_ANALYTICS_WINDOW_DAYS = 365;
const RECENT_ACTIVITY_LIMIT = 10;

interface WorkStateRow {
    name: string;
    value: number | string;
}

interface WorkTrendRow {
    date: string;
    count: number | string;
}

interface DynamicMetricRow {
    key: string;
    name: string;
    metricCode: string;
    value: number | string;
}

export class SequelizeRepository implements DashboardRepository {
    private parseAnalyticsDate(input: Date | string | undefined): moment.Moment | null {
        if (!input) {
            return null;
        }
        if (input instanceof Date) {
            const parsedDate = moment(input).tz(ANALYTICS_TIMEZONE);
            return parsedDate.isValid() ? parsedDate : null;
        }
        const trimmed = input.trim();
        if (!trimmed) {
            return null;
        }
        // Parse date-only YYYY-MM-DD strings directly in ANALYTICS_TIMEZONE to avoid UTC midnight day-shift
        const dateOnly = moment.tz(trimmed, "YYYY-MM-DD", true, ANALYTICS_TIMEZONE);
        if (dateOnly.isValid()) {
            return dateOnly;
        }
        const parsed = moment.tz(trimmed, ANALYTICS_TIMEZONE);
        return parsed.isValid() ? parsed : null;
    }

    private resolveAnalyticsWindows(window?: DashboardAnalyticsWindow) {
        const nowTz = moment().tz(ANALYTICS_TIMEZONE);
        const parsedEnd = this.parseAnalyticsDate(window?.endDate);
        const endMoment = parsedEnd
            ? parsedEnd.clone().endOf("day")
            : nowTz.clone().endOf("day");

        let analyticsStartMoment: moment.Moment;
        let trendsStartMoment: moment.Moment;

        const parsedStart = this.parseAnalyticsDate(window?.startDate);
        if (parsedStart) {
            let requestedStart = parsedStart.clone().startOf("day");
            if (requestedStart.isAfter(endMoment)) {
                requestedStart = endMoment.clone().startOf("day");
            }
            const spanDays = endMoment.diff(requestedStart, "days") + 1;
            if (spanDays > MAX_ANALYTICS_WINDOW_DAYS) {
                requestedStart = endMoment
                    .clone()
                    .subtract(MAX_ANALYTICS_WINDOW_DAYS - 1, "days")
                    .startOf("day");
            }
            analyticsStartMoment = requestedStart;
            trendsStartMoment = requestedStart.clone();
        } else {
            analyticsStartMoment = endMoment
                .clone()
                .subtract(DEFAULT_ANALYTICS_WINDOW_DAYS - 1, "days")
                .startOf("day");
            trendsStartMoment = endMoment
                .clone()
                .subtract(DEFAULT_TRENDS_WINDOW_DAYS - 1, "days")
                .startOf("day");
        }

        const trendDates: string[] = [];
        const cursor = trendsStartMoment.clone();
        while (cursor.isSameOrBefore(endMoment, "day") && trendDates.length < MAX_ANALYTICS_WINDOW_DAYS) {
            trendDates.push(cursor.format("YYYY-MM-DD"));
            cursor.add(1, "day");
        }

        return {
            analyticsStart: analyticsStartMoment.toDate(),
            trendsStart: trendsStartMoment.toDate(),
            windowEnd: endMoment.toDate(),
            trendDates,
        };
    }

    async getDashboards(cmp_uuid: string): Promise<DashboardEntity | null> {
        try {
            const nonAdminRoleInclude = [
                {
                    model: SequelizeRol,
                    as: "rol",
                    where: {
                        rol_name: {
                            [Op.notLike]: "%Admin%",
                        },
                    },
                },
            ];

            const [
                companiesCount,
                usersCount,
                itemsCount,
                modelsItemsCount,
                worksCount,
                customersCount,
            ] = !cmp_uuid
                ? await Promise.all([
                    SequelizeCompany.count(),
                    SequelizeUserRolCompany.count({ where: {}, include: nonAdminRoleInclude }),
                    SequelizeItem.count(),
                    SequelizeModelItem.count(),
                    SequelizeWork.count(),
                    SequelizeCustomer.count({ where: { cus_active: true } }),
                ])
                : await Promise.all([
                    SequelizeCompany.count({ where: { cmp_uuid } }),
                    SequelizeUserRolCompany.count({ where: { cmp_uuid }, include: nonAdminRoleInclude }),
                    SequelizeItem.count(),
                    SequelizeModelItem.count({ where: { cmp_uuid } }),
                    SequelizeWork.count({ where: { cmp_uuid } }),
                    SequelizeCustomer.count({ where: { cmp_uuid, cus_active: true } }),
                ]);

            return {
                cmp_uuid,
                companiesCount: companiesCount.toString(),
                usersCount: usersCount.toString(),
                itemsCount: itemsCount.toString(),
                modelsItemsCount: modelsItemsCount.toString(),
                worksCount: worksCount.toString(),
                customersCount: customersCount.toString(),
            };
        } catch (error: any) {
            logger.error("Error en getDashboards:", error.message);
            throw error;
        }
    }

    async getDashboardAnalytics(cmp_uuid: string, window?: DashboardAnalyticsWindow): Promise<any> {
        try {
            const normalizedCmpUuid = cmp_uuid ?? "";
            const { analyticsStart, trendsStart, windowEnd, trendDates } = this.resolveAnalyticsWindows(window);

            const [stateRows, trendRows, history, metricRows] = await Promise.all([
                // 1. Work counts grouped by state inside bounded SQL window
                sequelize.query<WorkStateRow>(
                    `SELECT
                        COALESCE(ws.wrks_name, 'Sin Estado') AS name,
                        COUNT(*)::int AS value
                    FROM wrk_works w
                    LEFT JOIN wrks_workstates ws
                        ON ws.cmp_uuid = w.cmp_uuid
                       AND ws.wrks_uuid = w.wrks_uuid
                    WHERE (:cmp_uuid = '' OR w.cmp_uuid = :cmp_uuid)
                      AND w.wrk_createdat >= :analyticsStart
                      AND w.wrk_createdat <= :windowEnd
                    GROUP BY COALESCE(ws.wrks_name, 'Sin Estado')
                    ORDER BY value DESC`,
                    {
                        replacements: {
                            cmp_uuid: normalizedCmpUuid,
                            analyticsStart,
                            windowEnd,
                        },
                        type: QueryTypes.SELECT,
                    }
                ),

                // 2. Daily trend counts aggregated in SQL over bounded window (default 15 days)
                sequelize.query<WorkTrendRow>(
                    `SELECT
                        TO_CHAR(w.wrk_createdat AT TIME ZONE :timezone, 'YYYY-MM-DD') AS date,
                        COUNT(*)::int AS count
                    FROM wrk_works w
                    WHERE (:cmp_uuid = '' OR w.cmp_uuid = :cmp_uuid)
                      AND w.wrk_createdat >= :trendsStart
                      AND w.wrk_createdat <= :windowEnd
                    GROUP BY TO_CHAR(w.wrk_createdat AT TIME ZONE :timezone, 'YYYY-MM-DD')
                    ORDER BY date ASC`,
                    {
                        replacements: {
                            cmp_uuid: normalizedCmpUuid,
                            timezone: ANALYTICS_TIMEZONE,
                            trendsStart,
                            windowEnd,
                        },
                        type: QueryTypes.SELECT,
                    }
                ),

                // 3. Recent activity bounded by SQL ORDER BY DESC LIMIT 10
                SequelizeWorkHistory.findAll({
                    where: normalizedCmpUuid ? { cmp_uuid: normalizedCmpUuid } : {},
                    limit: RECENT_ACTIVITY_LIMIT,
                    order: [["wrkh_createdat", "DESC"]],
                    include: [
                        {
                            model: SequelizeWork,
                            as: "wrk",
                            attributes: ["wrk_description", "wrk_customer"],
                        },
                        {
                            model: SequelizeWorkState,
                            as: "wrks",
                            attributes: ["wrks_name", "wrks_bkcolor", "wrks_frcolor"],
                        },
                        {
                            model: SequelizeUser,
                            as: "usr",
                            attributes: ["usr_name", "usr_surname", "usr_nick"],
                        },
                    ],
                }),

                // 4. Dynamic metrics aggregated directly in PostgreSQL (SUM/AVG/COUNT/MIN/MAX)
                sequelize.query<DynamicMetricRow>(
                    `SELECT
                        COALESCE(wd.wrkd_key, 'key') AS key,
                        MAX(COALESCE(wd.wrkd_name, wd.wrkd_key, 'key')) AS name,
                        mt.mety_cod AS "metricCode",
                        CASE mt.mety_cod
                            WHEN 'SUM' THEN COALESCE(
                                SUM(
                                    CASE
                                        WHEN COALESCE(NULLIF(TRIM(wd.wrkd_value), ''), '0') ~ '^[+-]?([0-9]+(\\.[0-9]*)?|\\.[0-9]+)$'
                                        THEN COALESCE(NULLIF(TRIM(wd.wrkd_value), ''), '0')::double precision
                                    END
                                ),
                                0
                            )
                            WHEN 'AVG' THEN ROUND(
                                COALESCE(
                                    AVG(
                                        CASE
                                            WHEN COALESCE(NULLIF(TRIM(wd.wrkd_value), ''), '0') ~ '^[+-]?([0-9]+(\\.[0-9]*)?|\\.[0-9]+)$'
                                            THEN COALESCE(NULLIF(TRIM(wd.wrkd_value), ''), '0')::double precision
                                        END
                                    ),
                                    0
                                )::numeric,
                                2
                            )::double precision
                            WHEN 'COUNT' THEN COUNT(
                                CASE
                                    WHEN COALESCE(NULLIF(TRIM(wd.wrkd_value), ''), '0') ~ '^[+-]?([0-9]+(\\.[0-9]*)?|\\.[0-9]+)$'
                                    THEN 1
                                END
                            )::double precision
                            WHEN 'MIN' THEN COALESCE(
                                MIN(
                                    CASE
                                        WHEN COALESCE(NULLIF(TRIM(wd.wrkd_value), ''), '0') ~ '^[+-]?([0-9]+(\\.[0-9]*)?|\\.[0-9]+)$'
                                        THEN COALESCE(NULLIF(TRIM(wd.wrkd_value), ''), '0')::double precision
                                    END
                                ),
                                0
                            )
                            WHEN 'MAX' THEN COALESCE(
                                MAX(
                                    CASE
                                        WHEN COALESCE(NULLIF(TRIM(wd.wrkd_value), ''), '0') ~ '^[+-]?([0-9]+(\\.[0-9]*)?|\\.[0-9]+)$'
                                        THEN COALESCE(NULLIF(TRIM(wd.wrkd_value), ''), '0')::double precision
                                    END
                                ),
                                0
                            )
                            ELSE 0
                        END AS value
                    FROM wrkd_worksdetails wd
                    INNER JOIN mety_metricstypes mt
                        ON mt.mety_uuid = wd.wrkd_metrictype
                    WHERE wd.cmp_uuid = :cmp_uuid
                      AND wd.wrkd_isdashboard = true
                      AND wd.wrkd_metrictype IS NOT NULL
                      AND wd.wrkd_createdat >= :analyticsStart
                      AND wd.wrkd_createdat <= :windowEnd
                      AND COALESCE(NULLIF(TRIM(wd.wrkd_value), ''), '0') ~ '^[+-]?([0-9]+(\\.[0-9]*)?|\\.[0-9]+)$'
                    GROUP BY COALESCE(wd.wrkd_key, 'key'), mt.mety_cod
                    ORDER BY key ASC`,
                    {
                        replacements: {
                            cmp_uuid: normalizedCmpUuid,
                            analyticsStart,
                            windowEnd,
                        },
                        type: QueryTypes.SELECT,
                    }
                ),
            ]);

            const workStates = stateRows.map((row) => ({
                name: row.name,
                value: Number(row.value) || 0,
            }));

            const trendCountByDate = new Map<string, number>();
            for (const row of trendRows) {
                trendCountByDate.set(row.date, Number(row.count) || 0);
            }

            const workTrends = trendDates.map((date) => ({
                date,
                count: trendCountByDate.get(date) ?? 0,
            }));

            const recentActivity = history.map((h: any) => ({
                uuid: h.wrkh_uuid,
                workUuid: h.wrk_uuid,
                workDescription: h.wrk?.wrk_description || "Trabajo sin descripción",
                workCustomer: h.wrk?.wrk_customer || "Sin cliente",
                stateName: h.wrks?.wrks_name || "Sin Estado",
                stateBgColor: h.wrks?.wrks_bkcolor || "#ccc",
                stateFrColor: h.wrks?.wrks_frcolor || "#333",
                userFullName:
                    h.usr?.usr_name || h.usr?.usr_surname
                        ? `${h.usr.usr_name || ""} ${h.usr.usr_surname || ""}`.trim()
                        : h.usr?.usr_nick || "Sistema",
                comment: h.wrkh_comment || "",
                createdAt: h.wrkh_createdat,
            }));

            const dynamicMetrics = metricRows.map((row) => ({
                key: row.key,
                name: row.name,
                metricCode: row.metricCode,
                value: Number(row.value) || 0,
            }));

            return {
                workStates,
                workTrends,
                recentActivity,
                dynamicMetrics,
            };
        } catch (error: any) {
            logger.error("Error en getDashboardAnalytics:", error.message);
            throw error;
        }
    }
}
