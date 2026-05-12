import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import connectDB from './config/db.js';
import errorHandler from './middleware/errorHandler.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import requestRoutes from './routes/requestRoutes.js';
import sessionRoutes from './routes/sessionRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import resourceRoutes from './routes/resourceRoutes.js';

// Load env variables
dotenv.config();

// Connect to MongoDB
connectDB();

// Initialize Express
const app = express();
const httpServer = createServer(app);

// Socket.io setup
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// ─── MIDDLEWARE ──────────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Static file serving for uploads
app.use('/uploads', express.static('uploads'));

// ─── API ROUTES ─────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/resources', resourceRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'SkillSwap API is running 🚀' });
});

// ─── SOCKET.IO ──────────────────────────────────────────────
const onlineUsers = new Map();

io.on('connection', (socket) => {
  console.log(`🔌 User connected: ${socket.id}`);

  // User comes online
  socket.on('user_online', (userId) => {
    onlineUsers.set(userId, socket.id);
    io.emit('online_users', Array.from(onlineUsers.keys()));
  });

  // Join a conversation room
  socket.on('join_chat', ({ userId, otherUserId }) => {
    const roomId = [userId, otherUserId].sort().join('_');
    socket.join(roomId);
  });

  // Send message
  socket.on('send_message', (message) => {
    const roomId = [message.sender, message.receiver].sort().join('_');
    io.to(roomId).emit('receive_message', message);

    // Also notify the receiver if they're online
    const receiverSocketId = onlineUsers.get(message.receiver);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit('new_message_notification', message);
    }
  });

  // Typing indicator
  socket.on('typing', ({ userId, otherUserId }) => {
    const roomId = [userId, otherUserId].sort().join('_');
    socket.to(roomId).emit('user_typing', userId);
  });

  socket.on('stop_typing', ({ userId, otherUserId }) => {
    const roomId = [userId, otherUserId].sort().join('_');
    socket.to(roomId).emit('user_stop_typing', userId);
  });

  // User disconnects
  socket.on('disconnect', () => {
    for (const [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) {
        onlineUsers.delete(userId);
        break;
      }
    }
    io.emit('online_users', Array.from(onlineUsers.keys()));
    console.log(`❌ User disconnected: ${socket.id}`);
  });
});

// Make io accessible to routes
app.set('io', io);

// ─── ERROR HANDLER ──────────────────────────────────────────
app.use(errorHandler);

// ─── START SERVER ───────────────────────────────────────────
const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════════╗
  ║                                           ║
  ║   🚀 SkillSwap API Server                ║
  ║   📡 Port: ${PORT}                          ║
  ║   🌍 Env: ${process.env.NODE_ENV || 'development'}                 ║
  ║   💬 Socket.io: Ready                     ║
  ║                                           ║
  ╚═══════════════════════════════════════════╝
  `);
});

export { io };
