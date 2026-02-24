const mongoose = require('mongoose');
const DonHang = require('../models/DonHang');
const ThanhToan = require('../models/ThanhToan');
const SanPham = require('../models/SanPham');

function pickCover(sp) {
  const cover = sp?.hinh_dai_dien;
  if (typeof cover === 'string' && cover.trim() !== '') {
    return cover;
  }
  const arr = sp?.hinh_anh;
  if (Array.isArray(arr) && arr.length > 0 && typeof arr[0] === 'string') {
    return arr[0];
  }
  return '';
}

// GET /admin/don-hang?trangThai=&tuNgay=&denNgay=&tuKhoa=&phuongThuc=&trangThaiThanhToan=&danhMucId=
async function danhSachDonHang(req, res, next) {
  try {
    const { trangThai, tuNgay, denNgay, tuKhoa, phuongThuc, trangThaiThanhToan, danhMucId } =
      req.query;
    const filter = {};

    if (trangThai) {
      filter.trang_thai_don_hang = trangThai;
    }

    if (phuongThuc) {
      filter.phuong_thuc_thanh_toan = phuongThuc;
    }

    if (trangThaiThanhToan) {
      filter.trang_thai_thanh_toan = trangThaiThanhToan;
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

    // Neu co loc theo danh muc san pham, can tim danh sach san pham thuoc danh muc do
    if (danhMucId && mongoose.isValidObjectId(danhMucId)) {
      const sanPhams = await SanPham.find({ danh_muc_id: danhMucId }).select('_id');
      const ids = sanPhams.map((sp) => sp._id);
      if (ids.length > 0) {
        filter['items.san_pham_id'] = { $in: ids };
      } else {
        // Khong co san pham nao trong danh muc -> tra ve danh sach rong
        return res.json([]);
      }
    }

    let list = await DonHang.find(filter)
      .sort({ ngay_tao: -1 })
      .populate('nguoi_dung_id', 'ho_ten email so_dien_thoai')
      .populate('items.san_pham_id', 'ten');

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
      list.map((d) => {
        let muaHang = '';
        if (Array.isArray(d.items) && d.items.length > 0) {
          const first = d.items[0];
          const ten = first.san_pham_id?.ten || 'San pham';
          const soLuong = first.so_luong || 0;
          if (d.items.length === 1) {
            muaHang = `${ten} x${soLuong}`;
          } else {
            muaHang = `${ten} x${soLuong} + ${d.items.length - 1} sp khac`;
          }
        }

        return {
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
          lyDoHuy: d.ly_do_huy || null,
          lyDoHoan: d.ly_do_hoan || null,
          loiNhanAdminHoan: d.loi_nhan_admin_hoan || null,
          ngayTao: d.ngay_tao,
          muaHang,
        };
      })
    );
  } catch (err) {
    next(err);
  }
}

// GET /admin/don-hang/:orderId
// Chi tiet don hang cho admin
async function chiTietDonHangAdmin(req, res, next) {
  try {
    const { orderId } = req.params;

    if (!mongoose.isValidObjectId(orderId)) {
      return res.status(400).json({ message: 'orderId khong hop le' });
    }

    const donHang = await DonHang.findById(orderId)
      .populate('nguoi_dung_id', 'ho_ten email so_dien_thoai')
      .populate('items.san_pham_id', 'ten');

    if (!donHang) {
      return res.status(404).json({ message: 'Khong tim thay don hang' });
    }

    res.json({
      id: donHang._id,
      khachHang: donHang.nguoi_dung_id
        ? {
            id: donHang.nguoi_dung_id._id,
            hoTen: donHang.nguoi_dung_id.ho_ten,
            email: donHang.nguoi_dung_id.email,
            soDienThoai: donHang.nguoi_dung_id.so_dien_thoai,
          }
        : null,
      diaChiGiaoHang: donHang.dia_chi_giao_hang,
      ghiChu: donHang.ghi_chu,
      phuongThucThanhToan: donHang.phuong_thuc_thanh_toan,
      trangThaiDonHang: donHang.trang_thai_don_hang,
      trangThaiThanhToan: donHang.trang_thai_thanh_toan,
      tongTien: donHang.tong_tien,
      ngayTao: donHang.ngay_tao,
      lyDoHuy: donHang.ly_do_huy || null,
      lyDoHoan: donHang.ly_do_hoan || null,
      loiNhanAdminHoan: donHang.loi_nhan_admin_hoan || null,
      items: donHang.items.map((it) => ({
        sanPhamId: it.san_pham_id?._id || it.san_pham_id,
        tenSanPham: it.san_pham_id?.ten,
        hinhDaiDien: pickCover(it.san_pham_id),
        hinhAnh: it.san_pham_id?.hinh_anh || [],
        soLuong: it.so_luong,
        donGia: it.don_gia,
      })),
    });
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
    const { loiNhanAdmin } = req.body;

    if (!mongoose.isValidObjectId(orderId)) {
      return res.status(400).json({ message: 'orderId khong hop le' });
    }

    const donHang = await DonHang.findById(orderId);
    if (!donHang) {
      return res.status(404).json({ message: 'Khong tim thay don hang' });
    }

    if (donHang.da_tru_kho) {
      for (const it of donHang.items || []) {
        const spId = it.san_pham_id;
        const soLuong = it.so_luong || 0;
        if (!spId || soLuong <= 0) continue;
        await SanPham.updateOne(
          { _id: spId },
          { $inc: { da_ban: -soLuong }, $set: { ngay_cap_nhat: new Date() } }
        );
      }
      donHang.da_tru_kho = false;
    }

    // Đánh dấu đơn bị hoàn
    donHang.trang_thai_don_hang = 'HOAN_DON';
    donHang.loi_nhan_admin_hoan = loiNhanAdmin || donHang.loi_nhan_admin_hoan || '';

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
      lyDo: donHang.ly_do_hoan || null,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  danhSachDonHang,
  chiTietDonHangAdmin,
  capNhatTrangThaiDonHang,
  hoanDon,
};
