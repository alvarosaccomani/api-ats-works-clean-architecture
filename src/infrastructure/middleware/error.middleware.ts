import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../domain/shared/app-error';
import { logger } from '../utils/logger';

export const errorMiddleware = (
    err: Error,
    req: Request,
    res: Response,
    _next: NextFunction
): void => {
    const isProduction = process.env.NODE_ENV === 'production';

    if (err instanceof AppError) {
        logger.error('Operational error', {
            method: req.method,
            path: req.originalUrl,
            statusCode: err.statusCode,
            message: err.message,
        });

        res.status(err.statusCode).json({
            success: false,
            message: err.message,
        });
        return;
    }

    logger.error('Unhandled error', {
        method: req.method,
        path: req.originalUrl,
        message: err?.message || 'Error interno del servidor',
        stack: isProduction ? undefined : err?.stack,
    });

    res.status(500).json({
        success: false,
        message: isProduction ? 'Error interno del servidor' : (err?.message || 'Error interno del servidor'),
    });
};
