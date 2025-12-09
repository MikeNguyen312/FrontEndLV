import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import API from '../services/api'

function Products() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const res = await API.get('/admin/products')
      setProducts(res.data.data)
    } catch (error) {
      console.error('Lỗi tải sản phẩm:', error)

      if (error.response && error.response.status === 403) {
        // Người dùng không phải admin: chuyển sang trang Sản phẩm dành cho user
        navigate('/products?from=admin_forbidden')
      } else {
        alert('Lỗi tải danh sách sản phẩm')
      }
    } finally {
      setLoading(false)
    }
  }

  const normalizeText = (text = '') =>
    text
      .toString()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()

  const filteredProducts = products.filter((product) => {
    if (!searchTerm.trim()) return true
    const query = normalizeText(searchTerm)
    const name = normalizeText(product.Ten)
    const type = normalizeText(product.Loai)
    const brand = normalizeText(product.Hang)
    return name.includes(query) || type.includes(query) || brand.includes(query)
  })

  const handleDelete = async (id, e) => {
    e.stopPropagation() // Prevent row click
    if (!confirm('Bạn có chắc muốn xóa sản phẩm này?')) return
    try {
      await API.delete(`/admin/products/${id}`)
      alert('Xóa sản phẩm thành công!')
      fetchProducts()
    } catch (error) {
      alert('Lỗi xóa sản phẩm')
    }
  }

  const handleEdit = (productId, e) => {
    e.stopPropagation() // Prevent row click
    navigate(`/admin/products/edit/${productId}`)
  }

  const handleRowClick = (productId) => {
    navigate(`/admin/products/${productId}`)
  }

  if (loading) return <div className="text-center py-8">Đang tải...</div>

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Quản lý Sản phẩm</h1>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-end w-full sm:w-auto">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên, loại, hãng..."
            className="w-full sm:w-64 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            onClick={() => navigate('/admin/products/new')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            + Thêm sản phẩm
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tên</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Loại</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hãng</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Giá</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Số lượng</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thao tác</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredProducts.map((product) => {
              const firstVariant = product.BienThes?.[0]
              return (
                <tr
                  key={product.ID_SanPham}
                  onClick={() => handleRowClick(product.ID_SanPham)}
                  className="cursor-pointer hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.ID_SanPham}</td>
                  <td className="px-6 py-4 text-sm text-gray-900 font-medium">{product.Ten}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.Loai}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.Hang}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {firstVariant ? new Intl.NumberFormat('vi-VN').format(firstVariant.Gia) + ' đ' : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {firstVariant?.SoLuong || 0}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={(e) => handleEdit(product.ID_SanPham, e)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={(e) => handleDelete(product.ID_SanPham, e)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Products
