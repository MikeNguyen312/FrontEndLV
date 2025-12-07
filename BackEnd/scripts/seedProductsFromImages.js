/* eslint-disable no-console */
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const {
  sequelize,
  SanPham,
  BienThe,
  Mau,
  KichThuoc,
  Anh
} = require('../models');

const PRODUCTS_ROOT = path.join(__dirname, '..', '..', 'Images', 'Products');
const UPLOADS_ROOT = path.join(__dirname, '..', 'uploads', 'generated');

const randomBetween = (min, max) =>
  Math.round(Math.random() * (max - min) + min);

const CATEGORY_CONFIG = {
  'Quần Áo': {
    loai: 'Quần áo thể thao',
    prefix: 'QA',
    priceRange: [350000, 890000],
    quantityRange: [20, 120],
    brandOptions: ['Nike', 'Adidas', 'Puma', 'Under Armour', 'Lululemon'],
    colors: ['Đen', 'Trắng', 'Xanh Navy', 'Be Nâu', 'Ghi'],
    sizes: ['S', 'M', 'L', 'XL'],
    genderRule: (number) => {
      if (!number) return 'Unisex';
      if (number >= 1 && number <= 10) return 'Nam';
      if (number >= 11 && number <= 20) return 'Nữ';
      return 'Unisex';
    },
    description:
      'Chất liệu co giãn 4 chiều, thoáng khí và thấm hút tốt cho mọi buổi tập.'
  },
  'Giày Thể Thao': {
    loai: 'Giày thể thao',
    prefix: 'GT',
    priceRange: [790000, 2590000],
    quantityRange: [15, 60],
    brandOptions: ['Nike', 'Adidas', 'Puma', 'New Balance', 'Li-Ning'],
    colors: ['Đen', 'Trắng', 'Xanh biển', 'Xám', 'Đỏ đô'],
    sizes: ['38', '39', '40', '41', '42', '43', '44'],
    genderRule: (number) => {
      if (!number) return 'Unisex';
      if (number >= 1 && number <= 5) return 'Nam';
      if (number >= 6 && number <= 10) return 'Nữ';
      return 'Unisex';
    },
    description:
      'Thiết kế đế êm ái, hỗ trợ giảm chấn và bám sân tốt phù hợp luyện tập hàng ngày.'
  },
  'Bóng Đá': {
    loai: 'Bóng đá',
    prefix: 'BD',
    priceRange: [390000, 1290000],
    quantityRange: [30, 150],
    brandOptions: ['Adidas', 'Nike', 'Molten', 'Grand Sport'],
    colors: ['Trắng', 'Đen', 'Xanh lá', 'Cam Neon'],
    sizes: ['5'],
    genderRule: () => 'Unisex',
    description: 'Chuẩn thi đấu, bề mặt PU chống thấm, độ nảy ổn định.'
  },
  'Bóng Rổ': {
    loai: 'Bóng rổ',
    prefix: 'BR',
    priceRange: [450000, 1150000],
    quantityRange: [25, 100],
    brandOptions: ['Spalding', 'Wilson', 'Molten'],
    colors: ['Nâu', 'Đen', 'Cam'],
    sizes: ['7'],
    genderRule: () => 'Unisex',
    description: 'Bề mặt cao su chống trơn, bám tay tốt cho cả sân gỗ và xi măng.'
  },
  'Cầu Lông': {
    loai: 'Vợt cầu lông',
    prefix: 'CL',
    priceRange: [690000, 2890000],
    quantityRange: [10, 50],
    brandOptions: ['Yonex', 'Victor', 'Lining', 'Apacs'],
    colors: ['Đen', 'Trắng', 'Đỏ', 'Xanh'],
    sizes: ['4U', '3U'],
    genderRule: () => 'Unisex',
    description: 'Khung carbon siêu nhẹ, trợ lực smash mạnh mẽ và ổn định.'
  },
  Gym: {
    loai: 'Dụng cụ gym',
    prefix: 'GY',
    priceRange: [250000, 1590000],
    quantityRange: [10, 80],
    brandOptions: ['Jordan Fitness', 'Reebok', 'Livepro'],
    colors: ['Đen', 'Xám', 'Bạc'],
    sizes: ['One Size'],
    genderRule: () => 'Unisex',
    description: 'Thiết kế chắc chắn, hỗ trợ tập luyện sức mạnh tại nhà.'
  },
  PickleBall: {
    loai: 'Pickleball',
    prefix: 'PB',
    priceRange: [320000, 1120000],
    quantityRange: [15, 70],
    brandOptions: ['Franklin', 'Selkirk', 'Joola'],
    colors: ['Đen', 'Xanh biển', 'Vàng neon'],
    sizes: ['One Size'],
    genderRule: () => 'Unisex',
    description: 'Trọng lượng cân bằng, tay cầm bọc EVA chống trượt.'
  }
};

const isImageFile = (fileName) => /\.(png|jpe?g|webp)$/i.test(fileName);

