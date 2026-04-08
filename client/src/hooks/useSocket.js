import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

export default function useSocket(token) {
  const socketRef = useRef(null);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    if (!token) return undefined;

    const socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:4000', {
      auth: { token },
      transports: ['websocket'],
    });

    socketRef.current = socket;

    const handlers = {
      'message-received': (message) => setEvents((prev) => [...prev, { type: 'message', payload: message }]),
      'message-updated': (message) => setEvents((prev) => [...prev, { type: 'edit', payload: message }]),
      'message-deleted': (message) => setEvents((prev) => [...prev, { type: 'delete', payload: message }]),
      typing: (payload) => setEvents((prev) => [...prev, { type: 'typing', payload }]),
      'message-read': (payload) => setEvents((prev) => [...prev, { type: 'read', payload }]),
      'user-status-changed': (payload) => setEvents((prev) => [...prev, { type: 'status', payload }]),
    };

    Object.entries(handlers).forEach(([event, handler]) => socket.on(event, handler));

    return () => {
      Object.keys(handlers).forEach((event) => socket.off(event, handlers[event]));
      socket.disconnect();
    };
  }, [token]);

  const emit = (event, data) => {
    if (socketRef.current) socketRef.current.emit(event, data);
  };

  return { socket: socketRef.current, emit, events };
}
