import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import API from '../services/api'

function PromotionForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = !!id
  const [loading, setLoading] = useState(isEditing)
  const [products, setProducts] = useState([])
  const [formData, setFormData] = useState({
    ID_KhuyenMai: '',
    ID_SanPham: '',
    TenKhuyenMai: '',
    TyLeGiam: '',
    NgayBatDau: '',
    NgayKetThuc: ''
  })

  useEffect(() => {
    fetchProducts()
    if (isEditing) {
      fetchPromotion()
    }
  }, [id])

  const fetchProducts = async () => {
    try {
      const res = await API.get('/admin/products')
      setProducts(res.data.data)
    } catch (error) {
      console.error('Lỗi tải sản phẩm:', error)
    }
  }

  const fetchPromotion = async () => {
    try {
      const res = await API.get('/admin/promotions')
      const promotion = res.data.data.find(p => p.ID_KhuyenMai === id)
      if (promotion) {
        const formatDateTime = (dateString) => {
          if (!dateString) return ''
          const date = new Date(dateString)
          const year = date.getFullYear()
          const month = String(date.getMonth() + 1).padStart(2, '0')
          const day = String(date.getDate()).padStart(2, '0')
          const hours = String(date.getHours()).padStart(2, '0')
          const minutes = String(date.getMinutes()).padStart(2, '0')
          return `${year}-${month}-${day}T${hours}:${minutes}`
        }
        setFormData({
          ID_KhuyenMai: promotion.ID_KhuyenMai,
          ID_SanPham: promotion.ID_SanPham || '',
          TenKhuyenMai: promotion.TenKhuyenMai,
          TyLeGiam: promotion.TyLeGiam,
          NgayBatDau: formatDateTime(promotion.NgayBatDau),
          NgayKetThuc: formatDateTime(promotion.NgayKetThuc)
        })
      }
    } catch (error) {
      console.error('Lỗi tải khuyến mãi:', error)
      alert('Lỗi tải thông tin khuyến mãi')
      navigate('/admin/promotions')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const data = {
        ...formData,
        ID_SanPham: formData.ID_SanPham || null,
        TyLeGiam: parseFloat(formData.TyLeGiam),
        NgayBatDau: new Date(formData.NgayBatDau).toISOString(),
        NgayKetThuc: new Date(formData.NgayKetThuc).toISOString()
      }
      if (isEditing) {
        await API.put(`/admin/promotions/${id}`, data)
        alert('Cập nhật khuyến mãi thành công!')
      } else {
        await API.post('/admin/promotions', data)
        alert('Thêm khuyến mãi thành công!')
      }
      navigate('/admin/promotions')
    } catch (error) {
      console.error('Lỗi:', error)
      alert(error.response?.data?.message || 'Có lỗi xảy ra')
    }
  }

  if (loading) return <div className="text-center py-8">Đang tải...</div>

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => navigate('/admin/promotions')}
          className="text-blue-600 hover:text-blue-800 mb-4 inline-flex items-center"
        >
          ← Quay lại
        </button>
        <h1 className="text-3xl font-bold text-gray-800">
          {isEditing ? 'Sửa khuyến mãi' : 'Thêm khuyến mãi mới'}
        </h1>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center justify-between">
              <span>ID Khuyến mãi</span>
              {!isEditing && <span className="text-xs text-gray-500">Tự động sinh</span>}
            </label>
            <input
              type="text"
              value={formData.ID_KhuyenMai}
              readOnly
              className="w-full px-4 py-2 border border-gray-200 rounded-md bg-gray-50 text-gray-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tên khuyến mãi <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.TenKhuyenMai}
              onChange={(e) => setFormData({ ...formData, TenKhuyenMai: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sản phẩm (để trống = toàn bộ sản phẩm)
            </label>
            <select
              value={formData.ID_SanPham}
              onChange={(e) => setFormData({ ...formData, ID_SanPham: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Toàn bộ sản phẩm</option>
              {products.map((p) => (
                <option key={p.ID_SanPham} value={p.ID_SanPham}>
                  {p.Ten}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tỷ lệ giảm (%) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              required
              min="0"
              max="100"
              step="0.01"
              value={formData.TyLeGiam}
              onChange={(e) => setFormData({ ...formData, TyLeGiam: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ngày bắt đầu <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                required
                value={formData.NgayBatDau}
                onChange={(e) => setFormData({ ...formData, NgayBatDau: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ngày kết thúc <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                required
                value={formData.NgayKetThuc}
                onChange={(e) => setFormData({ ...formData, NgayKetThuc: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={() => navigate('/admin/promotions')}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              {isEditing ? 'Cập nhật' : 'Thêm khuyến mãi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PromotionForm

