export function connectRoom(room, onPlayers, onStatus) {
  const endpoint = new URL('/api/world', location.href);
  endpoint.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  endpoint.searchParams.set('room', room);
  const socket = new WebSocket(endpoint);
  let id;
  let lastSent = -Infinity;
  let position;
  let stopped = false;

  onStatus(`방 ${room} 연결 중…`);
  socket.addEventListener('message', ({ data }) => {
    if (stopped) return;
    let message;
    try {
      message = JSON.parse(data);
    } catch {
      return;
    }
    if (message?.type === 'hello') id = message.id;
    if (id && message?.type === 'presence' && Array.isArray(message.players)) {
      onPlayers(message.players.filter(player => player.id !== id));
      onStatus(`방 ${room} · ${message.players.length}명 접속`);
    }
  });
  socket.addEventListener('close', () => {
    if (stopped) return;
    onPlayers([]);
    onStatus(`방 ${room}에 연결되지 않았어요. 방에서 나갔다 다시 입장해 보세요.`);
  });
  return {
    send(x, z, yaw, time) {
      if (!id || socket.readyState !== WebSocket.OPEN || time - lastSent < 115 ||
          (position && Math.hypot(position.x - x, position.z - z, position.yaw - yaw) < 0.015)) return;
      position = { x, z, yaw };
      lastSent = time;
      socket.send(JSON.stringify({ type: 'move', ...position }));
    },
    close() {
      stopped = true;
      if (socket.readyState < WebSocket.CLOSING) socket.close();
    }
  };
}
