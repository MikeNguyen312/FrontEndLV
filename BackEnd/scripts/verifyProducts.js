/* eslint-disable no-console */
require('dotenv').config();

const { sequelize, SanPham } = require('../models');

const verifyProducts = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Kết nối database thành công\n');

    const products = await SanPham.findAll({
      attributes: ['ID_SanPham', 'Ten', 'GioiTinh', 'Loai'],
      order: [['Loai', 'ASC'], ['Ten', 'ASC']]
    });

    console.log(`Tổng số sản phẩm: ${products.length}\n`);
    
    // Count by gender
    const genderCount = {
      Nam: 0,
      Nữ: 0,
      Unisex: 0
    };
    
    // Count by product type (Loai)
    const typeCount = {};
    
    products.forEach(p => {
      if (p.GioiTinh) {
        genderCount[p.GioiTinh] = (genderCount[p.GioiTinh] || 0) + 1;
      }
      const loai = p.Loai || 'Chưa phân loại';
      typeCount[loai] = (typeCount[loai] || 0) + 1;
    });

    console.log('Phân bố theo giới tính:');
    console.log(`  Nam: ${genderCount.Nam}`);
    console.log(`  Nữ: ${genderCount.Nữ}`);
    console.log(`  Unisex: ${genderCount.Unisex}\n`);

    console.log('Phân bố theo loại sản phẩm (dựa trên thư mục ảnh):');
    Object.entries(typeCount)
      .sort((a, b) => b[1] - a[1])
      .forEach(([loai, count]) => {
        console.log(`  ${loai}: ${count} sản phẩm`);
      });
    console.log('');

    // Show sample products by type
    console.log('Mẫu sản phẩm theo từng loại:');
    const types = Object.keys(typeCount).sort();
    types.forEach(loai => {
      const typeProducts = products.filter(p => p.Loai === loai).slice(0, 3);
      if (typeProducts.length > 0) {
        console.log(`\n  ${loai}:`);
        typeProducts.forEach(p => {
          console.log(`    - ${p.Ten} (${p.GioiTinh || 'Unisex'})`);
        });
      }
    });

  } catch (error) {
    console.error('❌ Lỗi:', error);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
};

verifyProducts();

