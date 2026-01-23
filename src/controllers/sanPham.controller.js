const mongoose = require('mongoose');
const SanPham = require('../models/SanPham');

// GET /san-pham?danhMucId=&tuKhoa=&trang=1&gioiHan=6
async function getSanPhamList(req, res, next) {
  try {
    const {
      danhMucId,
      tuKhoa,
      trang = 1,
      gioiHan = 6,
    } = req.query;

    const page = Math.max(parseInt(trang, 10) || 1, 1);
    const limit = Math.max(parseInt(gioiHan, 10) || 6, 1);
    const filter = { trang_thai: 1 };

    if (danhMucId && mongoose.isValidObjectId(danhMucId)) {
      filter.danh_muc_id = danhMucId;
    }

    if (tuKhoa && tuKhoa.trim() !== '') {
      const regex = new RegExp(tuKhoa.trim(), 'i');
      filter.ten = regex;
    }

    const [tongSanPham, danhSach] = await Promise.all([
      SanPham.countDocuments(filter),
      SanPham.find(filter)
        .sort({ ngay_tao: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
    ]);

    const tongTrang = Math.ceil(tongSanPham / limit) || 1;

    res.json({
      trang: page,
      gioiHan: limit,
      tongSanPham,
      tongTrang,
      danhSach: danhSach.map((sp) => ({
        id: sp._id,
        ten: sp.ten,
        gia: sp.gia,
        hinhDaiDien: sp.hinh_dai_dien,
        danhMucId: sp.danh_muc_id,
      })),
    });
  } catch (err) {
    next(err);
  }
}

// GET /san-pham/:id
async function getSanPhamDetail(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'ID san pham khong hop le' });
    }

    const sp = await SanPham.findById(id).populate('danh_muc_id');
    if (!sp) {
      return res.status(404).json({ message: 'Khong tim thay san pham' });
    }

    res.json({
      id: sp._id,
      ten: sp.ten,
      gia: sp.gia,
      kichThuoc: sp.kich_thuoc,
      chatLieu: sp.chat_lieu,
      moTa: sp.mo_ta,
      hinhAnh: sp.hinh_anh,
      hinhDaiDien: sp.hinh_dai_dien,
      tonKho: sp.ton_kho,
      trangThai: sp.trang_thai,
      danhMuc: sp.danh_muc_id
        ? {
            id: sp.danh_muc_id._id,
            ten: sp.danh_muc_id.ten,
            slug: sp.danh_muc_id.slug,
          }
        : null,
    });
  } catch (err) {
    next(err);
  }
}

// GET /san-pham/:id/hinh-anh
async function getSanPhamImages(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'ID san pham khong hop le' });
    }

    const sp = await SanPham.findById(id).select('hinh_anh hinh_dai_dien');
    if (!sp) {
      return res.status(404).json({ message: 'Khong tim thay san pham' });
    }

    res.json({
      id: sp._id,
      hinhAnh: sp.hinh_anh || [],
      hinhDaiDien: sp.hinh_dai_dien || null,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getSanPhamList,
  getSanPhamDetail,
  getSanPhamImages,
};
