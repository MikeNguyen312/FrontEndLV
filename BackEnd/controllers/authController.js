// controllers/authController.js
const { KhachHang } = require('../models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { generateNextId } = require('../utils/idGenerator');
const { JWT_SECRET } = process.env;

class AuthController {
  static async register(req, res) {
    try {
      const { HoTen, GioiTinh, SoDienThoai, Email, Password, DiaChi } = req.body;

      if (!HoTen || !SoDienThoai || !Email || !Password || !DiaChi) {
        return res.status(400).json({ success: false, message: 'Thiếu thông tin bắt buộc' });
      }

      if (GioiTinh && !['Nam', 'Nữ', 'Khác'].includes(GioiTinh)) {
        return res.status(400).json({ success: false, message: 'Giới tính khách hàng không hợp lệ' });
      }
      const exist = await KhachHang.findOne({
        where: { [require('sequelize').Op.or]: [{ Email }, { SoDienThoai }] }
      });
      if (exist) return res.status(400).json({ success: false, message: 'Email hoặc SĐT đã tồn tại' });

      const ID_KhachHang = await generateNextId({
        model: KhachHang,
        idField: 'ID_KhachHang',
        prefix: 'KH'
      });

      const hashed = await bcrypt.hash(Password, 10);
      await KhachHang.create({
        ID_KhachHang,
        HoTen,
        GioiTinh: GioiTinh || 'Khác',
        SoDienThoai,
        Email,
        Password: hashed,
        DiaChi
      });
      res.status(201).json({ success: true, message: 'Đăng ký thành công!' });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  static async login(req, res) {
    try {
    const { Email, Password } = req.body; // PHẢI LÀ Email, Password

    if (!Email || !Password) {
      return res.status(400).json({ success: false, message: 'Thiếu email hoặc mật khẩu' });
    }

    const user = await KhachHang.findOne({ where: { Email } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Email không tồn tại' });
    }

    const isMatch = await bcrypt.compare(Password, user.Password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Mật khẩu sai' });
    }

    // Check if user is admin
    const isAdmin = user.Email === 'admin@sportshop.vn';

    // Generate JWT token
    const token = jwt.sign(
      {
        ID_KhachHang: user.ID_KhachHang,
        Email: user.Email,
        isAdmin: isAdmin
      },
      JWT_SECRET || 'your-secret-key-change-in-production',
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      token: token,
      user: {
        ID_KhachHang: user.ID_KhachHang,
        HoTen: user.HoTen,
        Email: user.Email,
        isAdmin: isAdmin
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
  }

  static async profile(req, res) {
    try {
      const kh = await KhachHang.findByPk(req.user.ID_KhachHang, {
        attributes: ['ID_KhachHang', 'HoTen', 'SoDienThoai', 'Email', 'DiaChi']
      });
      res.json({ success: true, data: kh });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Lỗi server' });
    }
  }

  static async updateProfile(req, res) {
    try {
      const { HoTen, SoDienThoai, DiaChi } = req.body;
      await KhachHang.update({ HoTen, SoDienThoai, DiaChi }, {
        where: { ID_KhachHang: req.user.ID_KhachHang }
      });
      res.json({ success: true, message: 'Cập nhật thành công!' });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Lỗi server' });
    }
  }
}

module.exports = AuthController;