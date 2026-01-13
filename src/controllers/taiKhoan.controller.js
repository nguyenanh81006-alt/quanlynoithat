const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const NguoiDung = require('../models/NguoiDung');

// POST /tai-khoan/dang-ky
async function dangKy(req, res, next) {
  try {
    const { hoTen, email, soDienThoai, matKhau } = req.body;

    if (!hoTen || !email || !matKhau) {
      return res.status(400).json({ message: 'hoTen, email, matKhau la bat buoc' });
    }

    const existed = await NguoiDung.findOne({ email: email.toLowerCase() });
    if (existed) {
      return res.status(409).json({ message: 'Email da ton tai' });
    }

    const hash = await bcrypt.hash(matKhau, 10);

    const user = await NguoiDung.create({
      ho_ten: hoTen,
      email: email.toLowerCase(),
      so_dien_thoai: soDienThoai || '',
      mat_khau_hash: hash,
      vai_tro: 'KHACH_HANG',
    });

    res.status(201).json({
      id: user._id,
      hoTen: user.ho_ten,
      email: user.email,
      soDienThoai: user.so_dien_thoai,
      vaiTro: user.vai_tro,
    });
  } catch (err) {
    next(err);
  }
}

// POST /tai-khoan/dang-nhap
async function dangNhap(req, res, next) {
  try {
    const { email, matKhau } = req.body;
    if (!email || !matKhau) {
      return res.status(400).json({ message: 'email, matKhau la bat buoc' });
    }

    const user = await NguoiDung.findOne({ email: email.toLowerCase(), trang_thai: 1 });
    if (!user) {
      return res.status(401).json({ message: 'Email hoac mat khau khong dung' });
    }

    const match = await bcrypt.compare(matKhau, user.mat_khau_hash);
    if (!match) {
      return res.status(401).json({ message: 'Email hoac mat khau khong dung' });
    }

    const payload = {
      id: user._id,
      email: user.email,
      vaiTro: user.vai_tro,
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'default_secret', {
      expiresIn: '7d',
    });

    res.json({
      token,
      user: {
        id: user._id,
        hoTen: user.ho_ten,
        email: user.email,
        soDienThoai: user.so_dien_thoai,
        vaiTro: user.vai_tro,
      },
    });
  } catch (err) {
    next(err);
  }
}

// POST /tai-khoan/dang-xuat
// Với JWT lưu phía client, backend chỉ cần trả OK.
async function dangXuat(req, res, next) {
  try {
    return res.json({ message: 'Dang xuat thanh cong' });
  } catch (err) {
    next(err);
  }
}

// GET /tai-khoan/toi
async function thongTinTaiKhoan(req, res, next) {
  try {
    const user = req.currentUser;
    if (!user) {
      return res.status(401).json({ message: 'Chua dang nhap' });
    }

    res.json({
      id: user._id,
      hoTen: user.ho_ten,
      email: user.email,
      soDienThoai: user.so_dien_thoai,
      vaiTro: user.vai_tro,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  dangKy,
  dangNhap,
  dangXuat,
  thongTinTaiKhoan,
};