const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const normalizeNumber = (fileName) => {
  const match = fileName.match(/(\d{1,3})/);
  return match ? parseInt(match[1], 10) : null;
};

const copyImageToUploads = (categoryKey, productId, originalFilePath) => {
  const safeCategory = categoryKey
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .toLowerCase();

  const categoryUploadDir = path.join(UPLOADS_ROOT, safeCategory);
  ensureDir(categoryUploadDir);

  const extension = path.extname(originalFilePath);
  const destFileName = `${productId}-${crypto.randomBytes(4).toString('hex')}${extension}`;
  const destPath = path.join(categoryUploadDir, destFileName);

  if (!fs.existsSync(destPath)) {
    fs.copyFileSync(originalFilePath, destPath);
  }

  const publicPath = `/uploads/generated/${safeCategory}/${destFileName}`;
  return publicPath;
};

const seedCategory = async (categoryKey, config) => {
  const categoryPath = path.join(PRODUCTS_ROOT, categoryKey);
  if (!fs.existsSync(categoryPath)) {
    console.warn(`⚠️  Thư mục ${categoryKey} không tồn tại, bỏ qua.`);
    return { inserted: 0, skipped: 0 };
  }

  const entries = fs.readdirSync(categoryPath);
  let inserted = 0;
  let skipped = 0;

  for (const file of entries) {
    if (!isImageFile(file)) continue;

    const number = normalizeNumber(file);
    const productId = `${config.prefix}${String(number || inserted + skipped + 1).padStart(3, '0')}`;

    const exists = await SanPham.findByPk(productId);
    if (exists) {
      skipped += 1;
      console.log(`⏭️  Đã tồn tại ${productId}, bỏ qua.`);
      continue;
    }

    const brand = config.brandOptions[Math.floor(Math.random() * config.brandOptions.length)];
    const gender = config.genderRule(number);
    const price = randomBetween(config.priceRange[0], config.priceRange[1]);
    const quantity = randomBetween(config.quantityRange[0], config.quantityRange[1]);
    const productName =
      gender === 'Unisex'
        ? `${categoryKey} đa dụng ${brand} #${String(number || inserted + 1).padStart(2, '0')}`
        : `${categoryKey} ${gender} ${brand} #${String(number || inserted + 1).padStart(2, '0')}`;

    const variantId = `${productId}-BT01`;
    const color = config.colors[Math.floor(Math.random() * config.colors.length)];
    const sizes = config.sizes.slice(0, Math.min(config.sizes.length, 3));

    const originalFilePath = path.join(categoryPath, file);
    const storedPath = copyImageToUploads(categoryKey, productId, originalFilePath);

    await sequelize.transaction(async (t) => {
      await SanPham.create(
        {
          ID_SanPham: productId,
          Ten: productName,
          Loai: config.loai,
          Hang: brand,
          GioiTinh: gender,
          ThongTin: config.description
        },
        { transaction: t }
      );

      await BienThe.create(
        {
          ID_BienThe: variantId,
          ID_SanPham: productId,
          Gia: price,
          SoLuong: quantity
        },
        { transaction: t }
      );

      await Mau.create(
        {
          ID_BienThe: variantId,
          ID_Mau: `${variantId}-MAU`,
          TenMau: color
        },
        { transaction: t }
      );

      await Promise.all(
        sizes.map((size, idx) =>
          KichThuoc.create(
            {
              ID_BienThe: variantId,
              ID_KichThuoc: `${variantId}-SZ${idx + 1}`,
              TenKichThuoc: size
            },
            { transaction: t }
          )
        )
      );

      await Anh.create(
        {
          ID_BienThe: variantId,
          ID_Anh: `${variantId}-IMG`,
          TenAnh: storedPath
        },
        { transaction: t }
      );
    });

    inserted += 1;
    console.log(`✅ Đã thêm sản phẩm ${productId} (${categoryKey})`);
  }

  return { inserted, skipped };
};

const run = async () => {
  try {
    console.log('🔄 Bắt đầu seed sản phẩm từ thư mục ảnh...');
    await sequelize.authenticate();
    ensureDir(UPLOADS_ROOT);

    let totalInserted = 0;
    let totalSkipped = 0;

    for (const [categoryKey, config] of Object.entries(CATEGORY_CONFIG)) {
      const { inserted, skipped } = await seedCategory(categoryKey, config);
      totalInserted += inserted;
      totalSkipped += skipped;
      console.log(`➡️  ${categoryKey}: thêm ${inserted}, bỏ qua ${skipped}`);
    }

    console.log('🎉 Hoàn tất seed dữ liệu!');
    console.log(`Tổng cộng: thêm ${totalInserted} sản phẩm mới, bỏ qua ${totalSkipped} sản phẩm đã tồn tại.`);
  } catch (error) {
    console.error('❌ Lỗi seed dữ liệu:', error);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
};

run();

