let io = null;

const initSocket = (server) => {
  const { Server } = require('socket.io');
  io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PATCH'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  io.on('connection', (socket) => {
    console.log(`[Socket.io] Client connected: ${socket.id}`);

    // Join a specific conversation room
    socket.on('join_conversation', (conversationId) => {
      if (conversationId) {
        socket.join(`conversation_${conversationId}`);
        console.log(`[Socket.io] Socket ${socket.id} joined conversation_${conversationId}`);
      }
    });

    // Leave a specific conversation room
    socket.on('leave_conversation', (conversationId) => {
      if (conversationId) {
        socket.leave(`conversation_${conversationId}`);
        console.log(`[Socket.io] Socket ${socket.id} left conversation_${conversationId}`);
      }
    });

    // Join admin support channel
    socket.on('join_admin_support', () => {
      socket.join('admin_support_channel');
      console.log(`[Socket.io] Socket ${socket.id} joined admin_support_channel`);
    });

    // Typing status indicators
    socket.on('typing', ({ conversationId, senderType, senderName }) => {
      socket.to(`conversation_${conversationId}`).emit('user_typing', {
        conversationId,
        senderType,
        senderName,
      });
      if (senderType === 'USER') {
        socket.to('admin_support_channel').emit('user_typing', {
          conversationId,
          senderType,
          senderName,
        });
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.io] Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  return io;
};

module.exports = { initSocket, getIO };
