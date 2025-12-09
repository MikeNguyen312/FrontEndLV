import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import API from '../services/api'

function ProductForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = !!id
  const [loading, setLoading] = useState(isEditing)
  const [uploading, setUploading] = useState(false)
  const [formData, setFormData] = useState({
    ID_SanPham: '',
    Ten: '',
    Loai: '',
    GioiTinh: 'Unisex',
    Hang: '',
    ThongTin: '',
    bienThe: [{ ID_BienThe: '', Gia: '', SoLuong: '', mau: [], kichThuoc: [], anh: [], newSizeName: '', newColorName: '', newColorHex: '#ffffff' }]
  })

  useEffect(() => {
    if (isEditing) {
      fetchProduct()
    }
  }, [id])

  const fetchProduct = async () => {
    try {
      const res = await API.get('/admin/products')
      const product = res.data.data.find(p => p.ID_SanPham === id)
      if (product) {
        setFormData({
          ID_SanPham: product.ID_SanPham,
          Ten: product.Ten,
          Loai: product.Loai,
          Hang: product.Hang,
          ThongTin: product.ThongTin || '',
          bienThe: product.BienThes?.map(bt => ({
            ID_BienThe: bt.ID_BienThe,
            Gia: bt.Gia,
            SoLuong: bt.SoLuong,
            mau: bt.Maus || [],
            kichThuoc: bt.KichThuocs || [],
            anh: bt.Anhs?.map(a => ({ ID_Anh: a.ID_Anh, TenAnh: a.TenAnh })) || [],
            newSizeName: '',
            newColorName: '',
            newColorHex: '#ffffff'
          })) || [{ ID_BienThe: '', Gia: '', SoLuong: '', mau: [], kichThuoc: [], anh: [], newSizeName: '', newColorName: '', newColorHex: '#ffffff' }]
        })
      }
    } catch (error) {
      console.error('Lỗi tải sản phẩm:', error)
      alert('Lỗi tải thông tin sản phẩm')
      navigate('/admin')
    } finally {
      setLoading(false)
    }
  }

  const handleVariantChange = (index, field, value) => {
    const newBienThe = [...formData.bienThe]
    newBienThe[index] = { ...newBienThe[index], [field]: value }
    setFormData({ ...formData, bienThe: newBienThe })
  }

  const handleAddVariant = () => {
    setFormData({
      ...formData,
      bienThe: [
        ...formData.bienThe,
        { ID_BienThe: '', Gia: '', SoLuong: '', mau: [], kichThuoc: [], anh: [], newSizeName: '', newColorName: '', newColorHex: '#ffffff' }
      ]
    })
  }

  const handleRemoveVariant = (index) => {
    if (formData.bienThe.length === 1) return
    const newBienThe = formData.bienThe.filter((_, i) => i !== index)
    setFormData({ ...formData, bienThe: newBienThe })
  }

  const handleImageUpload = async (event, variantIndex) => {
    const file = event.target.files[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn file ảnh')
      return
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Kích thước file không được vượt quá 5MB')
      return
    }

    setUploading(true)
    try {
      const uploadFormData = new FormData()
      uploadFormData.append('image', file)

      const res = await API.post('/upload/image', uploadFormData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      if (res.data.success) {
        // Add image to the variant
        const newBienThe = [...formData.bienThe]
        const imageId = `IMG${Date.now()}`
        const newImage = {
          ID_Anh: imageId,
          TenAnh: res.data.path
        }
        
        if (!newBienThe[variantIndex].anh) {
          newBienThe[variantIndex].anh = []
        }
        newBienThe[variantIndex].anh.push(newImage)
        
        setFormData({ ...formData, bienThe: newBienThe })
        alert('Upload ảnh thành công!')
      }
    } catch (error) {
      console.error('Lỗi upload ảnh:', error)
      alert('Lỗi upload ảnh: ' + (error.response?.data?.message || 'Có lỗi xảy ra'))
    } finally {
      setUploading(false)
      event.target.value = '' // Reset file input
    }
  }

  // URL-based image adding removed — only file upload is supported

  const handleRemoveImage = (variantIndex, imageIndex) => {
    const newBienThe = [...formData.bienThe]
    newBienThe[variantIndex].anh.splice(imageIndex, 1)
    setFormData({ ...formData, bienThe: newBienThe })
  }

  const handleAddColor = (variantIndex) => {
    const newBienThe = [...formData.bienThe]
    const name = (newBienThe[variantIndex].newColorName || '').trim()
    if (!name) return

    const id = `M${Date.now()}`
    if (!newBienThe[variantIndex].mau) newBienThe[variantIndex].mau = []
    newBienThe[variantIndex].mau.push({ ID_Mau: id, TenMau: name })
    newBienThe[variantIndex].newColorName = ''

    setFormData({ ...formData, bienThe: newBienThe })
  }

  const handleRemoveColor = (variantIndex, colorIndex) => {
    const newBienThe = [...formData.bienThe]
    newBienThe[variantIndex].mau.splice(colorIndex, 1)
    setFormData({ ...formData, bienThe: newBienThe })
  }

  const handleColorNameChange = (variantIndex, colorIndex, value) => {
    const newBienThe = [...formData.bienThe]
    if (!newBienThe[variantIndex].mau) return
    newBienThe[variantIndex].mau[colorIndex] = {
      ...newBienThe[variantIndex].mau[colorIndex],
      TenMau: value
    }
    setFormData({ ...formData, bienThe: newBienThe })
  }

  const handleColorHexChange = (variantIndex, colorIndex, value) => {
    const newBienThe = [...formData.bienThe]
    if (!newBienThe[variantIndex].mau) return
    newBienThe[variantIndex].mau[colorIndex] = {
      ...newBienThe[variantIndex].mau[colorIndex],
      Hex: value
    }
    setFormData({ ...formData, bienThe: newBienThe })
  }

  const handleAddSize = (variantIndex) => {
    const newBienThe = [...formData.bienThe]
    const name = (newBienThe[variantIndex].newSizeName || '').trim()
    if (!name) return

    const id = `K${Date.now()}`
    if (!newBienThe[variantIndex].kichThuoc) newBienThe[variantIndex].kichThuoc = []
    newBienThe[variantIndex].kichThuoc.push({ ID_KichThuoc: id, TenKichThuoc: name })
    newBienThe[variantIndex].newSizeName = ''

    setFormData({ ...formData, bienThe: newBienThe })
  }

  const handleRemoveSize = (variantIndex, sizeIndex) => {
    const newBienThe = [...formData.bienThe]
    newBienThe[variantIndex].kichThuoc.splice(sizeIndex, 1)
    setFormData({ ...formData, bienThe: newBienThe })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (isEditing) {
        await API.put(`/admin/products/${id}`, formData)
        alert('Cập nhật sản phẩm thành công!')
      } else {
        await API.post('/admin/products', formData)
        alert('Thêm sản phẩm thành công!')
      }
      navigate('/admin')
    } catch (error) {
      console.error('Lỗi:', error)
      alert(error.response?.data?.message || 'Có lỗi xảy ra')
    }
  }

  if (loading) return <div className="text-center py-8">Đang tải...</div>

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => navigate('/admin')}
          className="text-blue-600 hover:text-blue-800 mb-4 inline-flex items-center"
        >
          ← Quay lại
        </button>
        <h1 className="text-3xl font-bold text-gray-800">
          {isEditing ? 'Sửa sản phẩm' : 'Thêm sản phẩm mới'}
        </h1>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center justify-between">
                <span>ID Sản phẩm</span>
              </label>
              <input
                type="text"
                value={formData.ID_SanPham}
                readOnly
                placeholder='Tự động sinh'
                className="w-full px-4 py-2 border border-gray-200 rounded-md bg-gray-50 text-gray-500 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tên sản phẩm <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.Ten}
                onChange={(e) => setFormData({ ...formData, Ten: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Loại <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.Loai}
                onChange={(e) => setFormData({ ...formData, Loai: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Giới tính <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.GioiTinh}
                onChange={(e) => setFormData({ ...formData, GioiTinh: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
                <option value="Unisex">Unisex</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Hãng <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.Hang}
                onChange={(e) => setFormData({ ...formData, Hang: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Thông tin
            </label>
            <textarea
              value={formData.ThongTin}
              onChange={(e) => setFormData({ ...formData, ThongTin: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="4"
            />
          </div>

          <div className="border-t pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Biến thể sản phẩm</h3>
              <button
                type="button"
                onClick={handleAddVariant}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                Thêm Biến thể
              </button>
            </div>

            <div className="space-y-6">
              {formData.bienThe.map((variant, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-semibold text-gray-800">
                      Biến thể {index + 1}
                    </h4>
                    {formData.bienThe.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveVariant(index)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Xóa Biến thể
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        ID Biến thể
                      </label>
                      <div className="w-full px-4 py-2 border border-gray-100 rounded-md bg-gray-50 text-gray-700 text-sm">
                        {variant.ID_BienThe || 'Sẽ được tự động sinh (BT001, BT002,...) sau khi lưu'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Giá <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        step="0.01"
                        value={variant.Gia || ''}
                        onChange={(e) => handleVariantChange(index, 'Gia', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Số lượng <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={variant.SoLuong || ''}
                        onChange={(e) => handleVariantChange(index, 'SoLuong', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Hình ảnh sản phẩm
                    </label>
                    <div className="flex gap-4 mb-4">
                      <label className="cursor-pointer px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors inline-block">
                        {uploading ? 'Đang upload...' : 'Upload ảnh'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(e, index)}
                          disabled={uploading}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {variant.anh && variant.anh.length > 0 && (
                      <div className="grid grid-cols-4 gap-4">
                        {variant.anh.map((image, imgIndex) => (
                          <div key={imgIndex} className="relative group">
                            <img
                              src={image.TenAnh.startsWith('http') ? image.TenAnh : `http://localhost:5000${image.TenAnh}`}
                              alt={`Product ${imgIndex + 1}`}
                              className="w-full h-32 object-cover rounded border border-gray-300"
                              onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/200x200?text=Image+Error';
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(index, imgIndex)}
                              className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Colors */}
                  <div className="mt-6">
                    <div className="mb-2">
                      <span className="text-sm font-medium text-gray-700">Màu sắc</span>
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <input
                        type="text"
                        placeholder="Tên màu (VD: Đỏ, Xanh...)"
                        value={variant.newColorName || ''}
                        onChange={(e) => handleVariantChange(index, 'newColorName', e.target.value)}
                        className="flex-1 px-2 py-1 border border-gray-300 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddColor(index)}
                        className="text-xs px-3 py-1 bg-gray-200 text-gray-800 rounded-full hover:bg-gray-300 whitespace-nowrap"
                      >
                        + Thêm màu
                      </button>
                    </div>
                    {variant.mau && variant.mau.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {variant.mau.map((m, mIdx) => (
                          <span
                            key={mIdx}
                            className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs"
                          >
                            {m.TenMau}
                            <button
                              type="button"
                              onClick={() => handleRemoveColor(index, mIdx)}
                              className="ml-2 text-red-500 hover:text-red-700"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400">Chưa có màu sắc nào.</p>
                    )}
                  </div>

                  {/* Sizes */}
                  <div className="mt-4">
                    <div className="mb-2">
                      <span className="text-sm font-medium text-gray-700">Kích thước</span>
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <input
                        type="text"
                        placeholder="VD: S, M, L..."
                        value={variant.newSizeName || ''}
                        onChange={(e) => handleVariantChange(index, 'newSizeName', e.target.value)}
                        className="px-2 py-1 border border-gray-300 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddSize(index)}
                        className="text-xs px-3 py-1 bg-gray-200 text-gray-800 rounded-full hover:bg-gray-300"
                      >
                        + Thêm kích thước
                      </button>
                    </div>
                    {variant.kichThuoc && variant.kichThuoc.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {variant.kichThuoc.map((kt, kIdx) => (
                          <span
                            key={kIdx}
                            className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs"
                          >
                            {kt.TenKichThuoc}
                            <button
                              type="button"
                              onClick={() => handleRemoveSize(index, kIdx)}
                              className="ml-2 text-red-500 hover:text-red-700"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400">Chưa có kích thước nào.</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              {isEditing ? 'Cập nhật' : 'Thêm sản phẩm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProductForm
