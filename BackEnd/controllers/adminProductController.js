const { SanPham, BienThe, Mau, KichThuoc, Anh, sequelize } = require('../models');
const { determineGender } = require('../utils/genderRules');
const { generateNextId } = require('../utils/idGenerator');

class AdminProductController {
  static async getAll(req, res) {
    try {
      const products = await SanPham.findAll({
        include: [
          {
            model: BienThe,
            include: [Mau, KichThuoc, Anh]
          }
        ],
        order: [['ID_SanPham', 'ASC']]
      });
      res.json({ success: true, data: products });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Mã sản phẩm đã tồn tại', error: error.message });
    }
  }

  static async createProduct(req, res) {
    const t = await sequelize.transaction();

    try {
      const { Ten, Loai, GioiTinh, Hang, ThongTin, bienThe } = req.body;

      if (!Ten || !Loai || !Hang) {
        return res.status(400).json({ success: false, message: 'Thiếu thông tin bắt buộc' });
      }

      if (GioiTinh && !['Nam', 'Nữ', 'Unisex'].includes(GioiTinh)) {
        return res.status(400).json({ success: false, message: 'Giới tính sản phẩm không hợp lệ' });
      }
      
      const finalGender = determineGender({ GioiTinh, Ten, Loai, BienThes: bienThe });

      const ID_SanPham = await generateNextId({
        model: SanPham,
        idField: 'ID_SanPham',
        prefix: 'SP',
        transaction: t,
      });

      const sanPham = await SanPham.create({
        ID_SanPham,
        Ten,
        Loai,
        Hang,
        ThongTin,
        GioiTinh: finalGender
      }, { transaction: t });

      for (const bt of bienThe) {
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
          Gia: bt.Gia,
          SoLuong: bt.SoLuong
        }, { transaction: t });

        if (bt.mau) {
          for (const m of bt.mau) {
            await Mau.create({
              ID_BienThe: newBienThe.ID_BienThe,
              ID_Mau: m.ID_Mau,
              TenMau: m.TenMau
            }, { transaction: t });
          }
        }

        if (bt.kichThuoc) {
          for (const kt of bt.kichThuoc) {
            await KichThuoc.create({
              ID_BienThe: newBienThe.ID_BienThe,
              ID_KichThuoc: kt.ID_KichThuoc,
              TenKichThuoc: kt.TenKichThuoc
            }, { transaction: t });
          }
        }

        if (bt.anh) {
          for (const a of bt.anh) {
            await Anh.create({
              ID_BienThe: newBienThe.ID_BienThe,
              ID_Anh: a.ID_Anh,
              TenAnh: a.TenAnh
            }, { transaction: t });
          }
        }
      }

      await t.commit();
      res.status(201).json({ success: true, message: 'Thêm sản phẩm thành công!', data: sanPham });
    } catch (error) {
      await t.rollback();
      console.error('Lỗi thêm sản phẩm:', error);
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  static async updateProduct(req, res) {
    const t = await sequelize.transaction();
    try {
      const { id } = req.params;
      const { Ten, Loai, Hang, GioiTinh, ThongTin, bienThe } = req.body;
      console.log('[updateProduct] Called with id =', id);

      if (GioiTinh && !['Nam', 'Nữ', 'Unisex'].includes(GioiTinh)) {
        return res.status(400).json({ success: false, message: 'Giới tính sản phẩm không hợp lệ' });
      }
      const finalGender = determineGender({ GioiTinh, Ten, Loai, BienThes: bienThe });

      const sanPham = await SanPham.findByPk(id, { transaction: t });
      if (!sanPham) {
        await t.rollback();
        return res.status(404).json({ success: false, message: 'Sản phẩm không tồn tại' });
      }

      await sanPham.update(
        { Ten, Loai, Hang, ThongTin, GioiTinh: finalGender },
        { transaction: t }
      );

      await BienThe.destroy({ where: { ID_SanPham: id }, transaction: t });

      for (const bt of bienThe) {
        const ID_BienThe = await generateNextId({
          model: BienThe,
          idField: 'ID_BienThe',
          prefix: 'BT',
          padLength: 3,
          transaction: t,
        });

        const newBienThe = await BienThe.create({
          ID_BienThe,
          ID_SanPham: id,
          Gia: bt.Gia,
          SoLuong: bt.SoLuong
        }, { transaction: t });

        if (bt.mau) {
          for (const m of bt.mau) {
            await Mau.create({ ID_BienThe: newBienThe.ID_BienThe, ID_Mau: m.ID_Mau, TenMau: m.TenMau }, { transaction: t });
          }
        }
        if (bt.kichThuoc) {
          for (const kt of bt.kichThuoc) {
            await KichThuoc.create({ ID_BienThe: newBienThe.ID_BienThe, ID_KichThuoc: kt.ID_KichThuoc, TenKichThuoc: kt.TenKichThuoc }, { transaction: t });
          }
        }
        if (bt.anh) {
          for (const a of bt.anh) {
            await Anh.create({ ID_BienThe: newBienThe.ID_BienThe, ID_Anh: a.ID_Anh, TenAnh: a.TenAnh }, { transaction: t });
          }
        }
      }

      await t.commit();
      res.json({ success: true, message: 'Cập nhật sản phẩm thành công!' });
    } catch (error) {
      await t.rollback();
      console.error('Lỗi cập nhật sản phẩm:', error);
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  static async deleteProduct(req, res) {
    const t = await sequelize.transaction();
    try {
      const { id } = req.params;

      const deleted = await SanPham.destroy({
        where: { ID_SanPham: id },
        transaction: t
      });

      if (!deleted) {
        await t.rollback();
        return res.status(404).json({ success: false, message: 'Sản phẩm không tồn tại' });
      }

      await t.commit();
      res.json({ success: true, message: 'Xóa sản phẩm thành công!' });
    } catch (error) {
      await t.rollback();
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }
}

module.exports = AdminProductController;