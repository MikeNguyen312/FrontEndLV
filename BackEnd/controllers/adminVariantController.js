const { BienThe, Mau, KichThuoc, Anh, sequelize } = require('../models');
const { generateNextId } = require('../utils/idGenerator');

class AdminVariantController {
  static async getByProduct(req, res) {
    try {
      const { productId } = req.params;
      const variants = await BienThe.findAll({
        where: { ID_SanPham: productId },
        include: [Mau, KichThuoc, Anh],
        order: [['ID_BienThe', 'ASC']]
      });
      return res.json({ success: true, data: variants });
    } catch (error) {
      console.error('Lỗi lấy biến thể:', error);
      return res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  static async create(req, res) {
    const t = await sequelize.transaction();
    try {
      const { ID_SanPham, Gia, SoLuong, mau, kichThuoc, anh } = req.body;

      if (!ID_SanPham || Gia == null || SoLuong == null) {
        await t.rollback();
        return res.status(400).json({ success: false, message: 'Thiếu thông tin bắt buộc của biến thể' });
      }

      const ID_BienThe = await generateNextId({
        model: BienThe,
        idField: 'ID_BienThe',
        prefix: 'BT',
        padLength: 3,
        transaction: t,
      });

      const newBienThe = await BienThe.create({
        ID_BienThe,
        ID_SanPham,
        Gia,
        SoLuong
      }, { transaction: t });

      if (mau && Array.isArray(mau)) {
        for (const m of mau) {
          await Mau.create({
            ID_BienThe: newBienThe.ID_BienThe,
            ID_Mau: m.ID_Mau,
            TenMau: m.TenMau
          }, { transaction: t });
        }
      }

      if (kichThuoc && Array.isArray(kichThuoc)) {
        for (const kt of kichThuoc) {
          await KichThuoc.create({
            ID_BienThe: newBienThe.ID_BienThe,
            ID_KichThuoc: kt.ID_KichThuoc,
            TenKichThuoc: kt.TenKichThuoc
          }, { transaction: t });
        }
      }

      if (anh && Array.isArray(anh)) {
        for (const a of anh) {
          await Anh.create({
            ID_BienThe: newBienThe.ID_BienThe,
            ID_Anh: a.ID_Anh,
            TenAnh: a.TenAnh
          }, { transaction: t });
        }
      }

      await t.commit();
      return res.status(201).json({ success: true, message: 'Thêm biến thể thành công!', data: newBienThe });
    } catch (error) {
      await t.rollback();
      console.error('Lỗi thêm biến thể:', error);
      return res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  static async update(req, res) {
    const t = await sequelize.transaction();
    try {
      const { id } = req.params; // ID_BienThe
      const { Gia, SoLuong, mau, kichThuoc, anh } = req.body;

      const [updated] = await BienThe.update({
        Gia,
        SoLuong
      }, {
        where: { ID_BienThe: id },
        transaction: t
      });

      if (!updated) {
        await t.rollback();
        return res.status(404).json({ success: false, message: 'Biến thể không tồn tại' });
      }

      await Mau.destroy({ where: { ID_BienThe: id }, transaction: t });
      await KichThuoc.destroy({ where: { ID_BienThe: id }, transaction: t });
      await Anh.destroy({ where: { ID_BienThe: id }, transaction: t });

      if (mau && Array.isArray(mau)) {
        for (const m of mau) {
          await Mau.create({
            ID_BienThe: id,
            ID_Mau: m.ID_Mau,
            TenMau: m.TenMau
          }, { transaction: t });
        }
      }

      if (kichThuoc && Array.isArray(kichThuoc)) {
        for (const kt of kichThuoc) {
          await KichThuoc.create({
            ID_BienThe: id,
            ID_KichThuoc: kt.ID_KichThuoc,
            TenKichThuoc: kt.TenKichThuoc
          }, { transaction: t });
        }
      }

      if (anh && Array.isArray(anh)) {
        for (const a of anh) {
          await Anh.create({
            ID_BienThe: id,
            ID_Anh: a.ID_Anh,
            TenAnh: a.TenAnh
          }, { transaction: t });
        }
      }

      await t.commit();
      return res.json({ success: true, message: 'Cập nhật biến thể thành công!' });
    } catch (error) {
      await t.rollback();
      console.error('Lỗi cập nhật biến thể:', error);
      return res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  static async delete(req, res) {
    const t = await sequelize.transaction();
    try {
      const { id } = req.params; // ID_BienThe

      const deleted = await BienThe.destroy({
        where: { ID_BienThe: id },
        transaction: t
      });

      if (!deleted) {
        await t.rollback();
        return res.status(404).json({ success: false, message: 'Biến thể không tồn tại' });
      }

      await t.commit();
      return res.json({ success: true, message: 'Xóa biến thể thành công!' });
    } catch (error) {
      await t.rollback();
      console.error('Lỗi xóa biến thể:', error);
      return res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }
}

module.exports = AdminVariantController;
