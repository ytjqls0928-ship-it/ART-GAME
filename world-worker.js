import { routeMito } from './mito-server/classroom.js';
export { MitoSchool } from './mito-server/classroom.js';
import { DurableObject } from 'cloudflare:workers';

const roomPattern = /^[a-z0-9-]{1,24}$/;
const roomCapacity = 20;
const moveInterval = 100;
const fullTurn = 2 * Math.PI;

export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/mitochess/')) return routeMito(request, env);
    if (url.pathname !== '/api/world') return new Response('Not found', { status: 404 });
    if (request.method !== 'GET') {
      return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET' } });
    }

    const room = url.searchParams.get('room');
    if (!room || !roomPattern.test(room)) return new Response('Invalid room', { status: 400 });

    const origin = request.headers.get('Origin');
    if (origin !== null && origin !== url.origin) {
      return new Response('Origin forbidden', { status: 403 });
    }
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response('WebSocket upgrade required', { status: 426 });
    }

    return env.GALLERY_ROOMS.getByName(room).fetch(request);
  },
};

export class GalleryRoom extends DurableObject {
  fetch() {
    if (this.ctx.getWebSockets().length >= roomCapacity) {
      return new Response('Room is full', { status: 503 });
    }

    const [client, server] = Object.values(new WebSocketPair());
    const id = crypto.randomUUID();
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ player: { id, x: 0, z: 6.5, yaw: 0 }, lastMove: 0 });
    server.send(JSON.stringify({ type: 'hello', id }));
    this.broadcastPresence();
    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(socket, message) {
    if (typeof message !== 'string' || message.length > 256) return;
    const session = socket.deserializeAttachment();
    const now = Date.now();
    if (now - session.lastMove < moveInterval) return;

    let move;
    try {
      move = JSON.parse(message);
    } catch {
      return;
    }
    if (move?.type !== 'move') return;
    const { x, z, yaw } = move;
    if (!Number.isFinite(x) || x < -9.6 || x > 9.6 ||
        !Number.isFinite(z) || z < -10.5 || z > 9 ||
        !Number.isFinite(yaw)) return;

    const { id } = session.player;
    socket.serializeAttachment({ player: { id, x, z, yaw: yaw % fullTurn }, lastMove: now });
    this.broadcastPresence();
  }

  webSocketClose(socket) {
    this.broadcastPresence(socket);
  }

  webSocketError(socket) {
    if (socket.readyState === WebSocket.OPEN) socket.close(1011, 'Connection error');
    this.broadcastPresence(socket);
  }

  broadcastPresence(disconnected) {
    const sockets = this.ctx.getWebSockets().filter((socket) => (
      socket !== disconnected && socket.readyState === WebSocket.OPEN
    ));
    const players = sockets.map((socket) => socket.deserializeAttachment().player);
    const message = JSON.stringify({ type: 'presence', players });
    for (const socket of sockets) {
      try {
        socket.send(message);
      } catch {
        // A peer may disconnect during fan-out. Its close event refreshes presence.
      }
    }
  }
}
