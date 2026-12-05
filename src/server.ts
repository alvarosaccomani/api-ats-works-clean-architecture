import express from 'express';
import bodyParser from 'body-parser';
import cors from "cors";
import { createServer } from 'http';
import initSocket from "./infrastructure/sockets/socketInit";
import configureSocketsEvents from "./infrastructure/sockets";
import configureExpressRoutes from "./infrastructure/router";
import { setupSwagger } from "./infrastructure/docs/swagger";
import { getAllowedOrigins, getBaseUrlApi } from "./infrastructure/config/security.config";
import { globalAuthMiddleware } from "./infrastructure/middleware/auth.middleware";
import { tenantBodyMiddleware, tenantParamMiddleware } from "./infrastructure/middleware/tenant.middleware";
import "./infrastructure/model/associations";


class Server {
    private app;
    private httpServer;
    private socketAdapter;


    constructor() {
        this.app = express();
        this.httpServer = createServer(this.app);
        this.socketAdapter = initSocket(this.httpServer);
        this.config();
        this.swaggerConfig();
        this.securityConfig();
        this.socketConfig();
        this.routerConfig();
    }

    private config() {
        const allowedOrigins = getAllowedOrigins();
        this.app.use(bodyParser.urlencoded({ extended: true }));
        this.app.use(bodyParser.json({ limit: '20mb' })); // 100kb default
        this.app.use(cors({
            origin: (origin, callback) => {
                if (!origin || allowedOrigins.includes(origin)) {
                    return callback(null, true);
                }
                return callback(new Error(`Origen no permitido por CORS: ${origin}`));
            },
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
            allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization'],
        }));
    }

    private securityConfig() {
        const baseUrlApi = getBaseUrlApi();
        this.app.use(`/${baseUrlApi}`, globalAuthMiddleware);
        this.app.use(`/${baseUrlApi}`, tenantBodyMiddleware);
        this.app.param('cmp_uuid', tenantParamMiddleware);
    }

    private socketConfig() {
        configureSocketsEvents(this.socketAdapter);
    }

    private routerConfig() {
        configureExpressRoutes(this.app, this.socketAdapter);
    }

    private swaggerConfig() {
        setupSwagger(this.app);
    }

    public start = (port: number) => {
        return new Promise((resolve, reject) => {
            this.httpServer.listen(port, () => {
                resolve(port);
            }).on('error', (err: Object) => reject(err));
        });
    }
}

export default Server;