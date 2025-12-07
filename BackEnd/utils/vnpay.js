const qs = require('qs');
const crypto = require('crypto');
const moment = require('moment-timezone');

const getVNPayConfig = () => ({
  tmnCode: process.env.VNP_TMN_CODE || process.env.VNP_TMNCODE,
  hashSecret: process.env.VNP_HASH_SECRET,
  url: process.env.VNP_URL || 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html',
  returnUrl: process.env.VNP_RETURN_URL || 'http://localhost:5173/vnpay-return',
  ipnUrl: process.env.VNP_IPN_URL || 'http://localhost:5000/api/vnpay/ipn',
});

const sortObject = (obj = {}) => {
  const sorted = {};
  Object.keys(obj)
    .filter((key) => Object.prototype.hasOwnProperty.call(obj, key))
    .sort()
    .forEach((key) => {
      sorted[key] = obj[key];
    });
  return sorted;
};

const getClientIp = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    const ips = forwarded.split(',');
    return ips[0].trim();
  }
  return req.connection?.remoteAddress || req.socket?.remoteAddress || req.ip || '127.0.0.1';
};

const generatePaymentUrl = ({ orderId, amount, req, bankCode }) => {
  const config = getVNPayConfig();
  if (!config.tmnCode || !config.hashSecret) {
    throw new Error('VNPay chưa được cấu hình. Vui lòng bổ sung VNP_TMN_CODE và VNP_HASH_SECRET trong file .env');
  }

  const locale = process.env.VNP_LOCALE || 'vn';
  const currCode = 'VND';
  const ipAddr = getClientIp(req);
  const now = moment().tz('Asia/Ho_Chi_Minh');

  let vnpParams = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: config.tmnCode,
    vnp_Locale: locale,
    vnp_CurrCode: currCode,
    vnp_TxnRef: orderId,
    vnp_OrderInfo: `Thanh toan don hang ${orderId}`,
    vnp_OrderType: 'other',
    vnp_Amount: Math.round(Number(amount || 0) * 100),
    vnp_ReturnUrl: config.returnUrl,
    vnp_IpAddr: ipAddr,
    vnp_CreateDate: now.format('YYYYMMDDHHmmss'),
    vnp_ExpireDate: now.clone().add(15, 'minutes').format('YYYYMMDDHHmmss'),
  };

  if (config.ipnUrl) {
    vnpParams.vnp_IpnUrl = config.ipnUrl;
  }
  if (bankCode) {
    vnpParams.vnp_BankCode = bankCode;
  }

  vnpParams = sortObject(vnpParams);
  const signData = qs.stringify(vnpParams, { encode: false });
  const hmac = crypto.createHmac('sha512', config.hashSecret);
  const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');
  vnpParams.vnp_SecureHash = signed;

  const paymentUrl = `${config.url}?${qs.stringify(vnpParams, { encode: true })}`;
  return paymentUrl;
};

const verifyVNPaySignature = (params = {}) => {
  const config = getVNPayConfig();
  if (!config.hashSecret) {
    throw new Error('VNPay hash secret chưa được cấu hình');
  }

  const secureHash = params.vnp_SecureHash;
  if (!secureHash) return false;

  const data = { ...params };
  delete data.vnp_SecureHash;
  delete data.vnp_SecureHashType;

  const sortedData = sortObject(data);
  const signData = qs.stringify(sortedData, { encode: false });
  const signed = crypto.createHmac('sha512', config.hashSecret)
    .update(Buffer.from(signData, 'utf-8'))
    .digest('hex');

  return signed === secureHash;
};

module.exports = {
  generatePaymentUrl,
  verifyVNPaySignature,
  getClientIp,
};

