const mongoose = require('mongoose');
const Chat = require('../models/Chat');

// POST /chat
// Tạo cuộc chat mới (khách hàng chủ động hỏi)
// Body: { noiDung } (tin nhắn đầu tiên)
async function taoChat(req, res, next) {
  try {
    const userId = req.user.id;
    const { noiDung } = req.body;

    if (!noiDung || !noiDung.trim()) {
      return res.status(400).json({ message: 'noiDung la bat buoc' });
    }

    const chat = await Chat.create({
      khach_id: userId,
      trang_thai: 'DANG_MO',
      tin_nhan: [
        {
          nguoi_gui_id: userId,
          vai_tro: 'KHACH_HANG',
          noi_dung: noiDung.trim(),
        },
      ],
    });

    res.status(201).json({
      id: chat._id,
      trangThai: chat.trang_thai,
    });
  } catch (err) {
    next(err);
  }
}

// GET /chat/:chatId/tin-nhan
async function xemTinNhan(req, res, next) {
  try {
    const userId = req.user.id;
    const { chatId } = req.params;

    if (!mongoose.isValidObjectId(chatId)) {
      return res.status(400).json({ message: 'chatId khong hop le' });
    }

    const chat = await Chat.findOne({ _id: chatId, khach_id: userId });
    if (!chat) {
      return res.status(404).json({ message: 'Khong tim thay cuoc chat' });
    }

    res.json({
      id: chat._id,
      trangThai: chat.trang_thai,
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

// POST /chat/:chatId/tin-nhan
// Body: { noiDung }
async function guiTinNhan(req, res, next) {
  try {
    const userId = req.user.id;
    const { chatId } = req.params;
    const { noiDung } = req.body;

    if (!noiDung || !noiDung.trim()) {
      return res.status(400).json({ message: 'noiDung la bat buoc' });
    }

    if (!mongoose.isValidObjectId(chatId)) {
      return res.status(400).json({ message: 'chatId khong hop le' });
    }

    const chat = await Chat.findOne({ _id: chatId, khach_id: userId });
    if (!chat) {
      return res.status(404).json({ message: 'Khong tim thay cuoc chat' });
    }

    if (chat.trang_thai !== 'DANG_MO') {
      return res.status(400).json({ message: 'Cuoc chat da dong' });
    }

    chat.tin_nhan.push({
      nguoi_gui_id: userId,
      vai_tro: 'KHACH_HANG',
      noi_dung: noiDung.trim(),
      thoi_gian: new Date(),
    });
    chat.ngay_cap_nhat = new Date();

    await chat.save();

    res.status(201).json({ message: 'Gui tin nhan thanh cong' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  taoChat,
  xemTinNhan,
  guiTinNhan,
};
