const mongoose = require('mongoose');
const DonHang = require('../models/DonHang');
const SanPham = require('../models/SanPham');
const NguoiDung = require('../models/NguoiDung');

// GET /admin/thong-ke/tong-quan
async function thongKeTongQuan(req, res, next) {
  try {
    // Tong so don hang
    const tongDonHang = await DonHang.countDocuments();

    // Tong doanh thu: chi tinh don THANH_CONG
    const aggDoanhThu = await DonHang.aggregate([
      { $match: { trang_thai_don_hang: 'THANH_CONG' } },
      { $group: { _id: null, tong: { $sum: '$tong_tien' } } },
    ]);
    const tongDoanhThu = aggDoanhThu[0]?.tong || 0;

    // Don theo trang thai
    const trangThaiCounts = await DonHang.aggregate([
      {
        $group: {
          _id: '$trang_thai_don_hang',
          count: { $sum: 1 },
          tongTien: { $sum: '$tong_tien' },
        },
      },
    ]);

    const byStatus = {};
    for (const st of trangThaiCounts) {
      byStatus[st._id] = { count: st.count, tongTien: st.tongTien };
    }

    const hoanThanh = byStatus.THANH_CONG?.count || 0;
    const dangXuLy =
      (byStatus.CHO_XAC_NHAN?.count || 0) +
      (byStatus.DA_XAC_NHAN?.count || 0) +
      (byStatus.DANG_GIAO?.count || 0) +
      (byStatus.DA_GIAO_CHO_XAC_NHAN?.count || 0);
    const dangGiao = byStatus.DANG_GIAO?.count || 0;
    const hoanDon = byStatus.HOAN_DON?.count || 0;

    const tiLeHoanThanh = tongDonHang > 0 ? (hoanThanh / tongDonHang) * 100 : 0;
    const donTrungBinh = hoanThanh > 0 ? (byStatus.THANH_CONG?.tongTien || 0) / hoanThanh : 0;

    // Tong san pham & khach hang
    const [tongSanPham, tongKhachHang, doanhThu6ThangAgg, donThanhCong] = await Promise.all([
      SanPham.countDocuments(),
      NguoiDung.countDocuments({ vai_tro: 'KHACH_HANG' }),
      // Doanh thu 6 thang gan nhat (chi tinh THANH_CONG)
      DonHang.aggregate([
        { $match: { trang_thai_don_hang: 'THANH_CONG' } },
        {
          $group: {
            _id: {
              year: { $year: '$ngay_tao' },
              month: { $month: '$ngay_tao' },
            },
            tong: { $sum: '$tong_tien' },
          },
        },
        { $sort: { '_id.year': -1, '_id.month': -1 } },
        { $limit: 6 },
      ]),
      // Lay danh sach don thanh cong de tinh doanh thu theo san pham / danh muc (don gian theo ten sp)
      DonHang.find({ trang_thai_don_hang: 'THANH_CONG' }).populate('items.san_pham_id', 'ten'),
    ]);

    // Sap xep lai doanh thu 6 thang theo chieu tang dan thoi gian de ve bieu do cho dep
    const doanhThu6ThangGanNhat = doanhThu6ThangAgg
      .map((r) => ({
        year: r._id.year,
        month: r._id.month,
        tong: r.tong,
      }))
      .sort((a, b) => (a.year === b.year ? a.month - b.month : a.year - b.year));

    const phanBoTrangThaiDonHang = Object.keys(byStatus).map((k) => ({
      trangThai: k,
      soLuong: byStatus[k].count || 0,
    }));

    // Doanh thu theo danh muc / san pham (o day don gian gom theo ten san pham)
    const doanhThuTheoDanhMucMap = new Map();
    for (const d of donThanhCong) {
      for (const it of d.items || []) {
        const ten = it.san_pham_id?.ten || 'Khac';
        const doanhThuItem = (it.don_gia || 0) * (it.so_luong || 0);
        const current = doanhThuTheoDanhMucMap.get(ten) || 0;
        doanhThuTheoDanhMucMap.set(ten, current + doanhThuItem);
      }
    }

    const doanhThuTheoDanhMuc = Array.from(doanhThuTheoDanhMucMap.entries()).map(([ten, tong]) => ({
      ten,
      tong,
    }));

    res.json({
      tongDoanhThu,
      tongDonHang,
      tongSanPham,
      tongKhachHang,
      donDangXuLy: dangXuLy,
      donDangGiao: dangGiao,
      donHoan: hoanDon,
      tiLeHoanThanh,
      donTrungBinh,
      doanhThu6ThangGanNhat,
      phanBoTrangThaiDonHang,
      doanhThuTheoDanhMuc,
      soDonThanhCong: hoanThanh,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  thongKeTongQuan,
};
