const mongoose = require('mongoose');
const SanPham = require('../models/SanPham');

// POST /admin/san-pham
async function taoSanPham(req, res, next) {
  try {
    const {
      danhMucId,
      ten,
      gia,
      kichThuoc,
      chatLieu,
      moTa,
      hinhDaiDien,
      hinhAnh,
      tonKho,
      trangThai,
    } = req.body;

    if (!danhMucId || !ten || !gia) {
      return res.status(400).json({ message: 'danhMucId, ten, gia la bat buoc' });
    }
    if (!mongoose.isValidObjectId(danhMucId)) {
      return res.status(400).json({ message: 'danhMucId khong hop le' });
    }

    const sp = await SanPham.create({
      danh_muc_id: danhMucId,
      ten,
      gia,
      kich_thuoc: kichThuoc || null,
      chat_lieu: chatLieu || '',
      mo_ta: moTa || '',
      hinh_anh: Array.isArray(hinhAnh) ? hinhAnh : [],
      hinh_dai_dien: hinhDaiDien || '',
      ton_kho: tonKho ?? 0,
      trang_thai: trangThai ?? 1,
    });

    res.status(201).json({ id: sp._id });
  } catch (err) {
    next(err);
  }
}

// PATCH /admin/san-pham/:id
async function capNhatSanPham(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'id khong hop le' });
    }

    const update = {};
    const {
      danhMucId,
      ten,
      gia,
      kichThuoc,
      chatLieu,
      moTa,
      hinhDaiDien,
      tonKho,
      trangThai,
    } = req.body;

    if (danhMucId) {
      if (!mongoose.isValidObjectId(danhMucId)) {
        return res.status(400).json({ message: 'danhMucId khong hop le' });
      }
      update.danh_muc_id = danhMucId;
    }
    if (ten !== undefined) update.ten = ten;
    if (gia !== undefined) update.gia = gia;
    if (kichThuoc !== undefined) update.kich_thuoc = kichThuoc;
    if (chatLieu !== undefined) update.chat_lieu = chatLieu;
    if (moTa !== undefined) update.mo_ta = moTa;
    if (hinhDaiDien !== undefined) update.hinh_dai_dien = hinhDaiDien;
    if (tonKho !== undefined) update.ton_kho = tonKho;
    if (trangThai !== undefined) update.trang_thai = trangThai;

    update.ngay_cap_nhat = new Date();

    const sp = await SanPham.findByIdAndUpdate(id, update, { new: true });
    if (!sp) {
      return res.status(404).json({ message: 'Khong tim thay san pham' });
    }

    res.json({ message: 'Cap nhat san pham thanh cong' });
  } catch (err) {
    next(err);
  }
}

// DELETE /admin/san-pham/:id
async function xoaSanPham(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'id khong hop le' });
    }

    const sp = await SanPham.findByIdAndDelete(id);
    if (!sp) {
      return res.status(404).json({ message: 'Khong tim thay san pham' });
    }

    res.json({ message: 'Da xoa san pham' });
  } catch (err) {
    next(err);
  }
}

// POST /admin/san-pham/:id/hinh-anh
async function themHinhAnh(req, res, next) {
  try {
    const { id } = req.params;
    const { url } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'id khong hop le' });
    }
    if (!url) {
      return res.status(400).json({ message: 'url la bat buoc' });
    }

    const sp = await SanPham.findById(id);
    if (!sp) {
      return res.status(404).json({ message: 'Khong tim thay san pham' });
    }

    sp.hinh_anh = sp.hinh_anh || [];
    sp.hinh_anh.push(url);
    sp.ngay_cap_nhat = new Date();
    await sp.save();

    res.status(201).json({ message: 'Da them hinh anh' });
  } catch (err) {
    next(err);
  }
}

// DELETE /admin/san-pham/:id/hinh-anh/:index
// Đơn giản xoá theo index trong mảng hinh_anh
async function xoaHinhAnh(req, res, next) {
  try {
    const { id, index } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'id khong hop le' });
    }

    const idx = parseInt(index, 10);
    if (Number.isNaN(idx) || idx < 0) {
      return res.status(400).json({ message: 'index khong hop le' });
    }

    const sp = await SanPham.findById(id);
    if (!sp) {
      return res.status(404).json({ message: 'Khong tim thay san pham' });
    }

    if (!sp.hinh_anh || idx >= sp.hinh_anh.length) {
      return res.status(400).json({ message: 'Khong co hinh anh o vi tri nay' });
    }

    sp.hinh_anh.splice(idx, 1);
    sp.ngay_cap_nhat = new Date();
    await sp.save();

    res.json({ message: 'Da xoa hinh anh' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  taoSanPham,
  capNhatSanPham,
  xoaSanPham,
  themHinhAnh,
  xoaHinhAnh,
};
