// controllers/customerController.js
const { KhachHang } = require('../models');
const bcrypt = require('bcrypt');
const { Op } = require('sequelize');
const { generateNextId } = require('../utils/idGenerator');

class CustomerController {
  static async create(req, res) {
    try {
      const { HoTen, GioiTinh = 'Khác', SoDienThoai, Email, Password, DiaChi } = req.body;

      if (!HoTen || !SoDienThoai || !Email || !DiaChi) {
        return res.status(400).json({ success: false, message: 'Vui lòng điền đầy đủ thông tin bắt buộc.' });
      }

      const existing = await KhachHang.findOne({
        where: {
          [Op.or]: [{ Email }, { SoDienThoai }]
        }
      });

      if (existing) {
        return res.status(400).json({ success: false, message: 'Email hoặc số điện thoại đã tồn tại.' });
      }

      const ID_KhachHang = await generateNextId({
        model: KhachHang,
        idField: 'ID_KhachHang',
        prefix: 'KH'
      });

      const rawPassword = Password && Password.trim().length >= 6 ? Password : '12345678';
      const hashedPassword = await bcrypt.hash(rawPassword, 10);

      await KhachHang.create({
        ID_KhachHang,
        HoTen,
        GioiTinh,
        SoDienThoai,
        Email,
        Password: hashedPassword,
        DiaChi
      });

      res.status(201).json({
        success: true,
        message: `Tạo khách hàng thành công${Password ? '' : ' (mật khẩu mặc định: 12345678)'}`,
        data: { ID_KhachHang }
      });
    } catch (error) {
      console.error('Create customer error:', error);
      res.status(500).json({ success: false, message: 'Lỗi server' });
    }
  }

  static async getAll(req, res) {
    try {
      const customers = await KhachHang.findAll({
        attributes: ['ID_KhachHang', 'HoTen', 'SoDienThoai', 'Email', 'DiaChi']
      });
      res.json({ success: true, data: customers });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Lỗi server' });
    }
  }

  static async delete(req, res) {
    try {
      const { id } = req.params;
      const deleted = await KhachHang.destroy({ where: { ID_KhachHang: id } });
      if (!deleted) return res.status(404).json({ success: false, message: 'Không tìm thấy khách hàng' });
      res.json({ success: true, message: 'Xóa thành công!' });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Lỗi server' });
    }
  }
}

module.exports = CustomerController;