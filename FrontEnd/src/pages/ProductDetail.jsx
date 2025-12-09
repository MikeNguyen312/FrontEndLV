import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import API from '../services/api'

function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProduct()
  }, [id])

  const fetchProduct = async () => {
    try {
      const res = await API.get(`/products/${id}`)
      setProduct(res.data.data)
    } catch (error) {
      console.error('Lỗi tải sản phẩm:', error)
      alert('Lỗi tải thông tin sản phẩm')
      navigate('/admin')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Bạn có chắc muốn xóa sản phẩm này?')) return
    try {
      await API.delete(`/admin/products/${id}`)
      alert('Xóa sản phẩm thành công!')
      navigate('/admin')
    } catch (error) {
      alert('Lỗi xóa sản phẩm')
    }
  }

  const getImageUrl = (imagePath) => {
    if (!imagePath) return 'https://via.placeholder.com/400x400?text=No+Image'
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath
    }
    return `http://localhost:5000${imagePath.startsWith('/') ? imagePath : '/' + imagePath}`
  }

  if (loading) return <div className="text-center py-8">Đang tải...</div>
  if (!product) return <div className="text-center py-8">Không tìm thấy sản phẩm</div>

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => navigate('/admin')}
          className="text-blue-600 hover:text-blue-800 mb-4 inline-flex items-center"
        >
          ← Quay lại
        </button>
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">Chi tiết Sản phẩm</h1>
          <div className="space-x-2">
            <button
              onClick={() => navigate(`/admin/products/edit/${id}`)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Sửa sản phẩm
            </button>
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Xóa sản phẩm
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">{product.Ten}</h2>
            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-gray-500">ID Sản phẩm:</span>
                <span className="ml-2 text-gray-900">{product.ID_SanPham}</span>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Loại:</span>
                <span className="ml-2 text-gray-900">{product.Loai}</span>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Hãng:</span>
                <span className="ml-2 text-gray-900">{product.Hang}</span>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Giới tính:</span>
                <span className="ml-2 text-gray-900">{product.GioiTinh}</span>
              </div>
              {product.ThongTin && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Thông tin:</span>
                  <p className="mt-1 text-gray-900">{product.ThongTin}</p>
                </div>
              )}
            </div>
          </div>

          {/* Price and Promotion Info */}
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Giá và Khuyến mãi</h3>
            {product.giaKM && product.giaKM < product.giaGoc ? (
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500 line-through">
                    {new Intl.NumberFormat('vi-VN').format(product.giaGoc)}₫
                  </span>
                  <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                    -{product.tyLeGiam}%
                  </span>
                </div>
                <div className="text-3xl font-bold text-red-600">
                  {new Intl.NumberFormat('vi-VN').format(product.giaKM)}₫
                </div>
                {product.tenKhuyenMai && (
                  <div className="text-sm text-gray-600">
                    Khuyến mãi: {product.tenKhuyenMai}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-3xl font-bold text-gray-900">
                {new Intl.NumberFormat('vi-VN').format(product.giaGoc || 0)}₫
              </div>
            )}
          </div>
        </div>

        {/* Variants */}
        <div className="border-t pt-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Biến thể sản phẩm</h3>
          <div className="space-y-6">
            {product.BienThes?.map((variant, idx) => (
              <div key={idx} className="border border-gray-200 rounded-lg p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
                  <div>
                    <span className="text-sm font-medium text-gray-500">ID Biến thể:</span>
                    <span className="ml-2 text-gray-900">{variant.ID_BienThe}</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">Giá:</span>
                    <span className="ml-2 text-gray-900 font-semibold">
                      {new Intl.NumberFormat('vi-VN').format(variant.Gia)}₫
                    </span>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">Số lượng:</span>
                    <span className="ml-2 text-gray-900">{variant.SoLuong}</span>
                  </div>
                </div>

                {/* Colors */}
                {variant.Maus && variant.Maus.length > 0 && (
                  <div className="mb-4">
                    <span className="text-sm font-medium text-gray-500">Màu sắc: </span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {variant.Maus.map((mau, mIdx) => (
                        <span
                          key={mIdx}
                          className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm"
                        >
                          {mau.TenMau}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sizes */}
                {variant.KichThuocs && variant.KichThuocs.length > 0 && (
                  <div className="mb-4">
                    <span className="text-sm font-medium text-gray-500">Kích thước: </span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {variant.KichThuocs.map((kt, kIdx) => (
                        <span
                          key={kIdx}
                          className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm"
                        >
                          {kt.TenKichThuoc}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Images */}
                {variant.Anhs && variant.Anhs.length > 0 && (
                  <div>
                    <span className="text-sm font-medium text-gray-500 block mb-2">Hình ảnh:</span>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {variant.Anhs.map((anh, aIdx) => (
                        <div key={aIdx} className="relative group">
                          <img
                            src={getImageUrl(anh.TenAnh)}
                            alt={`${product.Ten} ${aIdx + 1}`}
                            className="w-full h-32 object-cover rounded border border-gray-300"
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/200x200?text=Image+Error'
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Comments */}
        {product.BinhLuans && product.BinhLuans.length > 0 && (
          <div className="border-t pt-6 mt-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              Bình luận ({product.BinhLuans.length})
            </h3>
            <div className="space-y-4">
              {product.BinhLuans.map((comment, cIdx) => (
                <div key={cIdx} className="border-l-4 border-blue-500 pl-4 py-2">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900">
                      {comment.KhachHang?.HoTen || 'Khách hàng'}
                    </span>
                    <div className="flex items-center space-x-2">
                      <span className="text-yellow-500">
                        {'⭐'.repeat(comment.DanhGia || 0)}
                      </span>
                      <span className="text-sm text-gray-500">
                        {new Date(comment.NgayBinhLuan).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                  </div>
                  <p className="text-gray-700">{comment.NoiDung}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProductDetail

