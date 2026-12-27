import { io, Socket } from 'socket.io-client';
import { API_BASE_URL } from './riderApi';

let socket: Socket | null = null;

export function getRiderSocket(): Socket {
  if (!socket) {
    socket = io(API_BASE_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });
  }
  return socket;
}
