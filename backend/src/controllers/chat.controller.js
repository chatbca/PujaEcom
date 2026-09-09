const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { getIO } = require('../socket');

/**
 * Get or initialize conversation for a user or guest
 */
const getUserConversation = async (req, res, next) => {
  try {
    const userId = req.user ? req.user.id : null;
    const guestId = req.query.guestId || req.headers['x-guest-id'] || null;

    if (!userId && !guestId) {
      return next(new AppError('User ID or Guest ID required to retrieve conversation', 400));
    }

    let conversation = null;

    if (userId) {
      // Find active conversation for logged in user
      conversation = await prisma.conversation.findFirst({
        where: {
          userId,
          status: 'ACTIVE',
        },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
            take: 100,
          },
          user: {
            select: { id: true, name: true, email: true, phone: true },
          },
        },
      });

      // If user had a guest conversation with the guestId, link it to the user
      if (!conversation && guestId) {
        const guestConv = await prisma.conversation.findFirst({
          where: { guestId, status: 'ACTIVE' },
        });
        if (guestConv) {
          conversation = await prisma.conversation.update({
            where: { id: guestConv.id },
            data: { userId },
            include: {
              messages: {
                orderBy: { createdAt: 'asc' },
                take: 100,
              },
              user: {
                select: { id: true, name: true, email: true, phone: true },
              },
            },
          });
        }
      }
    } else if (guestId) {
      conversation = await prisma.conversation.findFirst({
        where: {
          guestId,
          status: 'ACTIVE',
        },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
            take: 100,
          },
        },
      });
    }

    // Create a new conversation if none exists
    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          userId: userId || null,
          guestId: userId ? null : guestId,
          guestName: userId ? req.user.name : (req.query.guestName || 'Sacred Guest'),
          status: 'ACTIVE',
        },
        include: {
          messages: true,
          user: userId ? { select: { id: true, name: true, email: true, phone: true } } : false,
        },
      });
    }

    const formattedMessages = (conversation.messages || []).map((m) => ({
      ...m,
      content: m.message,
    }));

    res.status(200).json({
      status: 'success',
      data: {
        conversation: {
          ...conversation,
          messages: formattedMessages,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Get all conversations with filters & search
 */
const getAdminConversations = async (req, res, next) => {
  try {
    const { status, search } = req.query;

    const where = {};
    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { guestName: { contains: q, mode: 'insensitive' } },
        { guestEmail: { contains: q, mode: 'insensitive' } },
        { guestPhone: { contains: q, mode: 'insensitive' } },
        {
          user: {
            OR: [
              { name: { contains: q, mode: 'insensitive' } },
              { email: { contains: q, mode: 'insensitive' } },
              { phone: { contains: q, mode: 'insensitive' } },
            ],
          },
        },
      ];
    }

    const conversations = await prisma.conversation.findMany({
      where,
      orderBy: { lastMessageAt: 'desc' },
      include: {
        user: {
          select: { id: true, name: true, email: true, phone: true, role: true },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1, // latest message preview
        },
      },
    });

    // Calculate total unread by admin
    const totalUnread = conversations.reduce((acc, c) => acc + (c.unreadByAdmin || 0), 0);

    res.status(200).json({
      status: 'success',
      results: conversations.length,
      data: {
        conversations,
        totalUnread,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin / User: Get full message history of a conversation
 */
const getConversationMessages = async (req, res, next) => {
  try {
    const { id } = req.params;

    const conversation = await prisma.conversation.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true, phone: true },
        },
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!conversation) {
      return next(new AppError('Conversation not found', 404));
    }

    const formattedMessages = (conversation.messages || []).map((m) => ({
      ...m,
      content: m.message,
    }));

    res.status(200).json({
      status: 'success',
      data: {
        conversation,
        messages: formattedMessages,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Send a message (User or Admin)
 */
const sendMessage = async (req, res, next) => {
  try {
    const { conversationId, message, content, senderType, guestId, guestName } = req.body;
    const messageText = (message || content || '').trim();

    if (!messageText) {
      return next(new AppError('Message content cannot be empty', 400));
    }

    let conversation = null;

    if (conversationId) {
      conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
      });
    }

    // If no conversationId provided, find or create one
    if (!conversation) {
      const userId = req.user ? req.user.id : null;
      if (userId) {
        conversation = await prisma.conversation.findFirst({
          where: { userId, status: 'ACTIVE' },
        });
      } else if (guestId) {
        conversation = await prisma.conversation.findFirst({
          where: { guestId, status: 'ACTIVE' },
        });
      }

      if (!conversation) {
        conversation = await prisma.conversation.create({
          data: {
            userId: userId || null,
            guestId: userId ? null : (guestId || 'guest_' + Date.now()),
            guestName: userId ? req.user.name : (guestName || 'Sacred Guest'),
            status: 'ACTIVE',
          },
        });
      }
    }

    const senderName = senderType === 'ADMIN'
      ? (req.user ? req.user.name : 'Support Priest')
      : (req.user ? req.user.name : (conversation.guestName || 'Sacred Guest'));

    // Save message to database
    const chatMessage = await prisma.chatMessage.create({
      data: {
        conversationId: conversation.id,
        senderType: senderType || 'USER',
        senderId: req.user ? req.user.id : null,
        senderName,
        message: messageText,
        isRead: false,
      },
    });

    // Update conversation counters & timestamp
    const updatedConversation = await prisma.conversation.update({
      where: { id: conversation.id },
      data: {
        lastMessageAt: new Date(),
        unreadByAdmin: senderType === 'USER' ? { increment: 1 } : undefined,
        unreadByUser: senderType === 'ADMIN' ? { increment: 1 } : undefined,
        status: 'ACTIVE',
      },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
      },
    });

    const formattedMsg = {
      ...chatMessage,
      content: chatMessage.message,
    };

    // Broadcast in real-time via Socket.IO
    const io = getIO();
    if (io) {
      // Send to conversation room
      io.to(`conversation_${conversation.id}`).emit('new_message', formattedMsg);

      // Notify admin dashboard
      io.to('admin_support_channel').emit('conversation_updated', {
        conversationId: conversation.id,
        lastMessage: formattedMsg,
        conversation: updatedConversation,
      });
    }

    res.status(201).json({
      status: 'success',
      data: {
        message: formattedMsg,
        conversation: updatedConversation,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mark messages in conversation as read
 */
const markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const readerType = req.body.readerType || req.body.reader || (req.user && ['ADMIN', 'SUPER_ADMIN'].includes(req.user.role) ? 'ADMIN' : 'USER');

    const data = {};
    if (readerType === 'ADMIN') {
      data.unreadByAdmin = 0;
    } else {
      data.unreadByUser = 0;
    }

    const conversation = await prisma.conversation.update({
      where: { id },
      data,
    });

    // Mark messages as read
    await prisma.chatMessage.updateMany({
      where: {
        conversationId: id,
        senderType: readerType === 'ADMIN' ? 'USER' : 'ADMIN',
        isRead: false,
      },
      data: { isRead: true },
    });

    const io = getIO();
    if (io) {
      io.to(`conversation_${id}`).emit('messages_read', {
        conversationId: id,
        readerType,
      });
      if (readerType === 'ADMIN') {
        io.to('admin_support_channel').emit('unread_updated', {
          conversationId: id,
        });
      }
    }

    res.status(200).json({
      status: 'success',
      data: { conversation },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update conversation status (ACTIVE, RESOLVED)
 */
const updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['ACTIVE', 'RESOLVED'].includes(status)) {
      return next(new AppError('Invalid status value. Allowed: ACTIVE, RESOLVED', 400));
    }

    const conversation = await prisma.conversation.update({
      where: { id },
      data: { status },
    });

    const io = getIO();
    if (io) {
      io.to(`conversation_${id}`).emit('status_changed', {
        conversationId: id,
        status,
      });
      io.to('admin_support_channel').emit('conversation_updated', {
        conversationId: id,
        conversation,
      });
    }

    res.status(200).json({
      status: 'success',
      data: { conversation },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserConversation,
  getAdminConversations,
  getConversationMessages,
  sendMessage,
  markAsRead,
  updateStatus,
};
