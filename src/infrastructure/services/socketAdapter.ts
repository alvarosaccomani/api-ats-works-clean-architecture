import { logger } from "../utils/logger";
import { Server, Socket } from 'socket.io';

class SocketAdapter {
  private io: Server;

  constructor(server: Server) {
    this.io = server;
  }

  onConnection(callback: (socket: Socket) => void) {
    this.io.on('connection', (socket: Socket) => {
      callback(socket);
    });
  }

  emitEvent(eventName: string, data: any, cmpUuid?: string) {
    const targetCmp = cmpUuid || data?.cmp_uuid || data?.work?.cmp_uuid || data?.customer?.cmp_uuid;
    if (typeof targetCmp !== 'string' || targetCmp.trim().length === 0) {
      logger.warn(`[SocketAdapter] Skipping event "${eventName}": missing cmp_uuid for tenant room isolation.`);
      return;
    }

    this.io.to(`company:${targetCmp.trim()}`).emit(eventName, data);
  }

}

export default SocketAdapter;