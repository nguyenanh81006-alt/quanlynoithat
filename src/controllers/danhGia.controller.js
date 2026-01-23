const mongoose = require('mongoose');
const DanhGia = require('../models/DanhGia');
const SanPham = require('../models/SanPham');

// GET /san-pham/:productId/danh-gia
// Tra ve danh sach danh gia + diem trung binh + so luot
async function danhSachDanhGia(req, res, next) {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: 'productId khong hop le' });
    }

    const [sanPham, danhSach] = await Promise.all([
      SanPham.findById(productId),
      DanhGia.find({ san_pham_id: productId })
        .sort({ ngay_tao: -1 })
        .populate('nguoi_dung_id', 'ho_ten'),
    ]);

    if (!sanPham) {
      return res.status(404).json({ message: 'Khong tim thay san pham' });
    }

    const soLuong = danhSach.length;
    const diemTrungBinh =
      soLuong === 0
        ? 0
        : Number(
            (
              danhSach.reduce((sum, dg) => sum + (dg.so_sao || 0), 0) /
              soLuong
            ).toFixed(1)
          );

    res.json({
      sanPhamId: productId,
      soLuong,
      diemTrungBinh,
      danhSach: danhSach.map((dg) => ({
        id: dg._id,
        soSao: dg.so_sao,
        noiDung: dg.noi_dung,
        ngayTao: dg.ngay_tao,
        nguoiDungId: dg.nguoi_dung_id?._id,
        nguoiDungTen: dg.nguoi_dung_id?.ho_ten,
      })),
    });
  } catch (err) {
    next(err);
  }
}

// POST /san-pham/:productId/danh-gia
// Khach hang gui danh gia (yeu cau dang nhap)
async function taoDanhGia(req, res, next) {
  try {
    const { productId } = req.params;
    const { soSao, noiDung } = req.body;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: 'productId khong hop le' });
    }
    if (!soSao || soSao < 1 || soSao > 5) {
      return res.status(400).json({ message: 'soSao phai tu 1 den 5' });
    }

    const sanPham = await SanPham.findById(productId);
    if (!sanPham) {
      return res.status(404).json({ message: 'Khong tim thay san pham' });
    }

    const nguoiDungId = req.user && req.user.id;
    if (!nguoiDungId) {
      return res.status(401).json({ message: 'Can dang nhap de danh gia' });
    }

    const dg = await DanhGia.create({
      san_pham_id: productId,
      nguoi_dung_id: nguoiDungId,
      so_sao: soSao,
      noi_dung: noiDung,
    });

    res.status(201).json({
      id: dg._id,
      soSao: dg.so_sao,
      noiDung: dg.noi_dung,
      ngayTao: dg.ngay_tao,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  danhSachDanhGia,
  taoDanhGia,
};
