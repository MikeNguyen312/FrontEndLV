import { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import API from '../services/api'
import ProductCard from '../components/ProductCard'
import CATEGORY_COLLECTIONS from '../data/categoryCollections'

const normalizeText = (text = '') =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

const sortOptions = [
  { value: 'name-asc', label: 'Tên (A → Z)' },
  { value: 'name-desc', label: 'Tên (Z → A)' },
  { value: 'price-asc', label: 'Giá tăng dần' },
  { value: 'price-desc', label: 'Giá giảm dần' }
]

function CategoryPage() {
  const { slug } = useParams()
  const category = CATEGORY_COLLECTIONS[slug]
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState('name-asc')

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await API.get('/products')
        setProducts(res.data.data || [])
      } catch (error) {
        console.error('Lỗi tải sản phẩm theo loại:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  const filteredProducts = useMemo(() => {
    if (!category) return []
    const target = normalizeText(category.loaiMatch || category.title)
    return products.filter((product) => normalizeText(product.Loai || '') === target)
  }, [products, category])

  const sortedProducts = useMemo(() => {
    const sorted = [...filteredProducts]
    switch (sortBy) {
      case 'name-asc':
        sorted.sort((a, b) => a.Ten.localeCompare(b.Ten))
        break
      case 'name-desc':
        sorted.sort((a, b) => b.Ten.localeCompare(a.Ten))
        break
      case 'price-asc':
        sorted.sort((a, b) => (a.giaKM || a.giaGoc) - (b.giaKM || b.giaGoc))
        break
      case 'price-desc':
        sorted.sort((a, b) => (b.giaKM || b.giaGoc) - (a.giaKM || a.giaGoc))
        break
      default:
        break
    }
    return sorted
  }, [filteredProducts, sortBy])

  if (!category) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4 text-center">
        <div>
          <p className="text-sm uppercase tracking-[0.4em] text-gray-400 mb-4">404</p>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Không tìm thấy bộ sưu tập</h1>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-900 border-b border-gray-900"
          >
            Về trang chủ
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <p className="text-sm uppercase tracking-[0.4em] text-gray-400">Bộ sưu tập</p>
              <h2 className="text-3xl font-bold text-gray-900">{category.title}</h2>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">Sắp xếp:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/10"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">Đang tải...</div>
          ) : sortedProducts.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {sortedProducts.map((product) => (
                <ProductCard key={product.ID_SanPham} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              Chưa có sản phẩm nào trong bộ sưu tập này.
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default CategoryPage

