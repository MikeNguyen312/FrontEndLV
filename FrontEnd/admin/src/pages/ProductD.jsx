// src/pages/ProductD.jsx
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';
import { Star, ShoppingCart, Heart } from 'lucide-react';

export default function ProductD() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState({ NoiDung: '', DanhGia: 5 });

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await API.get(`/products/${id}`);
        const p = res.data.data;
        
        // Debug: Log product data to check discount info
        console.log('Product data:', {
          ID_SanPham: p.ID_SanPham,
          Ten: p.Ten,
          giaGoc: p.giaGoc,
          giaKM: p.giaKM,
          tyLeGiam: p.tyLeGiam,
          tenKhuyenMai: p.tenKhuyenMai,
          KhuyenMais: p.KhuyenMais,
          BienThes: p.BienThes?.map(bt => ({
            Gia: bt.Gia,
            KhuyenMais: bt.KhuyenMais
          }))
        });
        
        setProduct(p);
        
        // Safely access BienThes with proper null checks
        if (p.BienThes && p.BienThes.length > 0) {
          const firstBienThe = p.BienThes[0];
          setSelectedColor(firstBienThe?.Maus?.[0]?.TenMau || firstBienThe?.Mau?.[0]?.TenMau || '');
          setSelectedSize(firstBienThe?.KichThuocs?.[0]?.TenKichThuoc || firstBienThe?.KichThuoc?.[0]?.TenKichThuoc || '');
        } else {
          setSelectedColor('');
          setSelectedSize('');
        }
        
        setActiveImage(0);
        setComments(p.BinhLuans || []);

        // Lấy sản phẩm tương tự
        const similarRes = await API.get('/products');
        setSimilarProducts(similarRes.data.data.filter(sp => sp.ID_SanPham !== id).slice(0, 4));
      } catch (err) {
        console.error('Error fetching product:', err);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Vui lòng đăng nhập để thêm vào giỏ hàng');
        return;
      }

      // Find the variant that matches selected color and size
      let selectedBienThe = null;
      if (product.BienThes && product.BienThes.length > 0) {
        for (const bt of product.BienThes) {
          const maus = bt.Maus || bt.Mau || [];
          const kichThuocs = bt.KichThuocs || bt.KichThuoc || [];
          const hasColor = !selectedColor || maus.some(m => m.TenMau === selectedColor);
          const hasSize = !selectedSize || kichThuocs.some(k => k.TenKichThuoc === selectedSize);
          
          if (hasColor && hasSize) {
            selectedBienThe = bt;
            break;
          }
        }

        // If no exact match, use first variant
        if (!selectedBienThe) {
          selectedBienThe = product.BienThes[0];
        }
      }

      if (!selectedBienThe) {
        alert('Không tìm thấy biến thể sản phẩm');
        return;
      }

      // Check stock
      if (selectedBienThe.SoLuong < quantity) {
        alert(`Số lượng không đủ. Chỉ còn ${selectedBienThe.SoLuong} sản phẩm`);
        return;
      }

      await API.post('/cart', {
        ID_BienThe: selectedBienThe.ID_BienThe,
        ID_SanPham: product.ID_SanPham,
        SoLuong: quantity,
        Mau: selectedColor || null,
        KichThuoc: selectedSize || null
      });

      // Trigger cart update event (update header count silently)
      window.dispatchEvent(new Event('cartUpdated'));

    } catch (error) {
      console.error('Lỗi thêm vào giỏ hàng:', error);
      alert(error.response?.data?.message || 'Thêm vào giỏ hàng thất bại');
    }
  };

  const handleComment = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return alert('Vui lòng đăng nhập để bình luận');
      await API.post(`/products/${id}/comments`, {
        ...newComment,
        ID_KhachHang: 'KH001' // Thay bằng user từ JWT
      });
      setNewComment({ NoiDung: '', DanhGia: 5 });
      // Refresh comments
      const res = await API.get(`/products/${id}`);
      setComments(res.data.data.BinhLuans);
    } catch (err) {
      alert('Bình luận thất bại');
    }
  };

  if (!product) return <div className="p-10 text-center">Đang tải...</div>;

  // Safely get the first variant
  const bienThe = product.BienThes && product.BienThes.length > 0 ? product.BienThes[0] : null;

  // Build color and size options from ALL variants so user can pick any combination
  const allColorsMap = new Map();
  const allSizesMap = new Map();

  if (product.BienThes && product.BienThes.length > 0) {
    product.BienThes.forEach((bt) => {
      const maus = bt.Maus || bt.Mau || [];

      // Lấy ảnh đại diện từ biến thể này (nếu có)
      const btImages = bt.Anhs || bt.Anh || [];
      const previewImage = btImages[0]?.TenAnh || null;

      maus.forEach((m) => {
        const key = m.ID_Mau || m.TenMau;
        if (key && !allColorsMap.has(key)) {
          allColorsMap.set(key, {
            ...m,
            previewImage
          });
        }
      });

      const kichThuocs = bt.KichThuocs || bt.KichThuoc || [];
      kichThuocs.forEach((k) => {
        const key = k.ID_KichThuoc || k.TenKichThuoc;
        if (key && !allSizesMap.has(key)) {
          allSizesMap.set(key, k);
        }
      });
    });
  }

  const colors = Array.from(allColorsMap.values());
  const sizes = Array.from(allSizesMap.values());

  // Images still come from the first variant
  const images = bienThe?.Anhs || bienThe?.Anh || [];

  // Price & discount calculation - Use backend calculated values directly
  const originalPrice = product.giaGoc || bienThe?.Gia || 0;
  
  // Try to get discount from backend first
  let discountPercent = product.tyLeGiam || 0;
  let discountPrice = product.giaKM && product.giaKM > 0 ? product.giaKM : originalPrice;
  let promotionName = product.tenKhuyenMai || null;
  
  // Fallback: Calculate from KhuyenMais if backend didn't provide values
  if ((!discountPercent || discountPercent === 0) && product.KhuyenMais && product.KhuyenMais.length > 0) {
    const now = new Date();
    console.log('Checking KhuyenMais array for active promotions. Current date:', now);
    
    // Find active promotion
    const activePromo = product.KhuyenMais.find(km => {
      if (!km.NgayBatDau || !km.NgayKetThuc) return false;
      const startDate = new Date(km.NgayBatDau);
      const endDate = new Date(km.NgayKetThuc);
      const isActive = now >= startDate && now <= endDate;
      console.log('Promotion check:', {
        TenKhuyenMai: km.TenKhuyenMai,
        TyLeGiam: km.TyLeGiam,
        NgayBatDau: startDate,
        NgayKetThuc: endDate,
        isActive
      });
      return isActive;
    });
    
    if (activePromo) {
      discountPercent = Number(activePromo.TyLeGiam || 0);
      promotionName = activePromo.TenKhuyenMai || null;
      if (discountPercent > 0 && originalPrice > 0) {
        discountPrice = Math.round(originalPrice * (1 - discountPercent / 100));
        console.log('Found active promotion!', {
          discountPercent,
          originalPrice,
          discountPrice,
          promotionName
        });
      }
    } else {
      console.log('No active promotion found in KhuyenMais array');
    }
  }
  
  // Also check global promotions if no product-specific promotion found
  // This would require fetching global promotions, but for now we'll rely on backend
  
  // Check if discount exists: must have discountPercent > 0, discountPrice < originalPrice
  const hasDiscount = discountPercent > 0 && 
                      originalPrice > 0 &&
                      discountPrice < originalPrice &&
                      discountPrice > 0;
  
  // Debug: Log discount calculation
  console.log('Final discount calculation:', {
    originalPrice,
    discountPrice,
    discountPercent,
    hasDiscount,
    promotionName,
    productGiaKM: product.giaKM,
    productTyLeGiam: product.tyLeGiam,
    KhuyenMaisCount: product.KhuyenMais?.length || 0
  });

  // If no variants, show error message
  if (!bienThe) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="text-center py-10">
          <p className="text-red-600">Sản phẩm này chưa có biến thể nào.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Breadcrumb */}
      <div className="text-sm text-gray-600 mb-4 flex flex-wrap items-center gap-1">
        <Link to="/" className="hover:text-gray-900">Trang chủ</Link>
        <span>/</span>
        {product.GioiTinh && (
          <>
            <Link
              to={`/products?category=${product.GioiTinh === 'Nam' ? 'nam' : product.GioiTinh === 'Nữ' || product.GioiTinh === 'Nu' ? 'nu' : ''}`}
              className="hover:text-gray-900"
            >
              {product.GioiTinh}
            </Link>
            <span>/</span>
          </>
        )}
        {product.Loai && (
          <>
            <Link
              to={`/products?category=${product.GioiTinh === 'Nam' ? 'nam' : product.GioiTinh === 'Nữ' || product.GioiTinh === 'Nu' ? 'nu' : ''}&loai=${encodeURIComponent(product.Loai)}`}
              className="hover:text-gray-900"
            >
              {product.Loai}
            </Link>
            <span>/</span>
          </>
        )}
        <strong className="text-gray-900 truncate max-w-xs md:max-w-sm lg:max-w-md">
          {product.Ten}
        </strong>
      </div>

      <div className="grid md:grid-cols-2 gap-10">
        {/* HÌNH ẢNH */}
        <div>
          <div className="relative">
            <img
              src={images[activeImage]?.TenAnh ? (images[activeImage].TenAnh.startsWith('http') ? images[activeImage].TenAnh : `http://localhost:5000${images[activeImage].TenAnh.startsWith('/') ? images[activeImage].TenAnh : '/' + images[activeImage].TenAnh}`) : '/placeholder.jpg'}
              alt={product.Ten}
              className="w-full h-96 object-cover rounded-lg shadow-lg"
              onError={(e) => {
                e.target.src = '/placeholder.jpg';
              }}
            />
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`w-2 h-2 rounded-full ${i === activeImage ? 'bg-black' : 'bg-gray-400'}`}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            {images.map((img, i) => {
              const imageUrl = img.TenAnh ? (img.TenAnh.startsWith('http') ? img.TenAnh : `http://localhost:5000${img.TenAnh.startsWith('/') ? img.TenAnh : '/' + img.TenAnh}`) : '/placeholder.jpg';
              return (
                <img
                  key={i}
                  src={imageUrl}
                  alt=""
                  className={`w-20 h-20 object-cover rounded cursor-pointer border-2 ${i === activeImage ? 'border-black' : 'border-gray-300'}`}
                  onClick={() => setActiveImage(i)}
                  onError={(e) => {
                    e.target.src = '/placeholder.jpg';
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* THÔNG TIN */}
        <div>
          <h1 className="text-4xl font-bold mb-2">{product.Ten}</h1>
          <div className="flex items-center gap-2 mb-4">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-5 h-5 ${i < Math.floor(product.diemTrungBinh) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
              ))}
            </div>
            <span className="text-sm text-gray-600">({product.soLuongBinhLuan} đánh giá)</span>
          </div>

          {/* Price Section - Enhanced with prominent discount display */}
          <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg border-2 border-red-100">
            {hasDiscount ? (
              <div className="space-y-3">
                {/* Discount Badge - More Prominent */}
                <div className="flex items-center gap-3 mb-4">
                  <span className="bg-gradient-to-r from-red-500 to-red-600 text-white text-xl font-bold px-5 py-3 rounded-lg shadow-lg transform hover:scale-105 transition-transform">
                    🔥 GIẢM {Math.round(discountPercent)}%
                  </span>
                  {promotionName && (
                    <span className="text-sm text-gray-700 font-semibold bg-white px-3 py-1 rounded">
                      {promotionName}
                    </span>
                  )}
                </div>
                
                {/* Prices - More Visible */}
                <div className="flex items-baseline gap-4">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-3">
                      <span className="text-5xl font-bold text-red-600">
                        {new Intl.NumberFormat('vi-VN').format(discountPrice)}₫
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xl text-gray-500 line-through">
                        {new Intl.NumberFormat('vi-VN').format(originalPrice)}₫
                      </span>
                      <span className="text-sm bg-gray-200 text-gray-700 px-2 py-1 rounded font-medium">
                        Giá gốc
                      </span>
                    </div>
                  </div>
                </div>
                
                {/* Discount Info - Always Visible */}
                <div className="bg-white rounded-lg p-3 mt-3 border border-red-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm text-gray-600 font-medium">Tỷ lệ giảm giá: </span>
                      <span className="text-lg text-red-600 font-bold">
                        {Math.round(discountPercent)}%
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm text-gray-600 font-medium">Tiết kiệm: </span>
                      <span className="text-lg text-red-600 font-bold">
                        {new Intl.NumberFormat('vi-VN').format(originalPrice - discountPrice)}₫
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <span className="text-4xl font-bold text-gray-900">
                  {new Intl.NumberFormat('vi-VN').format(originalPrice || 0)}₫
                </span>
                <div className="text-sm text-gray-500 mt-2">
                  <span>Không có khuyến mãi</span>
                </div>
              </div>
            )}
          </div>

          {/* MÀU SẮC */}
          <div className="mb-6">
            <h3 className="font-semibold mb-2">CHỌN MÀU</h3>
            <div className="flex flex-wrap gap-3">
              {colors.map((c) => {
                let thumbUrl = '/placeholder.jpg';
                if (c.previewImage) {
                  thumbUrl = c.previewImage.startsWith('http')
                    ? c.previewImage
                    : `http://localhost:5000${c.previewImage.startsWith('/') ? c.previewImage : '/' + c.previewImage}`;
                }

                const isActive = selectedColor === c.TenMau;

                return (
                  <button
                    key={c.ID_Mau || c.TenMau}
                    type="button"
                    onClick={() => setSelectedColor(c.TenMau)}
                    className={`flex items-center gap-2 px-2 py-1 rounded-full border text-xs md:text-sm transition-colors ${
                      isActive
                        ? 'bg-white text-black border-black'
                        : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-100'
                    }`}
                  >
                    <img
                      src={thumbUrl}
                      alt={c.TenMau}
                      className="w-8 h-8 rounded-full object-cover border border-gray-300"
                      onError={(e) => {
                        e.target.src = '/placeholder.jpg';
                      }}
                    />
                    <span>{c.TenMau}</span>
                  </button>
                );
              })}
              {colors.length === 0 && (
                <span className="text-sm text-gray-400">Sản phẩm này chưa cấu hình màu sắc.</span>
              )}
            </div>
          </div>

          {/* KÍCH THƯỚC */}
          <div className="mb-6">
            <h3 className="font-semibold mb-2">CHỌN KÍCH THƯỚC</h3>
            <div className="flex gap-2">
              {sizes.map((s) => (
                <button
                  key={s.ID_KichThuoc}
                  onClick={() => setSelectedSize(s.TenKichThuoc)}
                  className={`px-4 py-2 border rounded ${selectedSize === s.TenKichThuoc ? 'bg-black text-white' : 'bg-white'}`}
                >
                  {s.TenKichThuoc}
                </button>
              ))}
            </div>
          </div>

          {/* SỐ LƯỢNG */}
          <div className="flex items-center gap-4 mb-6">
            <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-1 border">-</button>
            <span className="w-12 text-center">{quantity}</span>
            <button onClick={() => setQuantity(quantity + 1)} className="px-3 py-1 border">+</button>
            <button
              onClick={handleAddToCart}
              className="flex-1 bg-black text-white py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-800"
            >
              <ShoppingCart className="w-5 h-5" />
              THÊM VÀO GIỎ HÀNG
            </button>
            <button className="p-3 border rounded-lg hover:bg-gray-100">
              <Heart className="w-5 h-5" />
            </button>
          </div>

          {/* MÔ TẢ */}
          <div className="border-t pt-6">
            <h3 className="font-semibold mb-2">MÔ TẢ SẢN PHẨM</h3>
            <p className="text-gray-700 leading-relaxed">{product.ThongTin}</p>
          </div>
        </div>
      </div>

      {/* SẢN PHẨM TƯƠNG TỰ */}
      <div className="mt-16">
        <h2 className="text-2xl font-bold mb-6">SẢN PHẨM TƯƠNG TỰ</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {similarProducts.map((p) => {
            const firstBienThe = p.BienThes && p.BienThes.length > 0 ? p.BienThes[0] : null;
            const firstImage = firstBienThe?.Anhs?.[0]?.TenAnh || firstBienThe?.Anh?.[0]?.TenAnh || '/placeholder.jpg';
            const imageUrl = firstImage.startsWith('http') ? firstImage : `http://localhost:5000${firstImage.startsWith('/') ? firstImage : '/' + firstImage}`;
            const hasDiscount = p.giaKM && p.giaGoc && p.giaKM < p.giaGoc;
            const discountPercent = p.tyLeGiam || 0;
            
            return (
              <Link 
                key={p.ID_SanPham} 
                to={`/products/${p.ID_SanPham}`}
                className="border rounded-lg overflow-hidden hover:shadow-lg cursor-pointer relative group block transition-transform hover:scale-105"
              >
                {/* Discount Badge */}
                {hasDiscount && (
                  <div className="absolute top-2 right-2 z-10 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold px-2 py-1 rounded-lg shadow-lg">
                    -{Math.round(discountPercent)}%
                  </div>
                )}
                <img 
                  src={imageUrl} 
                  alt={p.Ten} 
                  className="w-full h-48 object-cover"
                  onError={(e) => {
                    e.target.src = '/placeholder.jpg';
                  }}
                />
                <div className="p-3">
                  <h4 className="font-medium text-sm mb-2 line-clamp-2">{p.Ten}</h4>
                  {hasDiscount ? (
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="text-red-600 font-bold text-base">
                          {new Intl.NumberFormat('vi-VN').format(p.giaKM)}₫
                        </span>
                      </div>
                      <span className="text-xs text-gray-400 line-through">
                        {new Intl.NumberFormat('vi-VN').format(p.giaGoc)}₫
                      </span>
                    </div>
                  ) : (
                    <p className="text-gray-900 font-bold text-base">
                      {new Intl.NumberFormat('vi-VN').format(p.giaGoc || 0)}₫
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* BÌNH LUẬN */}
      <div className="mt-16">
        <h2 className="text-2xl font-bold mb-6">ĐÁNH GIÁ SẢN PHẨM</h2>
        
        {/* Form bình luận */}
        <div className="bg-gray-50 p-6 rounded-lg mb-6">
          <textarea
            placeholder="Viết đánh giá của bạn..."
            className="w-full p-3 border rounded-lg mb-3"
            rows="3"
            value={newComment.NoiDung}
            onChange={(e) => setNewComment({ ...newComment, NoiDung: e.target.value })}
          />
          <div className="flex items-center gap-4">
            <div className="flex">
              {[1,2,3,4,5].map((star) => (
                <Star
                  key={star}
                  className={`w-6 h-6 cursor-pointer ${star <= newComment.DanhGia ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                  onClick={() => setNewComment({ ...newComment, DanhGia: star })}
                />
              ))}
            </div>
            <button onClick={handleComment} className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
              Gửi đánh giá
            </button>
          </div>
        </div>

        {/* Danh sách bình luận */}
        <div className="space-y-4">
          {comments.map((c) => (
            <div key={c.ID_BinhLuan} className="border-b pb-4">
              <div className="flex items-center gap-2 mb-1">
                <div className="font-semibold">{c.KhachHang?.HoTen || 'Khách'}</div>
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < c.DanhGia ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                  ))}
                </div>
              </div>
              <p className="text-gray-700">{c.NoiDung}</p>
              <p className="text-sm text-gray-500">{new Date(c.NgayBinhLuan).toLocaleDateString('vi-VN')}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}