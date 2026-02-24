const express = require('express');
const {
  danhSachKhachHang,
  chiTietKhachHang,
  capNhatKhachHang,
  xoaKhachHang,
} = require('../controllers/adminKhachHang.controller');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Danh sách khách hàng + tìm kiếm theo họ tên, số điện thoại, email
router.get('/admin/khach-hang', requireAuth, requireRole('ADMIN'), danhSachKhachHang);

// Chi tiết 1 khách hàng
router.get('/admin/khach-hang/:userId', requireAuth, requireRole('ADMIN'), chiTietKhachHang);

// Cập nhật khách hàng (khoá/mở/đổi vai trò + sửa thông tin cơ bản)
router.patch('/admin/khach-hang/:userId', requireAuth, requireRole('ADMIN'), capNhatKhachHang);

// Xoá khách hàng
router.delete('/admin/khach-hang/:userId', requireAuth, requireRole('ADMIN'), xoaKhachHang);

module.exports = router;
