/* eslint-disable no-console */
require('dotenv').config();

const { sequelize, SanPham, KhuyenMai } = require('../models');

const addProductTypeDiscounts = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Kết nối database thành công\n');

    // Get all unique product types
    const products = await SanPham.findAll({
      attributes: ['Loai'],
      group: ['Loai'],
      raw: true
    });

    const productTypes = products.map(p => p.Loai).filter(Boolean);
    console.log(`Tìm thấy ${productTypes.length} loại sản phẩm: ${productTypes.join(', ')}\n`);

    // Delete all existing promotions
    const deletedCount = await KhuyenMai.destroy({
      where: {}
    });
    console.log(`✅ Đã xóa ${deletedCount} khuyến mãi cũ\n`);

    const now = new Date();
    const startDate = new Date(now);
    startDate.setHours(0, 0, 0, 0);
    
    // Set end date to 30 days from now
    const endDate = new Date(now);
    endDate.setDate(endDate.getDate() + 30);
    endDate.setHours(23, 59, 59, 999);

    let created = 0;

    for (const loai of productTypes) {
      // Get all products of this type
      const productsOfType = await SanPham.findAll({
        where: { Loai: loai },
        attributes: ['ID_SanPham']
      });

      if (productsOfType.length === 0) {
        console.log(`⚠️  Không có sản phẩm nào cho loại: ${loai}`);
        continue;
      }

      // Create 2 promotions for each product type
      for (let i = 1; i <= 2; i++) {
        // Random discount between 10-20% (whole numbers only)
        const discount = Math.floor(Math.random() * 11) + 10; // 10 to 20 (integers)
        
        // Assign promotion to products in this type
        // Distribute products between the 2 promotions
        const productsForThisPromo = i === 1 
          ? productsOfType.slice(0, Math.ceil(productsOfType.length / 2))
          : productsOfType.slice(Math.ceil(productsOfType.length / 2));

        for (const product of productsForThisPromo) {
          const promotionId = `KM_${loai.replace(/\s+/g, '_').toUpperCase()}_${i}_${product.ID_SanPham}_${Date.now()}`;
          const promotionName = `Giảm ${discount}% ${loai} - Đợt ${i}`;

          try {
            await KhuyenMai.create({
              ID_KhuyenMai: promotionId,
              ID_SanPham: product.ID_SanPham,
              TenKhuyenMai: promotionName,
              TyLeGiam: discount,
              NgayBatDau: startDate,
              NgayKetThuc: endDate
            });

            created++;
          } catch (error) {
            console.error(`❌ Lỗi tạo khuyến mãi cho ${product.ID_SanPham}:`, error.message);
          }
        }

        console.log(`✅ Đã tạo khuyến mãi đợt ${i} cho ${productsForThisPromo.length} sản phẩm ${loai} (${discount}%)`);
      }
    }

    console.log('\n----------------------------------------');
    console.log(`Tổng kết: Đã tạo ${created} khuyến mãi cho ${productTypes.length} loại sản phẩm`);
    console.log(`Mỗi loại có 2 khuyến mãi với mức giảm từ 10-20%`);
  } catch (error) {
    console.error('❌ Lỗi:', error);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
};

addProductTypeDiscounts();

