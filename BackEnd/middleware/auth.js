const jwt = require('jsonwebtoken');
const { JWT_SECRET } = process.env;
const SECRET = JWT_SECRET || 'your-secret-key-change-in-production';

const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ success: false, message: 'Không có token' });

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Token không hợp lệ' });
  }
};

const adminMiddleware = (req, res, next) => {
  if (!req.user.isAdmin) return res.status(403).json({ success: false, message: 'Chúng tôi không thể tìm thấy trang mà bạn đang tìm kiếm.\nXin lỗi vì sự bất tiện này.' });
  next();
};

module.exports = { authMiddleware, adminMiddleware };