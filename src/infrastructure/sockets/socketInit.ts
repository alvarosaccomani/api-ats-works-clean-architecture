import { logger } from "../utils/logger";
import { Server } from "http";
import { Server as SocketServer, Socket } from 'socket.io';
import SocketAdapter from '../services/socketAdapter';
import { getAllowedOrigins, getJwtSecret } from '../config/security.config';
import { AuthService } from '../services/auth-service.service';
import { hasCompanyAccess } from '../middleware/tenant.middleware';

interface JoinCompanyAck {
  ok: boolean;
  error?: string;
}

function extractSocketToken(socket: Socket): string | null {
  const authToken = socket.handshake.auth?.token;
  if (typeof authToken === 'string' && authToken.trim().length > 0) {
    return authToken.startsWith('Bearer ') ? authToken.slice(7).trim() : authToken.trim();
  }

  const authHeader = socket.handshake.headers?.authorization;
  if (typeof authHeader === 'string' && authHeader.trim().length > 0) {
    const parts = authHeader.trim().split(' ');
    if (parts.length === 2 && parts[0] === 'Bearer' && parts[1]) {
      return parts[1].trim();
    }
  }

  return null;
}

async function joinAuthorizedCompanyRoom(
  socket: Socket,
  cmpUuid: unknown,
  isStale: () => boolean
): Promise<JoinCompanyAck> {
  if (typeof cmpUuid !== 'string' || cmpUuid.trim().length === 0) {
    return { ok: false, error: 'cmp_uuid inválido.' };
  }

  const normalizedCmpUuid = cmpUuid.trim();
  const usrUuid = socket.data?.usr_uuid;

  if (!usrUuid || typeof usrUuid !== 'string') {
    return { ok: false, error: 'Unauthorized' };
  }

  const allowed = await hasCompanyAccess(usrUuid, normalizedCmpUuid);
  if (isStale()) {
    return { ok: false, error: 'Solicitud reemplazada por una actualización más reciente.' };
  }

  if (!allowed) {
    return { ok: false, error: 'No tiene permisos para suscribirse a esta empresa.' };
  }

  const roomsToLeave = Array.from(socket.rooms).filter(
    (room) => room.startsWith('company:') && room !== `company:${normalizedCmpUuid}`
  );
  for (const room of roomsToLeave) {
    if (isStale()) {
      return { ok: false, error: 'Solicitud reemplazada por una actualización más reciente.' };
    }
    await socket.leave(room);
  }

  if (isStale()) {
    return { ok: false, error: 'Solicitud reemplazada por una actualización más reciente.' };
  }

  await socket.join(`company:${normalizedCmpUuid}`);

  if (isStale()) {
    await socket.leave(`company:${normalizedCmpUuid}`);
    return { ok: false, error: 'Solicitud reemplazada por una actualización más reciente.' };
  }

  return { ok: true };
}

function initSocket(server: Server): SocketAdapter {
  const allowedOrigins = getAllowedOrigins();
  const io = new SocketServer(server, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`Origen no permitido por CORS: ${origin}`));
      },
      credentials: true,
      methods: ["GET", "POST"]
    }
  });

  io.use(async (socket, next) => {
    try {
      const token = extractSocketToken(socket);
      if (!token) {
        return next(new Error('Unauthorized'));
      }

      const authService = new AuthService(getJwtSecret());
      const decoded = authService.verifyToken(token);
      const usrUuid = decoded?.sub || decoded?.usr_uuid;

      if (!usrUuid || typeof usrUuid !== 'string') {
        return next(new Error('Unauthorized'));
      }

      socket.data.user = {
        ...decoded,
        usr_uuid: usrUuid,
      };
      socket.data.usr_uuid = usrUuid;

      const rawInitialCmp = socket.handshake.auth?.cmp_uuid;
      if (typeof rawInitialCmp === 'string' && rawInitialCmp.trim().length > 0) {
        const normalizedInitialCmp = rawInitialCmp.trim();
        const allowed = await hasCompanyAccess(usrUuid, normalizedInitialCmp);
        if (allowed) {
          socket.data.initialCmpUuid = normalizedInitialCmp;
        }
      }

      return next();
    } catch {
      return next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket: Socket) => {
    let joinSeq = 0;

    socket.on('join-company', async (cmpUuid: string, ack?: (res: JoinCompanyAck) => void) => {
      const seq = ++joinSeq;
      try {
        const result = await joinAuthorizedCompanyRoom(socket, cmpUuid, () => seq !== joinSeq);
        if (typeof ack === 'function') {
          ack(result);
        }
      } catch (error: any) {
        logger.error('Error en join-company:', error.message);
        if (typeof ack === 'function') {
          ack({ ok: false, error: 'Error al validar acceso a la empresa.' });
        }
      }
    });

    const initialCmpUuid = socket.data?.initialCmpUuid;
    if (typeof initialCmpUuid === 'string' && initialCmpUuid.length > 0 && joinSeq === 0) {
      socket.join(`company:${initialCmpUuid}`);
    }
  });

  return new SocketAdapter(io);
}

export default initSocket;