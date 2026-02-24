const express = require('express');
const { getDanhMucList } = require('../controllers/danhMuc.controller');

const router = express.Router();

// GET /danh-muc
router.get('/', getDanhMucList);

module.exports = router;
