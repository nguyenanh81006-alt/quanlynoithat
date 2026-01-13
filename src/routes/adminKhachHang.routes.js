const express = require('express');
const {
  danhSachKhachHang,
  chiTietKhachHang,
  capNhatKhachHang,
} = require('../controllers/adminKhachHang.controller');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Danh sách khách hàng + tìm kiếm theo họ tên, số điện thoại, email
router.get('/admin/khach-hang', requireAuth, requireRole('ADMIN'), danhSachKhachHang);

// Chi tiết 1 khách hàng
router.get('/admin/khach-hang/:userId', requireAuth, requireRole('ADMIN'), chiTietKhachHang);

// Cập nhật khách hàng (khoá/mở/đổi vai trò)
router.patch('/admin/khach-hang/:userId', requireAuth, requireRole('ADMIN'), capNhatKhachHang);

module.exports = router;
