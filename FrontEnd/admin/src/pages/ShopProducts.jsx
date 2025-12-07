import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import API from '../services/api'
import ProductCard from '../components/ProductCard'

function ShopProducts() {
  const [products, setProducts] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState('default')
  const [showSortDropdown, setShowSortDropdown] = useState(false)
  const [searchParams] = useSearchParams()

  useEffect(() => {
    fetchProducts()
  }, [])

  useEffect(() => {
    filterAndSortProducts()
  }, [products, searchParams, sortBy])

  const fetchProducts = async () => {
    try {
      const res = await API.get('/products')
      setProducts(res.data.data || [])
    } catch (error) {
      console.error('Lỗi tải sản phẩm:', error)
    } finally {
      setLoading(false)
    }
  }

  const normalizeText = (text) =>
    (text || '')
      .toString()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()

  const filterAndSortProducts = () => {
    let filtered = [...products]

    // Filter by product type (loai parameter) - apply first
    const loai = searchParams.get('loai')
    if (loai) {
      filtered = filtered.filter((p) => p.Loai === decodeURIComponent(loai))
    }

    // Filter by gender (category parameter) - include unisex items
    const category = searchParams.get('category')
    if (category === 'nam') {
      filtered = filtered.filter(p => p.GioiTinh === 'Nam' || p.GioiTinh === 'Unisex')
    } else if (category === 'nu') {
      filtered = filtered.filter(p => p.GioiTinh === 'Nữ' || p.GioiTinh === 'Unisex')
    }

    // Filter by gender (additional gender parameter) - include unisex items
    const gender = searchParams.get('gender')
    if (gender === 'nam') {
      filtered = filtered.filter(p => p.GioiTinh === 'Nam' || p.GioiTinh === 'Unisex')
    } else if (gender === 'nu') {
      filtered = filtered.filter(p => p.GioiTinh === 'Nữ' || p.GioiTinh === 'Unisex')
    }

    // Filter by promotion (discounted products)
    const promotion = searchParams.get('promotion')
    if (promotion === 'true') {
      filtered = filtered.filter((p) => p.giaKM && p.giaGoc && p.giaKM < p.giaGoc)
    }

    // Filter by search keyword (Tên, Loai)
    const searchQuery = searchParams.get('search')
    if (searchQuery) {
      const normalizedQuery = normalizeText(searchQuery)
      filtered = filtered.filter((p) => {
        const nameMatch = normalizeText(p.Ten).includes(normalizedQuery)
        const typeMatch = normalizeText(p.Loai).includes(normalizedQuery)
        const descMatch = p.MoTa ? normalizeText(p.MoTa).includes(normalizedQuery) : false
        return nameMatch || typeMatch || descMatch
      })
    }

    // Sort
    switch (sortBy) {
      case 'name-asc':
        filtered.sort((a, b) => a.Ten.localeCompare(b.Ten))
        break
      case 'name-desc':
        filtered.sort((a, b) => b.Ten.localeCompare(a.Ten))
        break
      case 'category-asc':
        filtered.sort((a, b) => (a.Loai || '').localeCompare(b.Loai || ''))
        break
      case 'brand-asc':
        filtered.sort((a, b) => (a.Hang || '').localeCompare(b.Hang || ''))
        break
      case 'price-asc': {
        const getPrice = (p) => (p.giaKM || p.giaGoc || 0)
        filtered.sort((a, b) => getPrice(a) - getPrice(b))
        break
      }
      case 'price-desc': {
        const getPrice = (p) => (p.giaKM || p.giaGoc || 0)
        filtered.sort((a, b) => getPrice(b) - getPrice(a))
        break
      }
      default:
        break
    }

    setFilteredProducts(filtered)
  }
  const nameSortOptions = [
    { value: 'name-asc', label: 'Tên (A → Z)' },
    { value: 'name-desc', label: 'Tên (Z → A)' },
  ]

  // Dynamic page title based on filters
  const getPageTitle = () => {
    const promotion = searchParams.get('promotion')
    const searchQuery = searchParams.get('search')
    const category = searchParams.get('category') // nam | nu
    const loai = searchParams.get('loai')
    const collection = searchParams.get('collection')

    if (promotion === 'true') return 'Khuyến Mãi'

    if (searchQuery) return `Kết quả cho "${searchQuery}"`

    let genderLabel = ''
    if (category === 'nam') genderLabel = 'Nam'
    else if (category === 'nu') genderLabel = 'Nữ'

    if (loai) {
      return genderLabel ? `${loai} ${genderLabel}` : loai
    }

    if (collection) {
      return genderLabel ? `${collection} ${genderLabel}` : collection
    }

    if (genderLabel) return `Sản Phẩm ${genderLabel}`

    return 'Sản Phẩm'
  }

  return (
    <div className="min-h-screen bg-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {searchParams.get('from') === 'admin_forbidden' && (
          <div className="mb-8 bg-yellow-50 border border-yellow-200 text-center py-6 px-4 rounded-lg">
            <p className="text-lg text-gray-800 mb-1">
              Chúng tôi không thể tìm thấy trang mà bạn đang tìm kiếm.
            </p>
            <p className="text-lg text-gray-800">Xin lỗi vì sự bất tiện này.</p>
          </div>
        )}
        {/* Header + Sort cố định */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {getPageTitle()}
          </h1>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Bên trái: dòng text sort, hover để xổ menu */}
            <div className="relative inline-flex group cursor-pointer text-sm text-gray-700">
              <div className="inline-flex items-center gap-1">
                <span>Sắp xếp</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
              <div className="absolute left-0 top-full mt-2 w-52 rounded-xl border border-gray-100 bg-white shadow-lg py-1 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity z-20">
                <button
                  type="button"
                  onClick={() => setSortBy('category-asc')}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                    sortBy === 'category-asc' ? 'text-gray-900 font-medium' : 'text-gray-700'
                  }`}
                >
                  Theo danh mục
                </button>
                <button
                  type="button"
                  onClick={() => setSortBy('brand-asc')}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                    sortBy === 'brand-asc' ? 'text-gray-900 font-medium' : 'text-gray-700'
                  }`}
                >
                  Theo thương hiệu
                </button>
                <button
                  type="button"
                  onClick={() => setSortBy('price-asc')}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                    sortBy === 'price-asc' ? 'text-gray-900 font-medium' : 'text-gray-700'
                  }`}
                >
                  Giá tăng dần
                </button>
                <button
                  type="button"
                  onClick={() => setSortBy('price-desc')}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                    sortBy === 'price-desc' ? 'text-gray-900 font-medium' : 'text-gray-700'
                  }`}
                >
                  Giá giảm dần
                </button>
              </div>
            </div>

            {/* Sort theo tên: dropdown kiểu button + menu */}
            <div className="relative flex justify-start md:justify-end">
              <button
                type="button"
                onClick={() => setShowSortDropdown((prev) => !prev)}
                className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-full text-sm text-gray-800 bg-white hover:bg-gray-50 transition-colors"
              >
                <span>
                  {sortBy === 'name-desc'
                    ? 'Tên (Z → A)'
                    : sortBy === 'name-asc'
                      ? 'Tên (A → Z)'
                      : 'Sort theo tên'}
                </span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {showSortDropdown && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl border border-gray-100 bg-white shadow-lg py-1 z-20">
                  {nameSortOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        setSortBy(option.value)
                        setShowSortDropdown(false)
                      }}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center justify-between ${
                        sortBy === option.value ? 'text-gray-900 font-medium' : 'text-gray-700'
                      }`}
                    >
                      <span>{option.label}</span>
                      {sortBy === option.value && (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center py-12">Đang tải...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12 text-gray-500">Không tìm thấy sản phẩm nào</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.ID_SanPham} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ShopProducts

