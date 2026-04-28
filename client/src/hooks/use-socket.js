import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

/**
 * Custom hook for Socket.io connection
 * @param {string} [url] - Server URL (defaults to env VITE_API_URL)
 * @returns {{ socket: import('socket.io-client').Socket | null, isConnected: boolean, emit: Function }}
 */
export function useSocket(url) {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const serverUrl = url || import.meta.env.VITE_API_URL || 'http://localhost:5000';

    // Initialize socket connection
    const socket = io(serverUrl, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
      setIsConnected(true);
    });

    socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      setIsConnected(false);
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error.message);
      setIsConnected(false);
    });

    return () => {
      socket.disconnect();
    };
  }, [url]);

  /**
   * Emit an event to the server
   * @param {string} event - Event name
   * @param {any} data - Data to send
   * @param {Function} [callback] - Acknowledgement callback
   */
  const emit = useCallback((event, data, callback) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit(event, data, callback);
    } else {
      console.warn('Socket not connected');
    }
  }, []);

  return { socket: socketRef.current, isConnected, emit };
}

export default useSocket;