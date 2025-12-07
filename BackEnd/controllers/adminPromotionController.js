const { KhuyenMai, SanPham, sequelize } = require('../models');
const { generateNextId } = require('../utils/idGenerator');

class AdminPromotionController {
  static async create(req, res) {
    const t = await sequelize.transaction();
    try {
      const { ID_SanPham, TenKhuyenMai, TyLeGiam, NgayBatDau, NgayKetThuc } = req.body;

      const ID_KhuyenMai = await generateNextId({
        model: KhuyenMai,
        idField: 'ID_KhuyenMai',
        prefix: 'KM'
      });

      const km = await KhuyenMai.create({
        ID_KhuyenMai,
        ID_SanPham: ID_SanPham || null,
        TenKhuyenMai,
        TyLeGiam,
        NgayBatDau,
        NgayKetThuc
      }, { transaction: t });

      await t.commit();
      res.status(201).json({ success: true, message: 'Thêm khuyến mãi thành công!', data: km });
    } catch (error) {
      await t.rollback();
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  static async update(req, res) {
    const t = await sequelize.transaction();
    try {
      const { id } = req.params;
      const { TenKhuyenMai, TyLeGiam, NgayBatDau, NgayKetThuc, ID_SanPham } = req.body;

      const [updated] = await KhuyenMai.update({
        TenKhuyenMai, TyLeGiam, NgayBatDau, NgayKetThuc, ID_SanPham: ID_SanPham || null
      }, {
        where: { ID_KhuyenMai: id },
        transaction: t
      });

      if (!updated) {
        await t.rollback();
        return res.status(404).json({ success: false, message: 'Khuyến mãi không tồn tại' });
      }

      await t.commit();
      res.json({ success: true, message: 'Cập nhật khuyến mãi thành công!' });
    } catch (error) {
      await t.rollback();
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  static async delete(req, res) {
    const t = await sequelize.transaction();
    try {
      const { id } = req.params;

      const deleted = await KhuyenMai.destroy({
        where: { ID_KhuyenMai: id },
        transaction: t
      });

      if (!deleted) {
        await t.rollback();
        return res.status(404).json({ success: false, message: 'Khuyến mãi không tồn tại' });
      }

      await t.commit();
      res.json({ success: true, message: 'Xóa khuyến mãi thành công!' });
    } catch (error) {
      await t.rollback();
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  static async getAll(req, res) {
    try {
      const promotions = await KhuyenMai.findAll({
        include: [{ model: SanPham, attributes: ['Ten'] }]
      });
      res.json({ success: true, data: promotions });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }
}

module.exports = AdminPromotionController;