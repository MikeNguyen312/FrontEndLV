import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import API from '../services/api'

function ProductVariants() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [variants, setVariants] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchProduct()
    fetchVariants()
  }, [id])

  const fetchProduct = async () => {
    try {
      const res = await API.get(`/products/${id}`)
      setProduct(res.data.data)
    } catch (error) {
      alert('Lỗi tải sản phẩm')
      navigate('/admin')
    }
  }

  const fetchVariants = async () => {
    try {
      const res = await API.get(`/admin/variants/${id}`)
      setVariants(res.data.data || [])
    } catch (error) {
      console.error('Lỗi tải biến thể:', error)
      alert('Lỗi tải biến thể')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (index, field, value) => {
    const next = [...variants]
    next[index] = { ...next[index], [field]: value }
    setVariants(next)
  }

  const handleAddVariantRow = () => {
    setVariants([
      ...variants,
      { ID_BienThe: '', ID_SanPham: id, Gia: '', SoLuong: '' }
    ])
  }

  const handleRemoveVariantRow = (index) => {
    const v = variants[index]
    if (v && v.ID_BienThe) {
      if (!confirm('Xóa biến thể này?')) return
      handleDeleteVariant(v.ID_BienThe, index)
      return
    }
    setVariants(variants.filter((_, i) => i !== index))
  }

  const handleSaveVariant = async (variant, index) => {
    if (!variant.Gia || !variant.SoLuong) {
      alert('Vui lòng nhập đủ Giá và Số lượng')
      return
    }

    setSaving(true)
    try {
      if (!variants[index]?.ID_BienThe) {
        const payload = {
          ID_SanPham: id,
          Gia: variant.Gia,
          SoLuong: variant.SoLuong
        }
        await API.post('/admin/variants', payload)
        alert('Thêm biến thể thành công!')
      } else {
        const payload = {
          Gia: variant.Gia,
          SoLuong: variant.SoLuong
        }
        await API.put(`/admin/variants/${variant.ID_BienThe}`, payload)
        alert('Cập nhật biến thể thành công!')
      }
      fetchVariants()
    } catch (error) {
      console.error('Lỗi lưu biến thể:', error)
      alert(error.response?.data?.message || 'Lỗi lưu biến thể')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteVariant = async (ID_BienThe, index) => {
    if (!confirm('Bạn có chắc muốn xóa biến thể này?')) return
    try {
      await API.delete(`/admin/variants/${ID_BienThe}`)
      alert('Xóa biến thể thành công!')
      const next = [...variants]
      next.splice(index, 1)
      setVariants(next)
    } catch (error) {
      console.error('Lỗi xóa biến thể:', error)
      alert('Lỗi xóa biến thể')
    }
  }

  if (loading) return <div className="text-center py-8">Đang tải...</div>

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <button
            onClick={() => navigate('/admin')}
            className="text-blue-600 hover:text-blue-800 mb-2 inline-flex items-center"
          >
            ← Quay lại danh sách
          </button>
          <h1 className="text-3xl font-bold text-gray-800">
            Biến thể sản phẩm
          </h1>
          {product && (
            <p className="text-gray-600 mt-1">
              {product.Ten} (ID: {product.ID_SanPham})
            </p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Danh sách Biến thể</h2>
          <button
            type="button"
            onClick={handleAddVariantRow}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
          >
            Thêm dòng Biến thể
          </button>
        </div>

        <div className="space-y-4">
          {variants.map((variant, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 flex items-end gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ID Biến thể
                </label>
                <div className="px-3 py-2 border border-gray-100 rounded-md bg-gray-50 text-gray-700 text-sm">
                  {variant.ID_BienThe || 'Sẽ được tự động sinh sau khi lưu'}
                </div>
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Giá <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  value={variant.Gia || ''}
                  onChange={(e) => handleChange(index, 'Gia', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Số lượng <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  value={variant.SoLuong || ''}
                  onChange={(e) => handleChange(index, 'SoLuong', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveVariant(variant, index)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  Lưu
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveVariantRow(index)}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                >
                  Xóa
                </button>
              </div>
            </div>
          ))}

          {variants.length === 0 && (
            <div className="text-gray-500 text-sm">Chưa có biến thể nào.</div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProductVariants
