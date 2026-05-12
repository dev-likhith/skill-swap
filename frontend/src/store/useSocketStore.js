import { create } from 'zustand';
import { io } from 'socket.io-client';
import { useAuthStore } from './useAuthStore';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const useSocketStore = create((set, get) => ({
  socket: null,
  onlineUsers: [],
  unreadCount: 0,

  // Connect socket when user logs in
  connect: () => {
    const { user } = useAuthStore.getState();
    if (!user || get().socket?.connected) return;

    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
      socket.emit('user_online', user._id);
    });

    socket.on('online_users', (users) => {
      set({ onlineUsers: users });
    });

    socket.on('new_message_notification', () => {
      set((state) => ({ unreadCount: state.unreadCount + 1 }));
    });

    set({ socket });
  },

  // Disconnect socket on logout
  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, onlineUsers: [], unreadCount: 0 });
    }
  },

  // Reset unread count when chat is opened
  clearUnread: () => set({ unreadCount: 0 }),

  // Check if a user is online
  isUserOnline: (userId) => {
    return get().onlineUsers.includes(userId);
  },
}));
