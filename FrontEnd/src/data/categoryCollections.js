const API_BASE = 'http://localhost:5000';

const encodeImage = (path) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return encodeURI(`${API_BASE}${path.startsWith('/') ? path : `/${path}`}`);
};

const CATEGORY_COLLECTIONS = {
  'giay-the-thao': {
    slug: 'giay-the-thao',
    title: 'Giày Thể Thao',
    subtitle: 'Speed • Cushion • Control',
    description: 'BST sneaker hiệu suất cao – từ sân cỏ, sân bóng rổ đến phòng gym.',
    loaiMatch: 'Giày Thể Thao',
    heroImage: encodeImage('/images/products/Giày Thể Thao/Giày Thể Thao-1.jpg'),
    accent: '#111827'
  },
  'quan-ao': {
    slug: 'quan-ao',
    title: 'Quần Áo Thể Thao',
    subtitle: 'Performance Essentials',
    description: 'Chất liệu thoáng khí, form dáng hiện đại cho cả luyện tập lẫn streetwear.',
    loaiMatch: 'Quần Áo',
    heroImage: encodeImage('/images/products/Quần Áo/Quần Áo-1.jpg'),
    accent: '#0f172a'
  },
  'bong-da': {
    slug: 'bong-da',
    title: 'Bóng Đá',
    subtitle: 'Match Ready Gear',
    description: 'Phụ kiện sân cỏ chuẩn FIFA – bóng, giày, phụ kiện luyện tập.',
    loaiMatch: 'Bóng Đá',
    heroImage: encodeImage('/images/products/Bóng Đá/Bóng Đá-1.jpg'),
    accent: '#991b1b'
  },
  'bong-ro': {
    slug: 'bong-ro',
    title: 'Bóng Rổ',
    subtitle: 'Street & Court',
    description: 'Bóng thi đấu, giày high-top và outfit phong cách NBA.',
    loaiMatch: 'Bóng Rổ',
    heroImage: encodeImage('/images/products/Bóng Rổ/Bóng Rổ-1.png'),
    accent: '#1d4ed8'
  },
  'cau-long': {
    slug: 'cau-long',
    title: 'Cầu Lông',
    subtitle: 'Featherweight Speed',
    description: 'Vợt cân bằng, giày nhẹ và outfit chuyên dụng cho court.',
    loaiMatch: 'Cầu Lông',
    heroImage: encodeImage('/images/products/Cầu Lông/Cầu Lông-1.jpg'),
    accent: '#16a34a'
  },
  gym: {
    slug: 'gym',
    title: 'Gym & Training',
    subtitle: 'Strength Essentials',
    description: 'Dụng cụ tập tại nhà, phụ kiện hỗ trợ và trang phục luyện tập.',
    loaiMatch: 'Gym',
    heroImage: encodeImage('/images/products/Gym/Gym-1.jpg'),
    accent: '#7f1d1d'
  },
  pickleball: {
    slug: 'pickleball',
    title: 'Pickleball',
    subtitle: 'New Wave Sport',
    description: 'Vợt composite, quả bóng USAPA và gear phong cách resort.',
    loaiMatch: 'PickleBall',
    heroImage: encodeImage('/images/products/PickleBall/PickleBall-1.jpg'),
    accent: '#0f766e'
  }
};

export const categoryList = Object.values(CATEGORY_COLLECTIONS);
export default CATEGORY_COLLECTIONS;

