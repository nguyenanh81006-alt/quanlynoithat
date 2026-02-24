const express = require('express');
const {
  danhSachHoaDon,
  chiTietHoaDon,
  danhDauXuatHoaDon,
  xoaHoaDon,
} = require('../controllers/adminHoaDon.controller');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Danh sách hóa đơn (hỗ trợ lọc soHoaDon, kieuThoiGian, tuNgay, denNgay)
router.get('/admin/hoa-don', requireAuth, requireRole('ADMIN'), danhSachHoaDon);

// Chi tiết hóa đơn
router.get('/admin/hoa-don/:invoiceId', requireAuth, requireRole('ADMIN'), chiTietHoaDon);

// Đánh dấu đã xuất hóa đơn
router.post(
  '/admin/hoa-don/:invoiceId/xuat',
  requireAuth,
  requireRole('ADMIN'),
  danhDauXuatHoaDon
);

// Xoá hóa đơn
router.delete(
  '/admin/hoa-don/:invoiceId',
  requireAuth,
  requireRole('ADMIN'),
  xoaHoaDon
);

module.exports = router;
