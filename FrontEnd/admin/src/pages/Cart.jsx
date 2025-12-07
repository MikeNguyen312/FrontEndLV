import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import { Trash2, Plus, Minus } from 'lucide-react';

export default function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [tongTien, setTongTien] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});
  const navigate = useNavigate();

  const getImageUrl = (imagePath) => {
    if (!imagePath) return '/placeholder.jpg';
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    // Use relative path from backend (database value)
    return `http://localhost:5000${imagePath.startsWith('/') ? imagePath : '/' + imagePath}`;
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }
      const res = await API.get('/cart');
      setCartItems(res.data.data || []);
      setTongTien(res.data.tongTien || 0);
    } catch (error) {
      console.error('Lỗi tải giỏ hàng:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (id, newQuantity) => {
    if (newQuantity < 1) return;
    
    setUpdating({ ...updating, [id]: true });
    try {
      await API.put(`/cart/${id}`, { SoLuong: newQuantity });
      await fetchCart();
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (error) {
      alert('Cập nhật số lượng thất bại');
    } finally {
      setUpdating({ ...updating, [id]: false });
    }
  };

  const removeItem = async (id) => {
    if (!confirm('Bạn có chắc muốn xóa sản phẩm này?')) return;
    
    setUpdating({ ...updating, [id]: true });
    try {
      await API.delete(`/cart/${id}`);
      await fetchCart();
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (error) {
      alert('Xóa sản phẩm thất bại');
    } finally {
      setUpdating({ ...updating, [id]: false });
    }
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      return;
    }

    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Đang tải giỏ hàng...</div>
      </div>
    );
  }

  const phiGiaoHang = tongTien > 0 ? 3680000 : 0;
  const tongCong = tongTien + phiGiaoHang;

  return (
    <div className="min-h-screen bg-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold mb-8">Giỏ Hàng Của Bạn</h1>

        {cartItems.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-xl text-gray-500 mb-4">Giỏ hàng của bạn đang trống</p>
            <button
              onClick={() => navigate('/products')}
              className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800"
            >
              Tiếp tục mua sắm
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.ID_GioHang}
                  className="bg-white border rounded-lg p-6 flex items-center gap-6 hover:shadow-md transition-shadow"
                >
                  {/* Product Image - Clickable link to product */}
                  <Link to={`/products/${item.ID_SanPham}`} className="flex-shrink-0">
                    <img
                      src={getImageUrl(item.HinhAnh)}
                      alt={item.TenSanPham}
                      className="w-32 h-32 object-cover rounded-lg border border-gray-200 hover:border-gray-400 transition-colors"
                      onError={(e) => {
                        e.target.src = '/placeholder.jpg';
                      }}
                    />
                  </Link>

                  {/* Product Info */}
                  <div className="flex-1">
                    <Link 
                      to={`/products/${item.ID_SanPham}`}
                      className="text-lg font-semibold mb-2 block hover:text-blue-600 transition-colors"
                    >
                      {item.TenSanPham}
                    </Link>
                    <div className="space-y-1">
                      {item.Mau && (
                        <p className="text-sm text-gray-600">Màu: <span className="font-medium">{item.Mau}</span></p>
                      )}
                      {item.KichThuoc && (
                        <p className="text-sm text-gray-600">Kích thước: <span className="font-medium">{item.KichThuoc}</span></p>
                      )}
                    </div>
                  </div>

                  {/* Quantity Selector */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => updateQuantity(item.ID_GioHang, item.SoLuong - 1)}
                      disabled={updating[item.ID_GioHang] || item.SoLuong <= 1}
                      className="p-1 border rounded hover:bg-gray-100 disabled:opacity-50"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-12 text-center font-medium">{item.SoLuong}</span>
                    <button
                      onClick={() => updateQuantity(item.ID_GioHang, item.SoLuong + 1)}
                      disabled={updating[item.ID_GioHang]}
                      className="p-1 border rounded hover:bg-gray-100 disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Price */}
                  <div className="text-right">
                    {item.GiaKM ? (
                      <div>
                        <p className="text-lg font-bold text-red-600">
                          {item.GiaKM.toLocaleString()}₫
                        </p>
                        <p className="text-sm text-gray-500 line-through">
                          {item.GiaGoc.toLocaleString()}₫
                        </p>
                      </div>
                    ) : (
                      <p className="text-lg font-bold">{item.Gia.toLocaleString()}₫</p>
                    )}
                    <p className="text-sm text-gray-500">
                      Tổng: {(item.Gia * item.SoLuong).toLocaleString()}₫
                    </p>
                  </div>

                  {/* Delete Button */}
                  <button
                    onClick={() => removeItem(item.ID_GioHang)}
                    disabled={updating[item.ID_GioHang]}
                    className="p-2 text-red-600 hover:bg-red-50 rounded disabled:opacity-50"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white border rounded-lg p-6 sticky top-4">
                <h2 className="text-2xl font-bold mb-6">Chi Tiết Đơn Hàng</h2>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Giá</span>
                    <span className="font-medium">{tongTien.toLocaleString()}₫</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Giao Hàng</span>
                    <span className="font-medium">{phiGiaoHang.toLocaleString()}₫</span>
                  </div>
                  <div className="border-t pt-4 flex justify-between text-xl font-bold">
                    <span>Tổng Tiền</span>
                    <span>{tongCong.toLocaleString()}₫</span>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
                >
                  Đặt Hàng
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

