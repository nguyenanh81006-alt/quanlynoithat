const mongoose = require('mongoose');

const TinNhanSchema = new mongoose.Schema(
  {
    nguoi_gui_id: { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung', required: true },
    vai_tro: { type: String, enum: ['ADMIN', 'KHACH_HANG'], required: true },
    noi_dung: { type: String, required: true },
    thoi_gian: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ChatSchema = new mongoose.Schema(
  {
    khach_id: { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung', required: true },
    nhan_vien_id: { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung' },
    trang_thai: { type: String, enum: ['DANG_MO', 'DONG'], default: 'DANG_MO' },
    tin_nhan: [TinNhanSchema],
    so_tin_nhan_admin_da_xem: { type: Number, default: 0 },
    ngay_tao: { type: Date, default: Date.now },
    ngay_cap_nhat: { type: Date, default: Date.now },
  },
  {
    collection: 'chat',
  }
);

module.exports = mongoose.model('Chat', ChatSchema);
