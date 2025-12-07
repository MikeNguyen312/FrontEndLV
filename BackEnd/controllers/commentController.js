const { BinhLuan, KhachHang, SanPham, sequelize } = require('../models');

class CommentController {
  static async create(req, res) {
    const t = await sequelize.transaction();
    try {
      const { id: ID_SanPham } = req.params;
      const { ID_KhachHang, NoiDung, DanhGia } = req.body;

      const sanPham = await SanPham.findByPk(ID_SanPham);
      if (!sanPham) {
        await t.rollback();
        return res.status(404).json({ success: false, message: 'Sản phẩm không tồn tại' });
      }

      const khachHang = await KhachHang.findByPk(ID_KhachHang);
      if (!khachHang) {
        await t.rollback();
        return res.status(404).json({ success: false, message: 'Khách hàng không tồn tại' });
      }

      const binhLuan = await BinhLuan.create({
        ID_BinhLuan: `BL${Date.now()}`,
        ID_KhachHang,
        ID_SanPham,
        NgayBinhLuan: new Date().toISOString().slice(0, 10), 
        NoiDung,
        DanhGia
      }, { transaction: t });

      await t.commit();
      res.status(201).json({ success: true, message: 'Thêm bình luận thành công!', data: binhLuan });
    } catch (error) {
      await t.rollback();
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  static async update(req, res) {
    const t = await sequelize.transaction();
    try {
      const { id } = req.params;
      const { NoiDung, DanhGia, ID_KhachHang } = req.body;

      const binhLuan = await BinhLuan.findByPk(id);
      if (!binhLuan) {
        await t.rollback();
        return res.status(404).json({ success: false, message: 'Bình luận không tồn tại' });
      }

      if (binhLuan.ID_KhachHang !== ID_KhachHang) {
        await t.rollback();
        return res.status(403).json({ success: false, message: 'Bạn không có quyền sửa bình luận này' });
      }

      await binhLuan.update({ NoiDung, DanhGia }, { transaction: t });
      await t.commit();
      res.json({ success: true, message: 'Cập nhật bình luận thành công!' });
    } catch (error) {
      await t.rollback();
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  static async delete(req, res) {
    const t = await sequelize.transaction();
    try {
      const { id } = req.params;
      const { ID_KhachHang, isAdmin } = req.body;

      const binhLuan = await BinhLuan.findByPk(id);
      if (!binhLuan) {
        await t.rollback();
        return res.status(404).json({ success: false, message: 'Bình luận không tồn tại' });
      }

      if (binhLuan.ID_KhachHang !== ID_KhachHang && !isAdmin) {
        await t.rollback();
        return res.status(403).json({ success: false, message: 'Bạn không có quyền xóa bình luận này' });
      }

      await binhLuan.destroy({ transaction: t });
      await t.commit();
      res.json({ success: true, message: 'Xóa bình luận thành công!' });
    } catch (error) {
      await t.rollback();
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  static async getByProduct(req, res) {
    try {
      const { id } = req.params;

      const comments = await BinhLuan.findAll({
        where: { ID_SanPham: id },
        include: [
          { model: KhachHang, attributes: ['HoTen'] }
        ],
        order: [['NgayBinhLuan', 'DESC']]
      });

      res.json({ success: true, data: comments });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }
}

module.exports = CommentController;