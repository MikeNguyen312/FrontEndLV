const { SanPham, BienThe, Mau, KichThuoc, Anh, KhuyenMai, BinhLuan, KhachHang, sequelize } = require('../models');
const { Op } = require('sequelize');
const { determineGender } = require('../utils/genderRules');

exports.getAll = async (req, res) => {
  try {
    // Use current date for comparison
    const now = new Date();
    console.log('Current date for comparison:', now.toISOString());
    
    // First, let's check ALL promotions to see what we have
    const allPromotions = await KhuyenMai.findAll();
    console.log(`Total promotions in database: ${allPromotions.length}`);
    allPromotions.forEach(km => {
      const kmData = km.toJSON();
      console.log(`  - ${kmData.ID_KhuyenMai}: ${kmData.TenKhuyenMai}, Product: ${kmData.ID_SanPham || 'ALL'}, Start: ${kmData.NgayBatDau}, End: ${kmData.NgayKetThuc}`);
    });
    
    // Fetch all active global promotions (ID_SanPham = NULL)
    // Try without date filter first to see if we get any results
    const globalPromotionsAll = await KhuyenMai.findAll({
      where: {
        ID_SanPham: null
      }
    });
    console.log(`Global promotions (no date filter): ${globalPromotionsAll.length}`);
    
    // Now filter by date in JavaScript to debug
    const globalPromotions = globalPromotionsAll.filter(km => {
      const kmData = km.toJSON();
      const startDate = new Date(kmData.NgayBatDau);
      const endDate = new Date(kmData.NgayKetThuc);
      const isActive = now >= startDate && now <= endDate;
      if (!isActive) {
        console.log(`  Promotion ${kmData.ID_KhuyenMai} is not active: now=${now.toISOString()}, start=${startDate.toISOString()}, end=${endDate.toISOString()}`);
      }
      return isActive;
    });

    console.log(`Found ${globalPromotions.length} active global promotions`);

    // Fetch all product-specific promotions without date filter first
    const allProductPromotions = await KhuyenMai.findAll({
      where: {
        ID_SanPham: { [Op.ne]: null }
      }
    });
    console.log(`Product-specific promotions (no date filter): ${allProductPromotions.length}`);
    
    // Filter by date
    const activeProductPromotions = allProductPromotions.filter(km => {
      const kmData = km.toJSON();
      const startDate = new Date(kmData.NgayBatDau);
      const endDate = new Date(kmData.NgayKetThuc);
      return now >= startDate && now <= endDate;
    });
    console.log(`Active product-specific promotions: ${activeProductPromotions.length}`);

    const products = await SanPham.findAll({
      include: [
        {
          model: BienThe,
          include: [Mau, KichThuoc, Anh]
        },
        {
          model: KhuyenMai,
          required: false
        },
        {
          model: BinhLuan,
          include: [{ model: KhachHang, attributes: ['HoTen'] }],
          order: [['NgayBinhLuan', 'DESC']],
          limit: 3 
        }
      ]
    });

    const result = products.map(product => {
      const p = product.toJSON();

      const giaGoc = p.BienThes.length > 0 ? Number(p.BienThes[0].Gia) : 0;
      
      // Priority: product-specific promotion > global promotion
      let km = null;
      
      // Filter promotions by date in JavaScript
      if (p.KhuyenMais && p.KhuyenMais.length > 0) {
        // Filter to only active promotions
        const activePromos = p.KhuyenMais.filter(kmItem => {
          const startDate = new Date(kmItem.NgayBatDau);
          const endDate = new Date(kmItem.NgayKetThuc);
          return now >= startDate && now <= endDate;
        });
        if (activePromos.length > 0) {
          km = activePromos[0];
          console.log(`Product ${p.ID_SanPham} (${p.Ten}) has product-specific promotion: ${km.TenKhuyenMai} - ${km.TyLeGiam}%`);
        }
      }
      
      // If no product-specific promotion, try to find one from activeProductPromotions
      if (!km && activeProductPromotions.length > 0) {
        const productPromo = activeProductPromotions.find(promo => {
          const promoData = promo.toJSON();
          return promoData.ID_SanPham === p.ID_SanPham;
        });
        if (productPromo) {
          km = productPromo.toJSON();
          console.log(`Product ${p.ID_SanPham} (${p.Ten}) has product-specific promotion (from query): ${km.TenKhuyenMai} - ${km.TyLeGiam}%`);
        }
      }
      
      // If still no promotion, apply global
      if (!km && globalPromotions.length > 0) {
        km = globalPromotions[0].toJSON();
        console.log(`Product ${p.ID_SanPham} (${p.Ten}) has global promotion: ${km.TenKhuyenMai} - ${km.TyLeGiam}%`);
      }
      
      const giaKM = km ? Math.round(giaGoc * (1 - Number(km.TyLeGiam) / 100)) : null;

      const GioiTinh = determineGender(p);

      return {
        ...p,
        GioiTinh,
        giaGoc,
        giaKM,
        tyLeGiam: km ? Number(km.TyLeGiam) : 0,
        tenKhuyenMai: km ? km.TenKhuyenMai : null,
        soLuongBinhLuan: p.BinhLuans ? p.BinhLuans.length : 0,
        diemTrungBinh: p.BinhLuans && p.BinhLuans.length > 0
          ? Math.round(
              p.BinhLuans.reduce((sum, bl) => sum + (bl.DanhGia || 0), 0) / p.BinhLuans.length * 10
            ) / 10
          : 0
      };
    });

    // Debug: Count products with promotions
    const productsWithPromotions = result.filter(p => p.giaKM && p.giaGoc && p.giaKM < p.giaGoc);
    console.log(`Total products: ${result.length}, Products with promotions: ${productsWithPromotions.length}`);
    if (productsWithPromotions.length > 0) {
      console.log('Products with promotions:', productsWithPromotions.map(p => `${p.ID_SanPham} - ${p.Ten} (${p.tyLeGiam}%)`).join(', '));
    }

    res.json({ success: true, data: result });
  } catch (err) {
    console.error('Lỗi lấy danh sách sản phẩm:', err);
    res.status(500).json({ success: false, message: 'Lỗi server', error: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const { id } = req.params;

    const now = new Date();

    // Fetch all global promotions (ID_SanPham = NULL) without date filter,
    // then filter by date in JS (same strategy as getAll)
    const allGlobalPromos = await KhuyenMai.findAll({
      where: { ID_SanPham: null },
      order: [['TyLeGiam', 'DESC']]
    });

    const activeGlobalPromos = allGlobalPromos
      .map(km => km.toJSON())
      .filter(km => {
        const startDate = new Date(km.NgayBatDau);
        const endDate = new Date(km.NgayKetThuc);
        return now >= startDate && now <= endDate;
      });

    const product = await SanPham.findByPk(id, {
      include: [
        {
          model: BienThe,
          include: [Mau, KichThuoc, Anh]
        },
        {
          // include all promotions for this product, we'll filter in JS
          model: KhuyenMai,
          required: false
        },
        {
          model: BinhLuan,
          include: [{ model: KhachHang, attributes: ['HoTen'] }],
          order: [['NgayBinhLuan', 'DESC']]
        }
      ]
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Sản phẩm không tồn tại' });
    }

    const p = product.toJSON();

    const giaGoc = p.BienThes.length > 0 ? Number(p.BienThes[0].Gia) : 0;

    // Debug: Log promotion data
    console.log(`[getById] Product ${p.ID_SanPham} (${p.Ten}):`);
    console.log(`  - giaGoc: ${giaGoc}`);
    console.log(`  - KhuyenMais count: ${p.KhuyenMais ? p.KhuyenMais.length : 0}`);
    console.log(`  - KhuyenMais:`, p.KhuyenMais);
    console.log(`  - Active global promos count: ${activeGlobalPromos.length}`);

    // Determine the applicable promotion
    let km = null;

    if (p.KhuyenMais && p.KhuyenMais.length > 0) {
      const activeProductPromos = p.KhuyenMais.filter(kmItem => {
        const startDate = new Date(kmItem.NgayBatDau);
        const endDate = new Date(kmItem.NgayKetThuc);
        const isActive = now >= startDate && now <= endDate;
        console.log(`  - Checking promo ${kmItem.TenKhuyenMai}: ${kmItem.NgayBatDau} to ${kmItem.NgayKetThuc}, active: ${isActive}`);
        return isActive;
      });

      if (activeProductPromos.length > 0) {
        km = activeProductPromos[0];
        console.log(`  - Using product-specific promo: ${km.TenKhuyenMai} (${km.TyLeGiam}%)`);
      } else {
        console.log(`  - No active product-specific promos found`);
      }
    } else {
      console.log(`  - No KhuyenMais array or empty`);
    }

    // If no product-specific promo, apply first active global promo (if any)
    if (!km && activeGlobalPromos.length > 0) {
      km = activeGlobalPromos[0];
      console.log(`  - Using global promo: ${km.TenKhuyenMai} (${km.TyLeGiam}%)`);
    }

    const giaKM = km ? Math.round(giaGoc * (1 - Number(km.TyLeGiam) / 100)) : null;
    console.log(`  - Final: giaKM=${giaKM}, tyLeGiam=${km ? km.TyLeGiam : 0}`);

    const diemTrungBinh = p.BinhLuans && p.BinhLuans.length > 0
      ? Math.round(
          p.BinhLuans.reduce((sum, bl) => sum + (bl.DanhGia || 0), 0) / p.BinhLuans.length * 10
        ) / 10
      : 0;

    const GioiTinh = determineGender(p);

    const result = {
      ...p,
      GioiTinh,
      giaGoc,
      giaKM,
      tyLeGiam: km ? Number(km.TyLeGiam) : 0,
      tenKhuyenMai: km ? km.TenKhuyenMai : null,
      soLuongBinhLuan: p.BinhLuans ? p.BinhLuans.length : 0,
      diemTrungBinh
    };

    res.json({ success: true, data: result });
  } catch (err) {
    console.error('Lỗi lấy chi tiết sản phẩm:', err);
    res.status(500).json({ success: false, message: 'Lỗi server', error: err.message });
  }
};