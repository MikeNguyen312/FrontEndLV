const { DonHang } = require('../models');
const { verifyVNPaySignature } = require('../utils/vnpay');

const successResponse = (res, message, extra = {}) => res.json({ success: true, message, ...extra });
const errorResponse = (res, status, message) => res.status(status).json({ success: false, message });

const updateOrderStatus = async (order, responseCode) => {
  if (!order) return;
  if (responseCode === '00' && order.TrangThai !== 'Đã thanh toán') {
    order.TrangThai = 'Đã thanh toán';
    order.PhuongThucThanhToan = 'VNPay';
    await order.save();
  } else if (responseCode !== '00' && order.TrangThai === 'Chờ thanh toán') {
    order.TrangThai = 'Thanh toán thất bại';
    await order.save();
  }
};

class VNPayController {
  static async verifyReturn(req, res) {
    try {
      const vnpParams = { ...req.query };
      if (!Object.keys(vnpParams).length) {
        return errorResponse(res, 400, 'Thiếu tham số phản hồi từ VNPay');
      }

      const isValid = verifyVNPaySignature(vnpParams);
      if (!isValid) {
        return errorResponse(res, 400, 'Chữ ký VNPay không hợp lệ');
      }

      const orderId = vnpParams.vnp_TxnRef;
      const order = await DonHang.findByPk(orderId);
      if (!order) {
        return errorResponse(res, 404, 'Không tìm thấy đơn hàng');
      }

      const amount = Number(vnpParams.vnp_Amount || 0) / 100;
      if (amount !== Number(order.TongTien)) {
        return errorResponse(res, 400, 'Số tiền thanh toán không chính xác');
      }

      await updateOrderStatus(order, vnpParams.vnp_ResponseCode);

      if (vnpParams.vnp_ResponseCode === '00') {
        return successResponse(res, 'Thanh toán VNPay thành công');
      }

      return errorResponse(res, 400, 'Thanh toán VNPay thất bại hoặc bị hủy');
    } catch (error) {
      console.error('VNPay verify error:', error);
      return errorResponse(res, 500, 'Không thể xác minh thanh toán VNPay');
    }
  }

  static async ipn(req, res) {
    try {
      const vnpParams = { ...req.query };
      const isValidSignature = verifyVNPaySignature(vnpParams);
      if (!isValidSignature) {
        return res.status(200).json({ RspCode: '97', Message: 'Invalid signature' });
      }

      const orderId = vnpParams.vnp_TxnRef;
      const order = await DonHang.findByPk(orderId);
      if (!order) {
        return res.status(200).json({ RspCode: '01', Message: 'Order not found' });
      }

      const amount = Number(vnpParams.vnp_Amount || 0) / 100;
      if (amount !== Number(order.TongTien)) {
        return res.status(200).json({ RspCode: '04', Message: 'Invalid amount' });
      }

      await updateOrderStatus(order, vnpParams.vnp_ResponseCode);
      return res.status(200).json({ RspCode: '00', Message: 'Success' });
    } catch (error) {
      console.error('VNPay IPN error:', error);
      return res.status(200).json({ RspCode: '99', Message: 'Unknown error' });
    }
  }
}

module.exports = VNPayController;

