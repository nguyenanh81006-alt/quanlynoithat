const DanhMuc = require('../models/DanhMuc');

// GET /danh-muc
async function getDanhMucList(req, res, next) {
  try {
    const danhMuc = await DanhMuc.find().sort({ ten: 1 });
    res.json(danhMuc.map((dm) => ({
      id: dm._id,
      ten: dm.ten,
      slug: dm.slug,
    })));
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDanhMucList,
};
