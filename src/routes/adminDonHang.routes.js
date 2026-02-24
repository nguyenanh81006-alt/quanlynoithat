const express = require('express');
const {
  danhSachDonHang,
  chiTietDonHangAdmin,
  capNhatTrangThaiDonHang,
  hoanDon,
} = require('../controllers/adminDonHang.controller');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Danh sách đơn hàng (lọc theo trạng thái nếu có)
router.get('/admin/don-hang', requireAuth, requireRole('ADMIN'), danhSachDonHang);

// Chi tiết đơn hàng cho admin
router.get('/admin/don-hang/:orderId', requireAuth, requireRole('ADMIN'), chiTietDonHangAdmin);

// Cập nhật trạng thái đơn hàng
router.patch(
  '/admin/don-hang/:orderId/trang-thai',
  requireAuth,
  requireRole('ADMIN'),
  capNhatTrangThaiDonHang
);

// Hoàn đơn / hoàn tiền (nếu đã thanh toán)
router.post(
  '/admin/don-hang/:orderId/hoan',
  requireAuth,
  requireRole('ADMIN'),
  hoanDon
);

module.exports = router;
