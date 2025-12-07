/* eslint-disable no-console */
require('dotenv').config();

const fs = require('fs');
const path = require('path');
const {
  sequelize,
  SanPham,
  BienThe,
  Mau,
  KichThuoc,
  Anh
} = require('../models');

const IMAGE_ROOT = path.resolve(__dirname, '..', '..', 'Images', 'Products');

const BRAND_POOL = [
  'Nike',
  'Adidas',
  'Puma',
  'Anta',
  'New Balance',
  'Asics',
  'Mizuno',
  'Under Armour',
  'Lululemon',
  'Reebok',
  'Yonex',
  
];

const DESCRIPTION_TEMPLATES = [
  'Thiết kế nhẹ, thông thoáng giúp di chuyển linh hoạt.',
  'Chất liệu cao cấp, thấm hút mồ hôi hiệu quả.',
  'Kiểu dáng hiện đại phù hợp luyện tập lẫn dạo phố.',
  'Đệm êm ái, hỗ trợ vận động trong thời gian dài.',
  'Sản phẩm đa năng, phù hợp nhiều môn thể thao khác nhau.'
];

const PRICE_RANGE = {
  'quan ao': [350000, 950000],
  'giay the thao': [750000, 3200000],
  'giay': [750000, 3200000],
  'bong da': [450000, 1200000],
  'bong ro': [450000, 1200000],
  'cau long': [350000, 2400000],
  gym: [300000, 2000000],
  pickleball: [400000, 1500000]
};

const SIZE_MAP = {
  'quan ao': ['S', 'M', 'L', 'XL'],
  'giay the thao': ['39', '40', '41', '42', '43', '44'],
  'giay': ['39', '40', '41', '42', '43', '44'],
  default: ['Free Size']
};

const COLOR_POOL = [
  'Đen',
  'Trắng',
  'Nâu',
  'Xanh Dương',
  'Xanh Navy',
  'Be',
  'Đỏ Đô',
  'Ghi',
  'Kem',
  'Vàng Đồng'
];

