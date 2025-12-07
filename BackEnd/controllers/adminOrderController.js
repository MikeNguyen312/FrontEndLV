const { DonHang, ChiTietDonHang, SanPham, KhachHang, sequelize } = require('../models');

class AdminOrderController {
  static async getAll(req, res) {
    try {
      const orders = await DonHang.findAll({
        include: [
          { model: KhachHang, attributes: ['HoTen', 'SoDienThoai'] },
          { model: ChiTietDonHang, include: [SanPham] }
        ],
        order: [['NgayDat', 'DESC']]
      });
      res.json({ success: true, data: orders });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Lỗi server' });
    }
  }

  static async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { TrangThai } = req.body;
      const updated = await DonHang.update({ TrangThai }, { where: { ID_DonHang: id } });
      if (!updated[0]) return res.status(404).json({ success: false, message: 'Đơn hàng không tồn tại' });
      res.json({ success: true, message: 'Cập nhật trạng thái thành công!' });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Lỗi server' });
    }
  }

  static async delete(req, res) {
    const t = await sequelize.transaction();
    try {
      const { id } = req.params;
      await ChiTietDonHang.destroy({ where: { ID_DonHang: id }, transaction: t });
      const deleted = await DonHang.destroy({ where: { ID_DonHang: id }, transaction: t });
      if (!deleted) {
        await t.rollback();
        return res.status(404).json({ success: false, message: 'Đơn hàng không tồn tại' });
      }
      await t.commit();
      res.json({ success: true, message: 'Xóa đơn hàng thành công!' });
    } catch (error) {
      await t.rollback();
      res.status(500).json({ success: false, message: 'Lỗi server' });
    }
  }
}

module.exports = AdminOrderController;