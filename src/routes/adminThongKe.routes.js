const express = require('express');
const { thongKeTongQuan } = require('../controllers/adminThongKe.controller');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Tong quan dashboard admin
router.get('/admin/thong-ke/tong-quan', requireAuth, requireRole('ADMIN'), thongKeTongQuan);

module.exports = router;
