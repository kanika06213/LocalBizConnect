import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_jwt_secret';

/**
 * Initialize Socket.io server
 * @param {import('http').Server} server - HTTP server instance
 * @returns {Server} Socket.io server instance
 */
export function initSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // Authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        socket.user = decoded;
      } catch (err) {
        // Anonymous connection allowed
        socket.user = null;
      }
    } else {
      socket.user = null;
    }
    next();
  });

  // Connection handling
  io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    // Join user-specific room if authenticated
    if (socket.user?.id) {
      socket.join(`user:${socket.user.id}`);
      console.log(`User ${socket.user.id} joined room user:${socket.user.id}`);
    }

    // Join vendor-specific room if authenticated
    if (socket.user?.role === 'vendor' && socket.user?.vendorId) {
      socket.join(`vendor:${socket.user.vendorId}`);
      console.log(`Vendor ${socket.user.vendorId} joined room vendor:${socket.user.vendorId}`);
    }

    // Join admin room
    if (socket.user?.role === 'admin') {
      socket.join('admin');
      console.log(`Admin joined room admin`);
    }

    // Handle joining custom rooms
    socket.on('join:room', (room) => {
      socket.join(room);
      console.log(`Socket ${socket.id} joined room: ${room}`);
    });

    // Handle leaving rooms
    socket.on('leave:room', (room) => {
      socket.leave(room);
      console.log(`Socket ${socket.id} left room: ${room}`);
    });

    // Handle disconnect
    socket.on('disconnect', (reason) => {
      console.log(`Client disconnected: ${socket.id}, reason: ${reason}`);
    });

    // Handle ping for connection testing
    socket.on('ping', (callback) => {
      if (callback && typeof callback === 'function') {
        callback({ status: 'pong', timestamp: Date.now() });
      }
    });
  });

  return io;
}

/**
 * Emit event to a specific user by user ID
 * @param {Server} io - Socket.io server instance
 * @param {string} userId - User ID to send to
 * @param {string} event - Event name
 * @param {any} data - Data to send
 */
export function emitToUser(io, userId, event, data) {
  io.to(`user:${userId}`).emit(event, data);
}

/**
 * Emit event to a specific vendor
 * @param {Server} io - Socket.io server instance
 * @param {string} vendorId - Vendor ID to send to
 * @param {string} event - Event name
 * @param {any} data - Data to send
 */
export function emitToVendor(io, vendorId, event, data) {
  io.to(`vendor:${vendorId}`).emit(event, data);
}

/**
 * Emit event to all admins
 * @param {Server} io - Socket.io server instance
 * @param {string} event - Event name
 * @param {any} data - Data to send
 */
export function emitToAdmins(io, event, data) {
  io.to('admin').emit(event, data);
}

/**
 * Emit event to all connected clients
 * @param {Server} io - Socket.io server instance
 * @param {string} event - Event name
 * @param {any} data - Data to send
 */
export function emitToAll(io, event, data) {
  io.emit(event, data);
}