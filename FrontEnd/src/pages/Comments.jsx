import { useState, useEffect } from 'react'
import API from '../services/api'

function Comments() {
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchComments()
  }, [])

  const fetchComments = async () => {
    try {
      const res = await API.get('/admin/comments')
      setComments(res.data.data)
    } catch (error) {
      console.error('Lỗi tải bình luận:', error)
      alert('Lỗi tải danh sách bình luận')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Bạn có chắc muốn xóa bình luận này?')) return
    try {
      await API.delete(`/admin/comments/${id}`)
      alert('Xóa bình luận thành công!')
      fetchComments()
    } catch (error) {
      alert('Lỗi xóa bình luận')
    }
  }

  const renderStars = (rating) => {
    return '⭐'.repeat(rating) + '☆'.repeat(5 - rating)
  }

  const normalizeText = (text = '') =>
    text
      .toString()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()

  const filteredComments = comments.filter((comment) => {
    if (!searchTerm.trim()) return true
    const query = normalizeText(searchTerm)
    const customerName = normalizeText(comment.KhachHang?.HoTen || '')
    const customerEmail = normalizeText(comment.KhachHang?.Email || '')
    const productName = normalizeText(comment.SanPham?.Ten || '')
    const content = normalizeText(comment.NoiDung || '')
    return (
      customerName.includes(query) ||
      customerEmail.includes(query) ||
      productName.includes(query) ||
      content.includes(query)
    )
  })

  if (loading) return <div className="text-center py-8">Đang tải...</div>

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Quản lý Bình luận</h1>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-end w-full sm:w-auto">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo khách hàng, email, sản phẩm, nội dung..."
            className="w-full sm:w-80 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Khách hàng</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sản phẩm</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nội dung</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Đánh giá</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ngày bình luận</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thao tác</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredComments.map((comment) => (
              <tr key={comment.ID_BinhLuan}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {comment.ID_BinhLuan}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  <div>{comment.KhachHang?.HoTen || '-'}</div>
                  <div className="text-xs text-gray-500">{comment.KhachHang?.Email || '-'}</div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {comment.SanPham?.Ten || '-'}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900 max-w-md">
                  {comment.NoiDung}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <div className="flex items-center">
                    <span className="mr-2">{renderStars(comment.DanhGia || 0)}</span>
                    <span className="text-gray-600">({comment.DanhGia}/5)</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(comment.NgayBinhLuan).toLocaleDateString('vi-VN')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => handleDelete(comment.ID_BinhLuan)}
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

export default Comments

