import { logger } from "../utils/logger";
import { Request, Response, NextFunction } from 'express';
import { SequelizeUserRolCompany } from '../model/user-rol-company/user-rol-company.model';
import { SequelizeRol } from '../model/rol/rol.model';

const PLATFORM_ADMIN_ROLES = new Set(['sysadmin', 'superadmin']);

export async function isPlatformAdmin(usr_uuid: string): Promise<boolean> {
  if (!usr_uuid) {
    return false;
  }

  const memberships = await SequelizeUserRolCompany.findAll({
    where: { usr_uuid },
    attributes: ['rol_uuid'],
    include: [
      {
        as: 'rol',
        model: SequelizeRol,
        attributes: ['rol_name'],
        required: true,
      },
    ],
  });

  return memberships.some((membership) => {
    const rolName = (membership as any).rol?.rol_name;
    return typeof rolName === 'string' && PLATFORM_ADMIN_ROLES.has(rolName.trim().toLowerCase());
  });
}

export async function hasCompanyAccess(usr_uuid: string, cmp_uuid: string): Promise<boolean> {
  if (!usr_uuid || !cmp_uuid) {
    return false;
  }

  const memberships = await SequelizeUserRolCompany.findAll({
    where: { usr_uuid },
    attributes: ['cmp_uuid', 'rol_uuid'],
    include: [
      {
        as: 'rol',
        model: SequelizeRol,
        attributes: ['rol_name'],
        required: false,
      },
    ],
  });

  for (const membership of memberships) {
    if (membership.cmp_uuid === cmp_uuid) {
      return true;
    }

    const rolName = (membership as any).rol?.rol_name;
    if (typeof rolName === 'string' && PLATFORM_ADMIN_ROLES.has(rolName.trim().toLowerCase())) {
      return true;
    }
  }

  return false;
}

async function verifyRequestCompanyAccess(
  req: Request,
  res: Response,
  cmp_uuid: string
): Promise<boolean> {
  const usr_uuid = (req as any).user?.usr_uuid;
  if (!usr_uuid) {
    res.status(401).json({
      success: false,
      message: 'Usuario no autenticado.',
      error: 'Debe autenticarse para acceder a este recurso.',
    });
    return false;
  }

  const verifiedSet: Set<string> = ((req as any).verifiedCmpUuids ??= new Set<string>());
  if (verifiedSet.has(cmp_uuid)) {
    return true;
  }

  const allowed = await hasCompanyAccess(usr_uuid, cmp_uuid);
  if (!allowed) {
    res.status(403).json({
      success: false,
      message: 'Acceso denegado.',
      error: 'No tiene permisos para acceder a los recursos de esta empresa.',
    });
    return false;
  }

  verifiedSet.add(cmp_uuid);
  return true;
}

export const tenantParamMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
  cmp_uuid: string
) => {
  try {
    if (!cmp_uuid || cmp_uuid.trim() === '') {
      return next();
    }

    const normalizedParamCmpUuid = cmp_uuid.trim();

    if (
      req.body &&
      typeof req.body === 'object' &&
      'cmp_uuid' in req.body &&
      req.body.cmp_uuid !== undefined &&
      req.body.cmp_uuid !== null
    ) {
      if (typeof req.body.cmp_uuid !== 'string' || !req.body.cmp_uuid.trim()) {
        return res.status(400).json({
          success: false,
          message: 'cmp_uuid inválido.',
          error: 'El identificador de empresa debe ser una cadena de texto válida.',
        });
      }

      if (req.body.cmp_uuid.trim() !== normalizedParamCmpUuid) {
        return res.status(400).json({
          success: false,
          message: 'cmp_uuid inválido.',
          error: 'El identificador de empresa en el cuerpo no coincide con el parámetro de la ruta.',
        });
      }
    }

    const ok = await verifyRequestCompanyAccess(req, res, normalizedParamCmpUuid);
    if (!ok) {
      return;
    }

    return next();
  } catch (error: any) {
    logger.error('Error en tenantParamMiddleware:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Error al validar permisos de empresa.',
      error: 'No se pudo verificar la pertenencia del usuario a la empresa.',
    });
  }
};

export const tenantBodyMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!(req as any).user?.usr_uuid) {
      return next();
    }

    const method = req.method.toUpperCase();
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      return next();
    }

    const normalizedPath = req.path.replace(/\/+$/, '') || '/';
    if (method === 'POST' && normalizedPath === '/company') {
      return next();
    }

    if (
      req.body &&
      typeof req.body === 'object' &&
      'cmp_uuid' in req.body &&
      req.body.cmp_uuid !== undefined &&
      req.body.cmp_uuid !== null
    ) {
      if (typeof req.body.cmp_uuid !== 'string' || !req.body.cmp_uuid.trim()) {
        return res.status(400).json({
          success: false,
          message: 'cmp_uuid inválido.',
          error: 'El identificador de empresa debe ser una cadena de texto válida.',
        });
      }

      const ok = await verifyRequestCompanyAccess(req, res, req.body.cmp_uuid.trim());
      if (!ok) {
        return;
      }
    }

    return next();
  } catch (error: any) {
    logger.error('Error en tenantBodyMiddleware:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Error al validar permisos de empresa.',
      error: 'No se pudo verificar la pertenencia del usuario a la empresa.',
    });
  }
};

export const requireCompanyMembership = (
  getCompanyUuid: (req: Request) => string | undefined = (req) =>
    req.params.cmp_uuid || req.body?.cmp_uuid
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const cmp_uuid = getCompanyUuid(req)?.trim();
      if (!cmp_uuid) {
        return res.status(400).json({
          success: false,
          message: 'Identificador de empresa requerido.',
          error: 'Debe proporcionar un Id de empresa válido.',
        });
      }

      const ok = await verifyRequestCompanyAccess(req, res, cmp_uuid);
      if (!ok) {
        return;
      }

      return next();
    } catch (error: any) {
      logger.error('Error en requireCompanyMembership:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Error al validar permisos de empresa.',
        error: 'No se pudo verificar la pertenencia del usuario a la empresa.',
      });
    }
  };
};
