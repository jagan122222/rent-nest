import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { token, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [totalUnread, setTotalUnread] = useState(0);

  const refreshUnreadCount = useCallback(async () => {
    if (!localStorage.getItem('rentnest_token')) {
      setTotalUnread(0);
      return;
    }
    try {
      const { data } = await api.get('/messages/unread/summary');
      setTotalUnread(data.totalUnread || 0);
    } catch {
      // Ignore transient errors
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      setConnected(false);
      setTotalUnread(0);
      return;
    }

    const socketUrl = (
      import.meta.env.VITE_SOCKET_URL ||
      import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, '') ||
      'http://localhost:5000'
    ).replace(/\/+$/, '');
    const newSocket = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    newSocket.on('connect', () => {
      setConnected(true);
      refreshUnreadCount();
    });

    newSocket.on('disconnect', () => {
      setConnected(false);
    });

    newSocket.on('unread:update', () => {
      refreshUnreadCount();
    });

    newSocket.on('enquiry:new', () => {
      refreshUnreadCount();
    });

    setSocket(newSocket);
    refreshUnreadCount();

    return () => {
      newSocket.disconnect();
    };
  }, [isAuthenticated, token, refreshUnreadCount]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        connected,
        totalUnread,
        refreshUnreadCount,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used inside SocketProvider');
  return ctx;
};
