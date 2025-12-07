const { GioHang, BienThe, SanPham, Anh, Mau, KichThuoc, KhuyenMai, sequelize } = require('../models');
const { Op } = require('sequelize');

class CartController {
  // Get all cart items for the logged-in user
  static async getAll(req, res) {
    try {
      const { ID_KhachHang } = req.user;

      const cartItems = await GioHang.findAll({
        where: { ID_KhachHang },
        include: [
          {
            model: BienThe,
            include: [
              { model: Anh, limit: 1 },
              { model: Mau, limit: 1 },
              { model: KichThuoc, limit: 1 }
            ]
          },
          {
            model: SanPham,
            include: [
              {
                model: KhuyenMai,
                where: {
                  NgayBatDau: { [Op.lte]: new Date() },
                  NgayKetThuc: { [Op.gte]: new Date() }
                },
                required: false
              }
            ]
          }
        ]
      });

      const result = cartItems.map(item => {
        const cartItem = item.toJSON();
        const bienThe = cartItem.BienThe;
        const sanPham = cartItem.SanPham;
        const giaGoc = Number(bienThe.Gia);
        const km = sanPham.KhuyenMais && sanPham.KhuyenMais.length > 0 ? sanPham.KhuyenMais[0] : null;
        const giaKM = km ? Math.round(giaGoc * (1 - km.TyLeGiam / 100)) : null;
        const giaBan = giaKM || giaGoc;

        // Handle both Anh (singular) and Anhs (plural) from Sequelize
        const images = bienThe.Anhs || bienThe.Anh || [];
        const firstImage = images.length > 0 ? images[0] : null;
        const hinhAnh = firstImage ? firstImage.TenAnh : null;

        // Handle both Mau (singular) and Maus (plural)
        const maus = bienThe.Maus || bienThe.Mau || [];
        const firstMau = maus.length > 0 ? maus[0] : null;
        const mau = cartItem.Mau || (firstMau ? firstMau.TenMau : null);

        // Handle both KichThuoc (singular) and KichThuocs (plural)
        const kichThuocs = bienThe.KichThuocs || bienThe.KichThuoc || [];
        const firstKichThuoc = kichThuocs.length > 0 ? kichThuocs[0] : null;
        const kichThuoc = cartItem.KichThuoc || (firstKichThuoc ? firstKichThuoc.TenKichThuoc : null);

        return {
          ID_GioHang: cartItem.ID_GioHang,
          ID_BienThe: cartItem.ID_BienThe,
          ID_SanPham: cartItem.ID_SanPham,
          SoLuong: cartItem.SoLuong,
          TenSanPham: sanPham.Ten,
          HinhAnh: hinhAnh,
          Mau: mau,
          KichThuoc: kichThuoc,
          Gia: giaBan,
          GiaGoc: giaGoc,
          GiaKM: giaKM,
          TyLeGiam: km ? km.TyLeGiam : 0,
          ThanhTien: giaBan * cartItem.SoLuong
        };
      });

      const tongTien = result.reduce((sum, item) => sum + item.ThanhTien, 0);

      res.json({ success: true, data: result, tongTien });
    } catch (error) {
      console.error('Lỗi lấy giỏ hàng:', error);
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  // Add item to cart
  static async add(req, res) {
    try {
      const { ID_KhachHang } = req.user;
      const { ID_BienThe, ID_SanPham, SoLuong = 1, Mau, KichThuoc } = req.body;

      if (!ID_BienThe || !ID_SanPham) {
        return res.status(400).json({ success: false, message: 'Thiếu thông tin sản phẩm' });
      }

      // Check if variant exists and has stock
      const bienThe = await BienThe.findByPk(ID_BienThe);
      if (!bienThe) {
        return res.status(404).json({ success: false, message: 'Biến thể sản phẩm không tồn tại' });
      }

      if (bienThe.SoLuong < SoLuong) {
        return res.status(400).json({ success: false, message: 'Số lượng sản phẩm không đủ' });
      }

      // Check if item already exists in cart
      const existingItem = await GioHang.findOne({
        where: { ID_KhachHang, ID_BienThe, Mau: Mau || null, KichThuoc: KichThuoc || null }
      });

      if (existingItem) {
        // Update quantity
        const newQuantity = existingItem.SoLuong + SoLuong;
        if (newQuantity > bienThe.SoLuong) {
          return res.status(400).json({ success: false, message: 'Số lượng vượt quá tồn kho' });
        }
        existingItem.SoLuong = newQuantity;
        await existingItem.save();
        return res.json({ success: true, message: 'Đã cập nhật số lượng trong giỏ hàng', data: existingItem });
      }

      // Create new cart item
      const ID_GioHang = `GH${Date.now()}${Math.floor(Math.random() * 1000)}`;
      const cartItem = await GioHang.create({
        ID_GioHang,
        ID_KhachHang,
        ID_BienThe,
        ID_SanPham,
        Mau: Mau || null,
        KichThuoc: KichThuoc || null,
        SoLuong
      });

      res.status(201).json({ success: true, message: 'Đã thêm vào giỏ hàng', data: cartItem });
    } catch (error) {
      console.error('Lỗi thêm vào giỏ hàng:', error);
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  // Update cart item quantity
  static async update(req, res) {
    try {
      const { ID_KhachHang } = req.user;
      const { id } = req.params;
      const { SoLuong } = req.body;

      if (!SoLuong || SoLuong < 1) {
        return res.status(400).json({ success: false, message: 'Số lượng không hợp lệ' });
      }

      const cartItem = await GioHang.findOne({
        where: { ID_GioHang: id, ID_KhachHang }
      });

      if (!cartItem) {
        return res.status(404).json({ success: false, message: 'Sản phẩm không có trong giỏ hàng' });
      }

      // Check stock
      const bienThe = await BienThe.findByPk(cartItem.ID_BienThe);
      if (SoLuong > bienThe.SoLuong) {
        return res.status(400).json({ success: false, message: 'Số lượng vượt quá tồn kho' });
      }

      cartItem.SoLuong = SoLuong;
      await cartItem.save();

      res.json({ success: true, message: 'Đã cập nhật số lượng', data: cartItem });
    } catch (error) {
      console.error('Lỗi cập nhật giỏ hàng:', error);
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  // Remove item from cart
  static async remove(req, res) {
    try {
      const { ID_KhachHang } = req.user;
      const { id } = req.params;

      const cartItem = await GioHang.findOne({
        where: { ID_GioHang: id, ID_KhachHang }
      });

      if (!cartItem) {
        return res.status(404).json({ success: false, message: 'Sản phẩm không có trong giỏ hàng' });
      }

      await cartItem.destroy();

      res.json({ success: true, message: 'Đã xóa khỏi giỏ hàng' });
    } catch (error) {
      console.error('Lỗi xóa khỏi giỏ hàng:', error);
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  // Clear entire cart
  static async clear(req, res) {
    try {
      const { ID_KhachHang } = req.user;

      await GioHang.destroy({
        where: { ID_KhachHang }
      });

      res.json({ success: true, message: 'Đã xóa toàn bộ giỏ hàng' });
    } catch (error) {
      console.error('Lỗi xóa giỏ hàng:', error);
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  // Get cart count
  static async getCount(req, res) {
    try {
      const { ID_KhachHang } = req.user;

      const count = await GioHang.count({
        where: { ID_KhachHang }
      });

      res.json({ success: true, count });
    } catch (error) {
      console.error('Lỗi đếm giỏ hàng:', error);
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }
}

module.exports = CartController;

