import { io, Socket } from 'socket.io-client';
import { useConnectionStore } from '../stores/useConnectionStore';

const WS_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace('/api/v1', '')
  : import.meta.env.PROD && window.location.protocol !== 'file:'
    ? ''
    : 'http://localhost:3000';

let socket: Socket | null = null;

export function connectRealtime(params: { branchId?: string; doctorId?: string; department?: string }) {
  if (socket?.connected) return socket;
  socket = io(`${WS_URL}/realtime`, { transports: ['websocket'] });

  socket.on('connect', () => {
    useConnectionStore.getState().setWsConnected(true);
    socket?.emit('join', params);
  });

  socket.on('disconnect', () => {
    useConnectionStore.getState().setWsConnected(false);
  });

  return socket;
}

export function getRealtimeSocket() {
  return socket;
}

export function disconnectRealtime() {
  socket?.disconnect();
  socket = null;
}

