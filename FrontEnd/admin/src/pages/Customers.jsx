import { useState, useEffect } from 'react'
import API from '../services/api'

function Customers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState({
    HoTen: '',
    GioiTinh: 'Khác',
    SoDienThoai: '',
    Email: '',
    Password: '',
    DiaChi: ''
  })

  useEffect(() => {
    fetchCustomers()
  }, [])

  const fetchCustomers = async () => {
    try {
      const res = await API.get('/customers')
      setCustomers(res.data.data)
    } catch (error) {
      console.error('Lỗi tải khách hàng:', error)
      alert('Lỗi tải danh sách khách hàng')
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

  const filteredCustomers = customers.filter((customer) => {
    if (!searchTerm.trim()) return true
    const query = normalizeText(searchTerm)
    const name = normalizeText(customer.HoTen)
    const phone = normalizeText(customer.SoDienThoai)
    const email = normalizeText(customer.Email)
    const address = normalizeText(customer.DiaChi)
    return (
      name.includes(query) ||
      phone.includes(query) ||
      email.includes(query) ||
      address.includes(query)
    )
  })

  const handleDelete = async (id) => {
    if (!confirm('Bạn có chắc muốn xóa khách hàng này?')) return
    try {
      await API.delete(`/customers/${id}`)
      alert('Xóa khách hàng thành công!')
      fetchCustomers()
    } catch (error) {
      alert('Lỗi xóa khách hàng')
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!formData.HoTen || !formData.SoDienThoai || !formData.Email || !formData.DiaChi) {
      alert('Vui lòng điền đầy đủ thông tin bắt buộc.')
      return
    }
    setCreating(true)
    try {
      await API.post('/customers', formData)
      alert('Tạo khách hàng thành công!')
      setFormData({
        HoTen: '',
        GioiTinh: 'Khác',
        SoDienThoai: '',
        Email: '',
        Password: '',
        DiaChi: ''
      })
      fetchCustomers()
    } catch (error) {
      alert(error.response?.data?.message || 'Không thể tạo khách hàng')
    } finally {
      setCreating(false)
    }
  }

  if (loading) return <div className="text-center py-8">Đang tải...</div>

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Quản lý Khách hàng</h1>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-end w-full sm:w-auto">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên, SĐT, email, địa chỉ..."
            className="w-full sm:w-72 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Thêm khách hàng mới</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Họ tên *</label>
            <input
              type="text"
              value={formData.HoTen}
              onChange={(e) => setFormData({ ...formData, HoTen: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Giới tính</label>
            <select
              value={formData.GioiTinh}
              onChange={(e) => setFormData({ ...formData, GioiTinh: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
            >
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
              <option value="Khác">Khác</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại *</label>
            <input
              type="tel"
              value={formData.SoDienThoai}
              onChange={(e) => setFormData({ ...formData, SoDienThoai: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input
              type="email"
              value={formData.Email}
              onChange={(e) => setFormData({ ...formData, Email: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ *</label>
            <input
              type="text"
              value={formData.DiaChi}
              onChange={(e) => setFormData({ ...formData, DiaChi: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu (tùy chọn)</label>
            <input
              type="password"
              value={formData.Password}
              onChange={(e) => setFormData({ ...formData, Password: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              placeholder="Bỏ trống = 12345678"
            />
          </div>
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={creating}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60"
            >
              {creating ? 'Đang tạo...' : 'Thêm khách hàng'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Họ tên</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Số điện thoại</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Địa chỉ</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thao tác</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredCustomers.map((customer) => (
              <tr key={customer.ID_KhachHang}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {customer.ID_KhachHang}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {customer.HoTen}
                  <div className="text-xs text-gray-500">{customer.GioiTinh}</div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {customer.SoDienThoai}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {customer.Email}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.DiaChi}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => handleDelete(customer.ID_KhachHang)}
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

export default Customers

