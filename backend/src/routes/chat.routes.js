const express = require('express');
const { protect, restrictTo } = require('../middleware/auth');
const chatController = require('../controllers/chat.controller');

const router = express.Router();

// ─── ALL CHAT ROUTES REQUIRE USER LOGIN ──────────────────────────────────────
router.use(protect);

// Devotee / User chat endpoints (must be authenticated)
router.get('/user-conversation', chatController.getUserConversation);
router.post('/send', chatController.sendMessage);
router.patch('/conversations/:id/read', chatController.markAsRead);
router.get('/conversations/:id/messages', chatController.getConversationMessages);

// ─── ADMIN ONLY ROUTES ────────────────────────────────────────────────────────
router.use(restrictTo('ADMIN', 'SUPER_ADMIN'));

router.get('/conversations', chatController.getAdminConversations);
router.patch('/conversations/:id/status', chatController.updateStatus);

module.exports = router;
