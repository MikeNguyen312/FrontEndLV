const { BinhLuan, KhachHang, SanPham } = require('../models');

class AdminCommentController {
  static async getAll(req, res) {
    try {
      const comments = await BinhLuan.findAll({
        include: [
          { model: KhachHang, attributes: ['HoTen', 'Email'] },
          { model: SanPham, attributes: ['Ten'] }
        ],
        order: [['NgayBinhLuan', 'DESC']]
      });
      res.json({ success: true, data: comments });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  static async delete(req, res) {
    try {
      const { id } = req.params;
      const deleted = await BinhLuan.destroy({ where: { ID_BinhLuan: id } });
      if (!deleted) return res.status(404).json({ success: false, message: 'Bình luận không tồn tại' });
      res.json({ success: true, message: 'Xóa bình luận thành công!' });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }
}

module.exports = AdminCommentController;

