const jwt = require('jsonwebtoken');
const NguoiDung = require('../models/NguoiDung');

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    return res.status(401).json({ message: 'Chua dang nhap' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'default_secret');
    req.user = {
      id: payload.id,
      email: payload.email,
      vaiTro: payload.vaiTro,
    };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token khong hop le hoac het han' });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.vaiTro !== role) {
      return res.status(403).json({ message: 'Khong co quyen truy cap' });
    }
    next();
  };
}

async function attachCurrentUser(req, res, next) {
  try {
    if (!req.user || !req.user.id) return next();
    const user = await NguoiDung.findById(req.user.id).select('-mat_khau_hash');
    if (!user) return next();
    req.currentUser = user;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  requireAuth,
  requireRole,
  attachCurrentUser,
};
