const express = require('express');
const { danhSachDanhGia, taoDanhGia } = require('../controllers/danhGia.controller');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Xem danh gia san pham (public)
router.get('/san-pham/:productId/danh-gia', danhSachDanhGia);

// Tao danh gia (khach hang dang nhap)
router.post('/san-pham/:productId/danh-gia', requireAuth, taoDanhGia);

module.exports = router;
