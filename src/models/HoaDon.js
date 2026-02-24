const mongoose = require('mongoose');

const HoaDonSchema = new mongoose.Schema(
  {
    don_hang_id: { type: mongoose.Schema.Types.ObjectId, ref: 'DonHang', required: true },
    nguoi_dung_id: { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung', required: true },
    so_hoa_don: { type: String, required: true },
    tong_tien: { type: Number, required: true },
    phuong_thuc_thanh_toan: { type: String, enum: ['COD', 'VISA'], required: true },
    trang_thai_thanh_toan: {
      type: String,
      enum: ['CHUA_THANH_TOAN', 'DA_THANH_TOAN', 'DA_HOAN_TIEN'],
      required: true,
    },
    ngay_xuat: { type: Date },
    da_xuat: { type: Boolean, default: false },
    ngay_tao: { type: Date, default: Date.now },
    ngay_cap_nhat: { type: Date, default: Date.now },
  },
  {
    collection: 'hoa_don',
  }
);

module.exports = mongoose.model('HoaDon', HoaDonSchema);
