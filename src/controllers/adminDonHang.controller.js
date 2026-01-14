const mongoose = require('mongoose');
const DonHang = require('../models/DonHang');
const ThanhToan = require('../models/ThanhToan');

// GET /admin/don-hang?trangThai=&tuNgay=&denNgay=&tuKhoa=
async function danhSachDonHang(req, res, next) {
  try {
    const { trangThai, tuNgay, denNgay, tuKhoa } = req.query;
    const filter = {};

    if (trangThai) {
      filter.trang_thai_don_hang = trangThai;
    }

    // Lọc theo ngày tạo đơn
    const now = new Date();
    let startDate = null;
    let endDate = null;

    if (tuNgay) {
      const d = new Date(tuNgay);
      if (!Number.isNaN(d.getTime())) {
        startDate = d;
      }
    }
    if (denNgay) {
      const d = new Date(denNgay);
      if (!Number.isNaN(d.getTime())) {
        endDate = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
      }
    }

    if (startDate || endDate) {
      filter.ngay_tao = {};
      if (startDate) filter.ngay_tao.$gte = startDate;
      if (endDate) filter.ngay_tao.$lt = endDate;
    }

    let list = await DonHang.find(filter)
      .sort({ ngay_tao: -1 })
      .populate('nguoi_dung_id', 'ho_ten email so_dien_thoai');

    // Tìm kiếm theo tuKhoa ở mức JS (id đơn hoặc thông tin khách)
    if (tuKhoa && tuKhoa.trim()) {
      const keyword = tuKhoa.trim().toLowerCase();
      list = list.filter((d) => {
        const idStr = d._id.toString();
        const k = d.nguoi_dung_id;
        const name = k?.ho_ten?.toLowerCase() || '';
        const email = k?.email?.toLowerCase() || '';
        const phone = k?.so_dien_thoai?.toLowerCase() || '';
        return (
          idStr.includes(keyword) ||
          name.includes(keyword) ||
          email.includes(keyword) ||
          phone.includes(keyword)
        );
      });
    }

    res.json(
      list.map((d) => ({
        id: d._id,
        khachHang: d.nguoi_dung_id
          ? {
              id: d.nguoi_dung_id._id,
              hoTen: d.nguoi_dung_id.ho_ten,
              email: d.nguoi_dung_id.email,
              soDienThoai: d.nguoi_dung_id.so_dien_thoai,
            }
          : null,
        tongTien: d.tong_tien,
        trangThaiDonHang: d.trang_thai_don_hang,
        trangThaiThanhToan: d.trang_thai_thanh_toan,
        phuongThucThanhToan: d.phuong_thuc_thanh_toan,
        ngayTao: d.ngay_tao,
      }))
    );
  } catch (err) {
    next(err);
  }
}

// PATCH /admin/don-hang/:orderId/trang-thai
// Body: { trangThai }
async function capNhatTrangThaiDonHang(req, res, next) {
  try {
    const { orderId } = req.params;
    const { trangThai } = req.body;

    const ALLOWED = [
      'CHO_XAC_NHAN',
      'DA_XAC_NHAN',
      'DANG_GIAO',
      'DA_GIAO_CHO_XAC_NHAN',
      'THANH_CONG',
      'HUY',
      'HOAN_DON',
    ];

    if (!mongoose.isValidObjectId(orderId)) {
      return res.status(400).json({ message: 'orderId khong hop le' });
    }
    if (!trangThai || !ALLOWED.includes(trangThai)) {
      return res.status(400).json({ message: 'trangThai khong hop le' });
    }

    const donHang = await DonHang.findById(orderId);
    if (!donHang) {
      return res.status(404).json({ message: 'Khong tim thay don hang' });
    }

    donHang.trang_thai_don_hang = trangThai;
    donHang.ngay_cap_nhat = new Date();
    await donHang.save();

    res.json({ message: 'Cap nhat trang thai don hang thanh cong' });
  } catch (err) {
    next(err);
  }
}

// POST /admin/don-hang/:orderId/hoan
// Body: { lyDo }
async function hoanDon(req, res, next) {
  try {
    const { orderId } = req.params;
    const { lyDo } = req.body;

    if (!mongoose.isValidObjectId(orderId)) {
      return res.status(400).json({ message: 'orderId khong hop le' });
    }

    const donHang = await DonHang.findById(orderId);
    if (!donHang) {
      return res.status(404).json({ message: 'Khong tim thay don hang' });
    }

    // Đánh dấu đơn bị hoàn
    donHang.trang_thai_don_hang = 'HOAN_DON';

    // Nếu chưa thanh toán: chỉ đổi trạng thái đơn hàng
    if (donHang.trang_thai_thanh_toan === 'CHUA_THANH_TOAN') {
      donHang.ngay_cap_nhat = new Date();
      await donHang.save();

      return res.json({
        message: 'Da hoan don (chua thanh toan, khong can hoan tien)',
      });
    }

    // Nếu đã thanh toán (VISA) -> hoan tien (fake)
    const thanhToan = await ThanhToan.findOne({ don_hang_id: donHang._id });

    if (thanhToan) {
      thanhToan.trang_thai = 'DA_HOAN_TIEN';
      thanhToan.refund = {
        trang_thai: 'DA_HOAN',
        so_tien_hoan: donHang.tong_tien,
        refund_to: thanhToan.card_last4 ? `VISA ****${thanhToan.card_last4}` : null,
        refunded_at: new Date(),
      };
      thanhToan.ngay_cap_nhat = new Date();
      await thanhToan.save();
    }

    donHang.trang_thai_thanh_toan = 'DA_HOAN_TIEN';
    donHang.ngay_cap_nhat = new Date();
    await donHang.save();

    res.json({
      message: 'Da hoan don va hoan tien (neu co)',
      lyDo: lyDo || null,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  danhSachDonHang,
  capNhatTrangThaiDonHang,
  hoanDon,
};
