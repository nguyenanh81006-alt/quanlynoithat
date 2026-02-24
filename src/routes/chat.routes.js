const express = require('express');
const { taoChat, xemTinNhan, guiTinNhan } = require('../controllers/chat.controller');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Khách tạo cuộc chat mới
router.post('/', requireAuth, taoChat);

// Xem tin nhắn trong một cuộc chat của tôi
router.get('/:chatId/tin-nhan', requireAuth, xemTinNhan);

// Khách gửi tin nhắn
router.post('/:chatId/tin-nhan', requireAuth, guiTinNhan);

module.exports = router;
