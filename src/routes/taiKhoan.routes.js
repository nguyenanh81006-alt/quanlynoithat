const express = require('express');
const {
  dangKy,
  dangNhap,
  dangXuat,
  thongTinTaiKhoan,
} = require('../controllers/taiKhoan.controller');
const { requireAuth, attachCurrentUser } = require('../middleware/auth');

const router = express.Router();

// Đăng ký tài khoản khách hàng
router.post('/dang-ky', dangKy);

// Đăng nhập
router.post('/dang-nhap', dangNhap);

// Đăng xuất (JWT stateless, chỉ cần client xoá token)
router.post('/dang-xuat', requireAuth, dangXuat);

// Lấy thông tin tài khoản đang đăng nhập
router.get('/toi', requireAuth, attachCurrentUser, thongTinTaiKhoan);

module.exports = router;
