const mongoose = require('mongoose');
const Chat = require('../models/Chat');
const NguoiDung = require('../models/NguoiDung');

const AUTO_REPLY_TEXT =
  'Đã nhận tin nhắn khi nào online mình sẽ trả lời !\n*Đây là tin nhắn tự động.';

function pickNoiDung(body) {
  if (!body) return '';
  const candidates = [body.noiDung, body.noi_dung, body.message, body.text, body.content];
  for (const v of candidates) {
    if (typeof v === 'string' && v.trim() !== '') {
      return v.trim();
    }
  }
  return '';
}

// POST /chat
// Tạo cuộc chat mới (khách hàng chủ động hỏi)
// Body: { noiDung } (tin nhắn đầu tiên)
async function taoChat(req, res, next) {
  try {
    const userId = req.user.id;
    const noiDung = pickNoiDung(req.body);

    if (!noiDung) {
      return res.status(400).json({ message: 'noiDung (hoac message/text) la bat buoc' });
    }

    const chat = await Chat.create({
      khach_id: userId,
      trang_thai: 'DANG_MO',
      tin_nhan: [
        {
          nguoi_gui_id: userId,
          vai_tro: 'KHACH_HANG',
          noi_dung: noiDung,
        },
      ],
    });

    const admin = await NguoiDung.findOne({ vai_tro: 'ADMIN' }).select('_id').lean();
    if (admin && admin._id) {
      chat.tin_nhan.push({
        nguoi_gui_id: admin._id,
        vai_tro: 'ADMIN',
        noi_dung: AUTO_REPLY_TEXT,
        thoi_gian: new Date(),
      });
      chat.ngay_cap_nhat = new Date();
      await chat.save();
    }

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
    const noiDung = pickNoiDung(req.body);

    if (!noiDung) {
      return res.status(400).json({ message: 'noiDung (hoac message/text) la bat buoc' });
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
      noi_dung: noiDung,
      thoi_gian: new Date(),
    });

    const now = Date.now();
    const lastAuto = Array.isArray(chat.tin_nhan)
      ? [...chat.tin_nhan]
          .reverse()
          .find((m) => m && m.vai_tro === 'ADMIN' && m.noi_dung === AUTO_REPLY_TEXT)
      : null;
    const lastAutoTime = lastAuto && lastAuto.thoi_gian ? new Date(lastAuto.thoi_gian).getTime() : 0;
    const shouldAutoReply = !lastAutoTime || now - lastAutoTime > 5 * 60 * 1000;

    if (shouldAutoReply) {
      const admin = await NguoiDung.findOne({ vai_tro: 'ADMIN' }).select('_id').lean();
      if (admin && admin._id) {
        chat.tin_nhan.push({
          nguoi_gui_id: admin._id,
          vai_tro: 'ADMIN',
          noi_dung: AUTO_REPLY_TEXT,
          thoi_gian: new Date(),
        });
      }
    }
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
