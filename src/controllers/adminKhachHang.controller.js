const mongoose = require('mongoose');
const NguoiDung = require('../models/NguoiDung');
const DonHang = require('../models/DonHang');

// GET /admin/khach-hang?hoTen=&soDienThoai=&email=
async function danhSachKhachHang(req, res, next) {
  try {
    const { hoTen, soDienThoai, email } = req.query;

    const filter = { vai_tro: 'KHACH_HANG' };

    if (hoTen && hoTen.trim()) {
      filter.ho_ten = { $regex: new RegExp(hoTen.trim(), 'i') };
    }
    if (soDienThoai && soDienThoai.trim()) {
      filter.so_dien_thoai = { $regex: new RegExp(soDienThoai.trim(), 'i') };
    }
    if (email && email.trim()) {
      filter.email = { $regex: new RegExp(email.trim(), 'i') };
    }

    const list = await NguoiDung.find(filter).sort({ ngay_tao: -1 });

    // Tính số đơn hàng và tổng chi tiêu theo khách hàng
    const userIds = list.map((u) => u._id);
    let aggregates = [];
    if (userIds.length > 0) {
      aggregates = await DonHang.aggregate([
        { $match: { nguoi_dung_id: { $in: userIds } } },
        {
          $group: {
            _id: '$nguoi_dung_id',
            soDonHang: { $sum: 1 },
            tongChiTieu: { $sum: '$tong_tien' },
          },
        },
      ]);
    }

    const aggMap = new Map();
    for (const a of aggregates) {
      aggMap.set(String(a._id), {
        soDonHang: a.soDonHang || 0,
        tongChiTieu: a.tongChiTieu || 0,
      });
    }

    res.json(
      list.map((u) => {
        const agg = aggMap.get(String(u._id)) || { soDonHang: 0, tongChiTieu: 0 };
        return {
          id: u._id,
          hoTen: u.ho_ten,
          email: u.email,
          soDienThoai: u.so_dien_thoai,
          soDonHang: agg.soDonHang,
          tongChiTieu: agg.tongChiTieu,
          vaiTro: u.vai_tro,
          trangThai: u.trang_thai,
          ngayTao: u.ngay_tao,
        };
      })
    );
  } catch (err) {
    next(err);
  }
}

// GET /admin/khach-hang/:userId
async function chiTietKhachHang(req, res, next) {
  try {
    const { userId } = req.params;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({ message: 'userId khong hop le' });
    }

    const u = await NguoiDung.findById(userId).select('-mat_khau_hash');
    if (!u) {
      return res.status(404).json({ message: 'Khong tim thay khach hang' });
    }

    res.json({
      id: u._id,
      hoTen: u.ho_ten,
      email: u.email,
      soDienThoai: u.so_dien_thoai,
      diaChi: u.dia_chi || '',
      vaiTro: u.vai_tro,
      trangThai: u.trang_thai,
      ngayTao: u.ngay_tao,
      ngayCapNhat: u.ngay_cap_nhat,
    });
  } catch (err) {
    next(err);
  }
}

// PATCH /admin/khach-hang/:userId
// Cho phép khoá/mở tài khoản, đổi vai trò, cập nhật một số thông tin cơ bản
async function capNhatKhachHang(req, res, next) {
  try {
    const { userId } = req.params;
    const { trangThai, vaiTro, hoTen, soDienThoai, diaChi } = req.body;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({ message: 'userId khong hop le' });
    }

    const update = {};
    if (trangThai !== undefined) update.trang_thai = trangThai;
    if (vaiTro !== undefined) update.vai_tro = vaiTro; // ADMIN hoặc KHACH_HANG
    if (hoTen !== undefined) update.ho_ten = hoTen;
    if (soDienThoai !== undefined) update.so_dien_thoai = soDienThoai;
    if (diaChi !== undefined) update.dia_chi = diaChi;

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ message: 'Khong co truong nao de cap nhat' });
    }

    update.ngay_cap_nhat = new Date();

    const u = await NguoiDung.findByIdAndUpdate(userId, update, { new: true });
    if (!u) {
      return res.status(404).json({ message: 'Khong tim thay khach hang' });
    }

    res.json({ message: 'Cap nhat khach hang thanh cong' });
  } catch (err) {
    next(err);
  }
}

// DELETE /admin/khach-hang/:userId
async function xoaKhachHang(req, res, next) {
  try {
    const { userId } = req.params;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({ message: 'userId khong hop le' });
    }

    const u = await NguoiDung.findByIdAndDelete(userId);
    if (!u) {
      return res.status(404).json({ message: 'Khong tim thay khach hang' });
    }

    res.json({ message: 'Da xoa khach hang' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  danhSachKhachHang,
  chiTietKhachHang,
  capNhatKhachHang,
  xoaKhachHang,
};
