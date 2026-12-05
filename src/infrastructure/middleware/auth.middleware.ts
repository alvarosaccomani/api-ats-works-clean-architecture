import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth-service.service';
import { getJwtSecret, isSwaggerEnabled } from '../config/security.config';

interface PublicRoute {
  method: string;
  path: string;
}

const PUBLIC_ROUTES: readonly PublicRoute[] = [
  { method: 'POST', path: '/login' },
  { method: 'POST', path: '/register' },
  { method: 'POST', path: '/confirm-account' },
  { method: 'POST', path: '/forgot-password' },
  { method: 'POST', path: '/reset-password' },
  { method: 'POST', path: '/auth/sso/verify' },
  { method: 'GET', path: '/auth/sso/config' },
  { method: 'POST', path: '/auth/sso/log-auth' },
];

function isPublicApiRequest(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (method === 'OPTIONS') {
    return true;
  }

  if (req.path.includes('..')) {
    return false;
  }

  const normalizedPath = req.path.replace(/\/+$/, '') || '/';

  if (PUBLIC_ROUTES.some((route) => route.method === method && route.path === normalizedPath)) {
    return true;
  }

  if (
    isSwaggerEnabled() &&
    method === 'GET' &&
    (normalizedPath === '/api-docs' || normalizedPath === '/api-docs.json')
  ) {
    return true;
  }

  return false;
}

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  if ((req as any).user?.usr_uuid) {
    return next();
  }

  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: 'Token de autorización no provisto.',
      error: 'Debe incluir la cabecera Authorization con el formato: Bearer <token>',
    });
  }

  const parts = authHeader.split(' ');

  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({
      success: false,
      message: 'Formato de token inválido.',
      error: 'El token debe tener el formato: Bearer <token>',
    });
  }

  const token = parts[1];

  try {
    const authService = new AuthService(getJwtSecret());
    const decoded = authService.verifyToken(token);
    const usr_uuid = decoded?.sub || decoded?.usr_uuid;

    if (!usr_uuid || typeof usr_uuid !== 'string') {
      return res.status(401).json({
        success: false,
        message: 'Token inválido.',
        error: 'El token no contiene un identificador de usuario válido.',
      });
    }

    (req as any).user = {
      ...decoded,
      usr_uuid,
    };

    return next();
  } catch (error: any) {
    return res.status(401).json({
      success: false,
      message: 'Token inválido o expirado.',
      error: error.message,
    });
  }
};

export const globalAuthMiddleware = (req: Request, res: Response, next: NextFunction) => {
  if (isPublicApiRequest(req)) {
    return next();
  }

  return authMiddleware(req, res, next);
};
