const express = require('express');
const {
  trangThaiThanhToanDonHang,
  thanhToanVisa,
  chiTietThanhToan,
} = require('../controllers/thanhToan.controller');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Xem trạng thái thanh toán của một đơn hàng: GET /don-hang/:orderId/thanh-toan
router.get('/don-hang/:orderId/thanh-toan', requireAuth, trangThaiThanhToanDonHang);

// Thanh toán online VISA (giả lập): POST /thanh-toan/visa
router.post('/thanh-toan/visa', requireAuth, thanhToanVisa);

// Xem chi tiết một giao dịch thanh toán: GET /thanh-toan/:paymentId
router.get('/thanh-toan/:paymentId', requireAuth, chiTietThanhToan);

module.exports = router;
