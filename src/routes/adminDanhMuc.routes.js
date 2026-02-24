const express = require('express');
const {
  danhSachDanhMucAdmin,
  taoDanhMuc,
  capNhatDanhMuc,
  xoaDanhMuc,
} = require('../controllers/adminDanhMuc.controller');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Chỉ ADMIN được dùng các route này
router.get('/admin/danh-muc', requireAuth, requireRole('ADMIN'), danhSachDanhMucAdmin);
router.post('/admin/danh-muc', requireAuth, requireRole('ADMIN'), taoDanhMuc);
router.patch('/admin/danh-muc/:id', requireAuth, requireRole('ADMIN'), capNhatDanhMuc);
router.delete('/admin/danh-muc/:id', requireAuth, requireRole('ADMIN'), xoaDanhMuc);

module.exports = router;
