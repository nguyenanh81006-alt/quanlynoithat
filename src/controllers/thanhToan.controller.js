const mongoose = require('mongoose');
const DonHang = require('../models/DonHang');
const ThanhToan = require('../models/ThanhToan');

// GET /don-hang/:orderId/thanh-toan
async function trangThaiThanhToanDonHang(req, res, next) {
  try {
    const userId = req.user.id;
    const { orderId } = req.params;

    if (!mongoose.isValidObjectId(orderId)) {
      return res.status(400).json({ message: 'orderId khong hop le' });
    }

    const donHang = await DonHang.findOne({ _id: orderId, nguoi_dung_id: userId });
    if (!donHang) {
      return res.status(404).json({ message: 'Khong tim thay don hang' });
    }

    const thanhToan = await ThanhToan.findOne({ don_hang_id: orderId });

    res.json({
      donHangId: donHang._id,
      trangThaiDonHang: donHang.trang_thai_don_hang,
      trangThaiThanhToan: donHang.trang_thai_thanh_toan,
      phuongThucThanhToan: donHang.phuong_thuc_thanh_toan,
      tongTien: donHang.tong_tien,
      thanhToan: thanhToan
        ? {
            id: thanhToan._id,
            phuongThuc: thanhToan.phuong_thuc,
            trangThai: thanhToan.trang_thai,
            soTien: thanhToan.so_tien,
            cardLast4: thanhToan.card_last4,
            paidAt: thanhToan.paid_at,
          }
        : null,
    });
  } catch (err) {
    next(err);
  }
}

// POST /thanh-toan/visa
// Body: { donHangId, soThe, tenChuThe, thangHetHan, namHetHan, cvv }
async function thanhToanVisa(req, res, next) {
  try {
    const userId = req.user.id;
    const { donHangId, soThe, tenChuThe, thangHetHan, namHetHan, cvv } = req.body;

    if (!donHangId || !soThe || !tenChuThe || !thangHetHan || !namHetHan || !cvv) {
      return res.status(400).json({ message: 'Thieu thong tin thanh toan' });
    }

    if (!mongoose.isValidObjectId(donHangId)) {
      return res.status(400).json({ message: 'donHangId khong hop le' });
    }

    const donHang = await DonHang.findOne({ _id: donHangId, nguoi_dung_id: userId });
    if (!donHang) {
      return res.status(404).json({ message: 'Khong tim thay don hang' });
    }

    if (donHang.phuong_thuc_thanh_toan !== 'VISA') {
      return res.status(400).json({ message: 'Don hang nay khong phai phuong thuc VISA' });
    }

    if (donHang.trang_thai_thanh_toan === 'DA_THANH_TOAN') {
      return res.status(400).json({ message: 'Don hang da duoc thanh toan' });
    }

    // Demo validate: đơn giản chỉ cần số thẻ dài >= 12 và cvv có 3 chữ số
    if (String(soThe).length < 12 || String(cvv).length !== 3) {
      return res.status(400).json({ message: 'Thong tin the khong hop le (demo)' });
    }

    const last4 = String(soThe).slice(-4);
    const now = new Date();

    // Tạo hoặc cập nhật bản ghi thanh toán
    let thanhToan = await ThanhToan.findOne({ don_hang_id: donHang._id });
    if (!thanhToan) {
      thanhToan = new ThanhToan({
        don_hang_id: donHang._id,
        nguoi_dung_id: userId,
        phuong_thuc: 'VISA',
        trang_thai: 'DA_THANH_TOAN',
        so_tien: donHang.tong_tien,
        card_last4: last4,
        ten_chu_the: tenChuThe,
        exp_thang: thangHetHan,
        exp_nam: namHetHan,
        paid_at: now,
      });
    } else {
      thanhToan.phuong_thuc = 'VISA';
      thanhToan.trang_thai = 'DA_THANH_TOAN';
      thanhToan.so_tien = donHang.tong_tien;
      thanhToan.card_last4 = last4;
      thanhToan.ten_chu_the = tenChuThe;
      thanhToan.exp_thang = thangHetHan;
      thanhToan.exp_nam = namHetHan;
      thanhToan.paid_at = now;
      thanhToan.ngay_cap_nhat = now;
    }

    await thanhToan.save();

    // Cập nhật trạng thái thanh toán của đơn
    donHang.trang_thai_thanh_toan = 'DA_THANH_TOAN';
    donHang.ngay_cap_nhat = now;
    await donHang.save();

    res.status(201).json({
      paymentId: thanhToan._id,
      donHangId: donHang._id,
      soTien: thanhToan.so_tien,
      cardLast4: thanhToan.card_last4,
      trangThai: thanhToan.trang_thai,
      paidAt: thanhToan.paid_at,
    });
  } catch (err) {
    next(err);
  }
}

// GET /thanh-toan/:paymentId
async function chiTietThanhToan(req, res, next) {
  try {
    const userId = req.user.id;
    const { paymentId } = req.params;

    if (!mongoose.isValidObjectId(paymentId)) {
      return res.status(400).json({ message: 'paymentId khong hop le' });
    }

    const thanhToan = await ThanhToan.findOne({ _id: paymentId, nguoi_dung_id: userId });
    if (!thanhToan) {
      return res.status(404).json({ message: 'Khong tim thay giao dich thanh toan' });
    }

    res.json({
      id: thanhToan._id,
      donHangId: thanhToan.don_hang_id,
      phuongThuc: thanhToan.phuong_thuc,
      trangThai: thanhToan.trang_thai,
      soTien: thanhToan.so_tien,
      cardLast4: thanhToan.card_last4,
      tenChuThe: thanhToan.ten_chu_the,
      paidAt: thanhToan.paid_at,
      refund: thanhToan.refund,
      ngayTao: thanhToan.ngay_tao,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  trangThaiThanhToanDonHang,
  thanhToanVisa,
  chiTietThanhToan,
};
