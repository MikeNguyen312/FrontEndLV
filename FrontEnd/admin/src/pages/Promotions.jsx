import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import API from '../services/api'

function Promotions() {
  const [promotions, setPromotions] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetchPromotions()
  }, [])

  const fetchPromotions = async () => {
    try {
      const res = await API.get('/admin/promotions')
      setPromotions(res.data.data)
    } catch (error) {
      console.error('Lỗi tải khuyến mãi:', error)
      alert('Lỗi tải danh sách khuyến mãi')
    } finally {
      setLoading(false)
    }
  }

  const [searchTerm, setSearchTerm] = useState('')

  const normalizeText = (text = '') =>
    text
      .toString()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()

  const filteredPromotions = promotions.filter((promotion) => {
    if (!searchTerm.trim()) return true
    const query = normalizeText(searchTerm)
    const name = normalizeText(promotion.TenKhuyenMai || '')
    const productName = normalizeText(promotion.SanPham?.Ten || '')
    return name.includes(query) || productName.includes(query)
  })

  const handleDelete = async (id) => {
    if (!confirm('Bạn có chắc muốn xóa khuyến mãi này?')) return
    try {
      await API.delete(`/admin/promotions/${id}`)
      alert('Xóa khuyến mãi thành công!')
      fetchPromotions()
    } catch (error) {
      alert('Lỗi xóa khuyến mãi')
    }
  }

  const handleEdit = (promotionId) => {
    navigate(`/admin/promotions/edit/${promotionId}`)
  }

  if (loading) return <div className="text-center py-8">Đang tải...</div>

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Quản lý Khuyến mãi</h1>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-end w-full sm:w-auto">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên khuyến mãi, sản phẩm..."
            className="w-full sm:w-72 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            onClick={() => navigate('/admin/promotions/new')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            + Thêm khuyến mãi
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tên khuyến mãi</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sản phẩm</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tỷ lệ giảm</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ngày bắt đầu</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ngày kết thúc</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thao tác</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredPromotions.map((promotion) => (
              <tr key={promotion.ID_KhuyenMai}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {promotion.ID_KhuyenMai}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">{promotion.TenKhuyenMai}</td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {promotion.SanPham?.Ten || 'Toàn bộ sản phẩm'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                  {promotion.TyLeGiam}%
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(promotion.NgayBatDau).toLocaleDateString('vi-VN')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(promotion.NgayKetThuc).toLocaleDateString('vi-VN')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  <button
                    onClick={() => handleEdit(promotion.ID_KhuyenMai)}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    Sửa
                  </button>
                  <button
                    onClick={() => handleDelete(promotion.ID_KhuyenMai)}
                    className="text-red-600 hover:text-red-900"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Promotions
