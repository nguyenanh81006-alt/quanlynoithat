const mongoose = require('mongoose');
const HoaDon = require('../models/HoaDon');
const DonHang = require('../models/DonHang');

// GET /admin/hoa-don
// Hỗ trợ lọc theo:
// - soHoaDon (chứa chuỗi)
// - kieuThoiGian = homNay | tuanNay (dựa trên ngay_tao)
// - tuNgay, denNgay (YYYY-MM-DD) custom range
async function danhSachHoaDon(req, res, next) {
  try {
    const { soHoaDon, kieuThoiGian, tuNgay, denNgay } = req.query;

    const filter = {};

    if (soHoaDon && soHoaDon.trim()) {
      filter.so_hoa_don = { $regex: new RegExp(soHoaDon.trim(), 'i') };
    }

    // Lọc theo thời gian tạo hóa đơn
    const now = new Date();
    let startDate = null;
    let endDate = null;

    if (kieuThoiGian === 'homNay') {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    } else if (kieuThoiGian === 'tuanNay') {
      const day = now.getDay(); // 0 (CN) - 6 (T7)
      const diffToMonday = (day + 6) % 7; // số ngày từ thứ 2 tới today
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMonday);
      endDate = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + 7);
    } else if (kieuThoiGian === 'thangNay') {
      // từ ngày 1 đến đầu tháng sau
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    }

    // Custom range từ query tuNgay, denNgay (YYYY-MM-DD)
    if (tuNgay) {
      const d = new Date(tuNgay);
      if (!Number.isNaN(d.getTime())) {
        startDate = d;
      }
    }
    if (denNgay) {
      const d = new Date(denNgay);
      if (!Number.isNaN(d.getTime())) {
        // lấy hết ngày denNgay → +1 ngày làm end exclusive
        endDate = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
      }
    }

    if (startDate || endDate) {
      filter.ngay_tao = {};
      if (startDate) filter.ngay_tao.$gte = startDate;
      if (endDate) filter.ngay_tao.$lt = endDate;
    }

    const list = await HoaDon.find(filter)
      .sort({ ngay_tao: -1 })
      .populate('nguoi_dung_id', 'ho_ten email so_dien_thoai')
      .populate('don_hang_id', 'tong_tien phuong_thuc_thanh_toan trang_thai_don_hang');

    res.json(
      list.map((hd) => ({
        id: hd._id,
        soHoaDon: hd.so_hoa_don,
        tongTien: hd.tong_tien,
        phuongThucThanhToan: hd.phuong_thuc_thanh_toan,
        trangThaiThanhToan: hd.trang_thai_thanh_toan,
        ngayXuat: hd.ngay_xuat,
        daXuat: hd.da_xuat,
        khachHang: hd.nguoi_dung_id
          ? {
              id: hd.nguoi_dung_id._id,
              hoTen: hd.nguoi_dung_id.ho_ten,
              email: hd.nguoi_dung_id.email,
              soDienThoai: hd.nguoi_dung_id.so_dien_thoai,
            }
          : null,
        donHang: hd.don_hang_id
          ? {
              id: hd.don_hang_id._id,
              tongTien: hd.don_hang_id.tong_tien,
              phuongThucThanhToan: hd.don_hang_id.phuong_thuc_thanh_toan,
              trangThaiDonHang: hd.don_hang_id.trang_thai_don_hang,
            }
          : null,
      }))
    );
  } catch (err) {
    next(err);
  }
}

// GET /admin/hoa-don/:invoiceId
async function chiTietHoaDon(req, res, next) {
  try {
    const { invoiceId } = req.params;

    if (!mongoose.isValidObjectId(invoiceId)) {
      return res.status(400).json({ message: 'invoiceId khong hop le' });
    }

    const hd = await HoaDon.findById(invoiceId)
      .populate('nguoi_dung_id', 'ho_ten email so_dien_thoai')
      .populate('don_hang_id');

    if (!hd) {
      return res.status(404).json({ message: 'Khong tim thay hoa don' });
    }

    res.json({
      id: hd._id,
      soHoaDon: hd.so_hoa_don,
      tongTien: hd.tong_tien,
      phuongThucThanhToan: hd.phuong_thuc_thanh_toan,
      trangThaiThanhToan: hd.trang_thai_thanh_toan,
      ngayXuat: hd.ngay_xuat,
      daXuat: hd.da_xuat,
      khachHang: hd.nguoi_dung_id
        ? {
            id: hd.nguoi_dung_id._id,
            hoTen: hd.nguoi_dung_id.ho_ten,
            email: hd.nguoi_dung_id.email,
            soDienThoai: hd.nguoi_dung_id.so_dien_thoai,
          }
        : null,
      donHang: hd.don_hang_id
        ? {
            id: hd.don_hang_id._id,
            diaChiGiaoHang: hd.don_hang_id.dia_chi_giao_hang,
            ghiChu: hd.don_hang_id.ghi_chu,
            trangThaiDonHang: hd.don_hang_id.trang_thai_don_hang,
            trangThaiThanhToan: hd.don_hang_id.trang_thai_thanh_toan,
            items: hd.don_hang_id.items,
          }
        : null,
    });
  } catch (err) {
    next(err);
  }
}

// POST /admin/hoa-don/:invoiceId/xuat
// Đánh dấu đã xuất hóa đơn (ví dụ khi in/xuất PDF)
async function danhDauXuatHoaDon(req, res, next) {
  try {
    const { invoiceId } = req.params;

    if (!mongoose.isValidObjectId(invoiceId)) {
      return res.status(400).json({ message: 'invoiceId khong hop le' });
    }

    const hd = await HoaDon.findById(invoiceId);
    if (!hd) {
      return res.status(404).json({ message: 'Khong tim thay hoa don' });
    }

    hd.da_xuat = true;
    hd.ngay_xuat = hd.ngay_xuat || new Date();
    hd.ngay_cap_nhat = new Date();
    await hd.save();

    res.json({ message: 'Da danh dau hoa don da xuat' });
  } catch (err) {
    next(err);
  }
}

// DELETE /admin/hoa-don/:invoiceId
async function xoaHoaDon(req, res, next) {
  try {
    const { invoiceId } = req.params;

    if (!mongoose.isValidObjectId(invoiceId)) {
      return res.status(400).json({ message: 'invoiceId khong hop le' });
    }

    const hd = await HoaDon.findByIdAndDelete(invoiceId);
    if (!hd) {
      return res.status(404).json({ message: 'Khong tim thay hoa don' });
    }

    res.json({ message: 'Da xoa hoa don' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  danhSachHoaDon,
  chiTietHoaDon,
  danhDauXuatHoaDon,
  xoaHoaDon,
};
