/* eslint-disable no-console */
require('dotenv').config();

const { sequelize, SanPham } = require('../models');

const deleteAllProducts = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Kết nối database thành công');

    // Delete all products (cascade will handle related records)
    const deletedCount = await SanPham.destroy({
      where: {},
      truncate: false
    });

    console.log(`✅ Đã xóa ${deletedCount} sản phẩm và tất cả dữ liệu liên quan`);
  } catch (error) {
    console.error('❌ Lỗi xóa sản phẩm:', error);
    throw error;
  } finally {
    await sequelize.close();
    process.exit(0);
  }
};

deleteAllProducts();

