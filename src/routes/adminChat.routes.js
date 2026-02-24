const express = require('express');
const {
  danhSachChat,
  xemTinNhanAdmin,
  adminGuiTinNhan,
} = require('../controllers/adminChat.controller');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Danh sách cuộc chat
router.get('/admin/chat', requireAuth, requireRole('ADMIN'), danhSachChat);

// Xem tin nhắn trong một cuộc chat
router.get('/admin/chat/:chatId/tin-nhan', requireAuth, requireRole('ADMIN'), xemTinNhanAdmin);

// Admin gửi tin nhắn trả lời khách
router.post('/admin/chat/:chatId/tin-nhan', requireAuth, requireRole('ADMIN'), adminGuiTinNhan);

module.exports = router;
