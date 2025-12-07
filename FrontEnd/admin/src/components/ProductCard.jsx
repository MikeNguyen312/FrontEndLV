import { Link } from 'react-router-dom'

function ProductCard({ product }) {
  // Get first variant for image
  const firstVariant = product.BienThes?.[0]
  
  // Use backend calculated values if available, otherwise calculate from variant
  const originalPrice = product.giaGoc || firstVariant?.Gia || 0
  const discountPrice = product.giaKM || originalPrice
  const discountPercent = product.tyLeGiam || 0
  const hasDiscount = discountPercent > 0 && product.giaKM && product.giaKM < originalPrice

  // Lấy ảnh đầu tiên - handle both Anhs (plural) and Anh (singular)
  let firstImage = '/placeholder-shoe.jpg'
  const images = firstVariant?.Anhs || firstVariant?.Anh || []
  if (images.length > 0) {
    const imagePath = images[0].TenAnh
    if (imagePath) {
      if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
        firstImage = imagePath
      } else {
        firstImage = `http://localhost:5000${
          imagePath.startsWith('/') ? imagePath : '/' + imagePath
        }`
      }
    }
  }

  return (
    <div className="group relative bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-shadow">

      {/* 🔥 Badge giảm giá - Enhanced */}
      {hasDiscount && (
        <div className="absolute top-2 right-2 z-10 bg-gradient-to-r from-red-500 to-red-600 text-white text-sm font-bold px-3 py-1.5 rounded-lg shadow-lg flex items-center gap-1">
          <span className="text-xs">-</span>
          <span>{Math.round(discountPercent)}%</span>
        </div>
      )}

      {/* Ảnh sản phẩm */}
      <Link to={`/products/${product.ID_SanPham}`} className="block relative overflow-hidden">
        <img
          src={firstImage}
          alt={product.Ten}
          className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x400?text=Sneaker'
          }}
        />

        {/* Add to Cart Button (hover) */}
        <button className="absolute bottom-4 right-4 bg-orange-500 text-white rounded-full w-10 h-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-orange-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </Link>

      {/* Thông tin sản phẩm */}
      <div className="p-4">
        <div className="text-xs text-gray-500 mb-1">{product.Hang}</div>

        <Link to={`/products/${product.ID_SanPham}`} className="block">
          <h3 className="text-sm font-medium text-gray-900 mb-2 line-clamp-2 hover:text-blue-600">
            {product.Ten}
          </h3>
        </Link>

        {/* Giá - Enhanced with discount display */}
        <div className="flex flex-col gap-1">
          {hasDiscount ? (
            <>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold text-red-600">
                  {new Intl.NumberFormat('vi-VN').format(discountPrice)}₫
                </span>
                <span className="bg-red-100 text-red-600 text-xs font-semibold px-2 py-0.5 rounded">
                  -{Math.round(discountPercent)}%
                </span>
              </div>
              <span className="text-sm text-gray-400 line-through">
                {new Intl.NumberFormat('vi-VN').format(originalPrice)}₫
              </span>
            </>
          ) : (
            <span className="text-xl font-bold text-gray-900">
              {new Intl.NumberFormat('vi-VN').format(originalPrice)}₫
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProductCard
