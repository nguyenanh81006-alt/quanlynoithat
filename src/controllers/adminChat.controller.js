const mongoose = require('mongoose');
const Chat = require('../models/Chat');

// GET /admin/chat
async function danhSachChat(req, res, next) {
  try {
    const list = await Chat.find()
      .sort({ ngay_cap_nhat: -1 })
      .populate('khach_id', 'ho_ten email so_dien_thoai')
      .populate('nhan_vien_id', 'ho_ten email');

    res.json(
      list.map((c) => ({
        id: c._id,
        trangThai: c.trang_thai,
        khach: c.khach_id
          ? {
              id: c.khach_id._id,
              hoTen: c.khach_id.ho_ten,
              email: c.khach_id.email,
              soDienThoai: c.khach_id.so_dien_thoai,
            }
          : null,
        nhanVien: c.nhan_vien_id
          ? {
              id: c.nhan_vien_id._id,
              hoTen: c.nhan_vien_id.ho_ten,
              email: c.nhan_vien_id.email,
            }
          : null,
        soTinNhan: c.tin_nhan.length,
        soTinNhanAdminDaXem: c.so_tin_nhan_admin_da_xem || 0,
        ngayTao: c.ngay_tao,
        ngayCapNhat: c.ngay_cap_nhat,
      }))
    );
  } catch (err) {
    next(err);
  }
}

// GET /admin/chat/:chatId/tin-nhan
async function xemTinNhanAdmin(req, res, next) {
  try {
    const { chatId } = req.params;

    if (!mongoose.isValidObjectId(chatId)) {
      return res.status(400).json({ message: 'chatId khong hop le' });
    }

    const chat = await Chat.findById(chatId)
      .populate('khach_id', 'ho_ten email so_dien_thoai')
      .populate('nhan_vien_id', 'ho_ten email');

    if (!chat) {
      return res.status(404).json({ message: 'Khong tim thay cuoc chat' });
    }

    // Admin da xem tat ca tin nhan hien co -> cap nhat so_tin_nhan_admin_da_xem
    const currentCount = Array.isArray(chat.tin_nhan) ? chat.tin_nhan.length : 0;
    chat.so_tin_nhan_admin_da_xem = currentCount;
    chat.ngay_cap_nhat = new Date();
    await chat.save();

    res.json({
      id: chat._id,
      trangThai: chat.trang_thai,
      khach: chat.khach_id
        ? {
            id: chat.khach_id._id,
            hoTen: chat.khach_id.ho_ten,
            email: chat.khach_id.email,
            soDienThoai: chat.khach_id.so_dien_thoai,
          }
        : null,
      nhanVien: chat.nhan_vien_id
        ? {
            id: chat.nhan_vien_id._id,
            hoTen: chat.nhan_vien_id.ho_ten,
            email: chat.nhan_vien_id.email,
          }
        : null,
      tinNhan: chat.tin_nhan.map((m) => ({
        nguoiGuiId: m.nguoi_gui_id,
        vaiTro: m.vai_tro,
        noiDung: m.noi_dung,
        thoiGian: m.thoi_gian,
      })),
    });
  } catch (err) {
    next(err);
  }
}

// POST /admin/chat/:chatId/tin-nhan
// Body: { noiDung }
async function adminGuiTinNhan(req, res, next) {
  try {
    const adminId = req.user.id;
    const { chatId } = req.params;
    const { noiDung } = req.body;

    if (!noiDung || !noiDung.trim()) {
      return res.status(400).json({ message: 'noiDung la bat buoc' });
    }
    if (!mongoose.isValidObjectId(chatId)) {
      return res.status(400).json({ message: 'chatId khong hop le' });
    }

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: 'Khong tim thay cuoc chat' });
    }

    if (chat.trang_thai !== 'DANG_MO') {
      return res.status(400).json({ message: 'Cuoc chat da dong' });
    }

    // Nếu chưa có nhân_vien_id, gán admin hiện tại vào
    if (!chat.nhan_vien_id) {
      chat.nhan_vien_id = adminId;
    }

    chat.tin_nhan.push({
      nguoi_gui_id: adminId,
      vai_tro: 'ADMIN',
      noi_dung: noiDung.trim(),
      thoi_gian: new Date(),
    });
    chat.ngay_cap_nhat = new Date();

    await chat.save();

    res.status(201).json({ message: 'Da gui tin nhan den khach' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  danhSachChat,
  xemTinNhanAdmin,
  adminGuiTinNhan,
};
