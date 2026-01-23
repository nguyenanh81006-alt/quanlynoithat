const express = require('express');
const {
  dangKy,
  dangNhap,
  dangXuat,
  thongTinTaiKhoan,
  capNhatTaiKhoan,
  doiMatKhau,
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

// Khách cập nhật thông tin cá nhân (họ tên, số điện thoại)
router.patch('/toi', requireAuth, attachCurrentUser, capNhatTaiKhoan);

// Khách đổi mật khẩu
router.post('/doi-mat-khau', requireAuth, attachCurrentUser, doiMatKhau);

module.exports = router;
