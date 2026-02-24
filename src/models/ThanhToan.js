const mongoose = require('mongoose');

const RefundSchema = new mongoose.Schema(
  {
    trang_thai: { type: String, enum: ['CHUA_HOAN', 'DA_HOAN'], default: 'CHUA_HOAN' },
    so_tien_hoan: { type: Number, default: 0 },
    refund_to: { type: String, default: null },
    refunded_at: { type: Date, default: null },
  },
  { _id: false }
);

const ThanhToanSchema = new mongoose.Schema(
  {
    don_hang_id: { type: mongoose.Schema.Types.ObjectId, ref: 'DonHang', required: true },
    nguoi_dung_id: { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung', required: true },
    phuong_thuc: { type: String, enum: ['COD', 'VISA'], required: true },
    trang_thai: { type: String, enum: ['CHUA_THANH_TOAN', 'DA_THANH_TOAN', 'DA_HOAN_TIEN'], required: true },
    so_tien: { type: Number, required: true },
    card_last4: { type: String },
    ten_chu_the: { type: String },
    exp_thang: { type: Number },
    exp_nam: { type: Number },
    paid_at: { type: Date },
    refund: { type: RefundSchema, default: () => ({}) },
    ngay_tao: { type: Date, default: Date.now },
    ngay_cap_nhat: { type: Date, default: Date.now },
  },
  {
    collection: 'thanh_toan',
  }
);

module.exports = mongoose.model('ThanhToan', ThanhToanSchema);