const ACCEPTED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const normalize = (text = '') =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const slugify = (text = '') =>
  normalize(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const pad = (num, size = 2) => String(num).padStart(size, '0');

const randomFrom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const randomInRange = ([min, max]) =>
  Math.round((Math.random() * (max - min) + min) / 1000) * 1000;

const inferGenderFromFilename = (filename) => {
  const upperFilename = filename.toUpperCase();
  if (upperFilename.includes('-M')) {
    return 'Nam';
  }
  if (upperFilename.includes('-F')) {
    return 'Nữ';
  }
  return 'Unisex';
};

const cleanProductName = (filename) => {
  // Remove file extension
  let name = filename.replace(/\.[^/.]+$/, '');
  // Remove -M and -F suffixes (case insensitive)
  name = name.replace(/-[MF]$/i, '');
  // Clean up any extra spaces or dashes
  name = name.trim();
  return name;
};

const getPriceRange = (category) => {
  const normalizedCategory = normalize(category);
  const matchedKey = Object.keys(PRICE_RANGE).find((key) =>
    normalizedCategory.includes(key)
  );
  return PRICE_RANGE[matchedKey] || PRICE_RANGE.default || [400000, 2000000];
};

const getSizes = (category) => {
  const normalizedCategory = normalize(category);
  const matchedKey = Object.keys(SIZE_MAP).find((key) =>
    normalizedCategory.includes(key)
  );
  return SIZE_MAP[matchedKey] || SIZE_MAP.default;
};

const buildImageUrl = (folderName, fileName) =>
  `/images/products/${folderName}/${fileName}`;

const ensureDirExists = (dirPath) => fs.existsSync(dirPath) && fs.statSync(dirPath).isDirectory();

const collectImages = () => {
  if (!ensureDirExists(IMAGE_ROOT)) {
    throw new Error(`Không tìm thấy thư mục ảnh: ${IMAGE_ROOT}`);
  }

  const categories = fs
    .readdirSync(IMAGE_ROOT)
    .filter((entry) => ensureDirExists(path.join(IMAGE_ROOT, entry)));

  const assets = [];

  categories.forEach((category) => {
    const folderPath = path.join(IMAGE_ROOT, category);
    const files = fs.readdirSync(folderPath).filter((file) => {
      const ext = path.extname(file).toLowerCase();
      return ACCEPTED_EXT.has(ext);
    });

    files.forEach((file, idx) => {
      assets.push({
        category,
        file,
        index: idx + 1,
        absolutePath: path.join(folderPath, file),
        relativeUrl: buildImageUrl(category, file)
      });
    });
  });

  return assets;
};

const upsertProductFromAsset = async (asset) => {
  const { category, file, index, relativeUrl } = asset;
  const normalizedCategory = normalize(category);
  
  // Extract gender from filename
  const gender = inferGenderFromFilename(file);
  
  // Clean product name (remove extension and -M/-F)
  const productName = cleanProductName(file);
  
  // Generate unique IDs based on category and filename
  const fileBaseName = cleanProductName(file);
  const slug = slugify(`${category}-${fileBaseName}`);
  const productId = `SP_${slug.toUpperCase()}`;
  const variantId = `BT_${slug.toUpperCase()}`;
  
  const brand = randomFrom(BRAND_POOL);
  const description = randomFrom(DESCRIPTION_TEMPLATES);
  const price = randomInRange(getPriceRange(category));
  const qty = Math.floor(Math.random() * 40) + 10;
  const sizes = getSizes(category);
  const selectedColors = Array.from(
    new Set(
      Array.from(
        { length: Math.max(1, Math.floor(Math.random() * 3) + 1) },
        () => randomFrom(COLOR_POOL)
      )
    )
  );

  const existing = await SanPham.findByPk(productId);
  if (existing) {
    console.log(`⚠️  Bỏ qua ${productId} - đã tồn tại`);
    return { skipped: true, productId };
  }

  const transaction = await sequelize.transaction();
  try {

    await SanPham.create(
      {
        ID_SanPham: productId,
        Ten: productName,
        Loai: category,
        Hang: brand,
        GioiTinh: gender,
        ThongTin: description
      },
      { transaction }
    );

    await BienThe.create(
      {
        ID_BienThe: variantId,
        ID_SanPham: productId,
        Gia: price,
        SoLuong: qty
      },
      { transaction }
    );

    await Promise.all(
      selectedColors.map((color, idx) =>
        Mau.create(
          {
            ID_BienThe: variantId,
            ID_Mau: `M_${slug.toUpperCase()}_${pad(idx + 1)}`,
            TenMau: color
          },
          { transaction }
        )
      )
    );

    await Promise.all(
      sizes.map((size) =>
        KichThuoc.create(
          {
            ID_BienThe: variantId,
            ID_KichThuoc: `KT_${slug.toUpperCase()}_${slugify(size).toUpperCase()}`,
            TenKichThuoc: size
          },
          { transaction }
        )
      )
    );

    await Anh.create(
      {
        ID_BienThe: variantId,
        ID_Anh: `IMG_${slug.toUpperCase()}`,
        TenAnh: relativeUrl
      },
      { transaction }
    );

    await transaction.commit();
    console.log(`✅ Đã thêm sản phẩm ${productName} (${productId})`);
    return { created: true, productId };
  } catch (error) {
    await transaction.rollback();
    console.error(`❌ Lỗi thêm sản phẩm từ ảnh ${file}:`, error.message);
    return { error: error.message, productId };
  }
};

const run = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Kết nối database thành công');

    const assets = collectImages();
    console.log(`🔍 Tìm thấy ${assets.length} ảnh trong thư mục Products`);

    const results = {
      total: assets.length,
      created: 0,
      skipped: 0,
      failed: 0
    };

    for (const asset of assets) {
      // eslint-disable-next-line no-await-in-loop
      const outcome = await upsertProductFromAsset(asset);
      if (outcome?.created) results.created += 1;
      else if (outcome?.skipped) results.skipped += 1;
      else if (outcome?.error) results.failed += 1;
    }

    console.log('----------------------------------------');
    console.log('Tổng kết import hình ảnh:');
    console.log(`• Tổng ảnh quét: ${results.total}`);
    console.log(`• Đã thêm mới: ${results.created}`);
    console.log(`• Bỏ qua (đã tồn tại): ${results.skipped}`);
    console.log(`• Lỗi: ${results.failed}`);
  } catch (error) {
    console.error('❌ Lỗi chạy script import:', error);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
};

run();

