const { DonHang, ChiTietDonHang, SanPham, BienThe, sequelize } = require('../models');
const { generatePaymentUrl } = require('../utils/vnpay');

class OrderController {
  static async create(req, res) {
    const t = await sequelize.transaction();
    try {
      const { ID_KhachHang } = req.user;
      const { PhuongThucThanhToan, DiaChiGiaoHang, chiTiet } = req.body;

      let TongTien = 0;
      for (const item of chiTiet) {
        const bienThe = await BienThe.findByPk(item.ID_BienThe);
        if (!bienThe || bienThe.SoLuong < item.SoLuong) {
          await t.rollback();
          return res.status(400).json({ success: false, message: `Sản phẩm ${item.ID_BienThe} không đủ hàng` });
        }
        TongTien += bienThe.Gia * item.SoLuong;
      }

      const ID_DonHang = `DH${Date.now()}`;
      const donHang = await DonHang.create({
        ID_DonHang,
        ID_KhachHang,
        NgayDat: new Date().toISOString().slice(0, 10),
        TongTien,
        PhuongThucThanhToan,
        DiaChiGiaoHang: DiaChiGiaoHang || null,
        TrangThai: 'Chờ xác nhận'
      }, { transaction: t });

      for (const item of chiTiet) {
        await ChiTietDonHang.create({
          ID_ChiTiet: `CT${Date.now()}${Math.floor(Math.random() * 100)}`,
          ID_DonHang,
          ID_SanPham: item.ID_SanPham,
          GiaBan: (await BienThe.findByPk(item.ID_BienThe)).Gia,
          SoLuong: item.SoLuong
        }, { transaction: t });

        await BienThe.decrement('SoLuong', {
          by: item.SoLuong,
          where: { ID_BienThe: item.ID_BienThe },
          transaction: t
        });
      }

      let paymentUrl = null;
      if (PhuongThucThanhToan === 'VNPay') {
        try {
          paymentUrl = generatePaymentUrl({
            orderId: ID_DonHang,
            amount: TongTien,
            req,
          });
        } catch (error) {
          await t.rollback();
          return res.status(500).json({ success: false, message: error.message || 'Không thể khởi tạo thanh toán VNPay' });
        }
      }

      await t.commit();
      res.status(201).json({
        success: true,
        message: PhuongThucThanhToan === 'VNPay' ? 'Khởi tạo thanh toán VNPay thành công' : 'Đặt hàng thành công!',
        data: donHang,
        paymentUrl,
      });
    } catch (error) {
      await t.rollback();
      res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }

  static async getMyOrders(req, res) {
    try {
      const orders = await DonHang.findAll({
        where: { ID_KhachHang: req.user.ID_KhachHang },
        include: [{ model: ChiTietDonHang, include: [SanPham] }],
        order: [['NgayDat', 'DESC']]
      });
      res.json({ success: true, data: orders });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Lỗi server' });
    }
  }

  static async cancelMyOrder(req, res) {
    try {
      const { id } = req.params;

      const order = await DonHang.findOne({
        where: {
          ID_DonHang: id,
          ID_KhachHang: req.user.ID_KhachHang
        }
      });

      if (!order) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng' });
      }

      if (order.TrangThai !== 'Chờ xác nhận') {
        return res.status(400).json({
          success: false,
          message: 'Chỉ có thể hủy đơn hàng khi đang ở trạng thái Chờ xác nhận'
        });
      }

      order.TrangThai = 'Hủy';
      await order.save();

      return res.json({ success: true, message: 'Hủy đơn hàng thành công', data: order });
    } catch (error) {
      return res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
  }
}

module.exports = OrderController;