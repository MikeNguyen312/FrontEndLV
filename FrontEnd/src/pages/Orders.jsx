import { useState, useEffect } from 'react'
import API from '../services/api'

function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      const res = await API.get('/admin/orders')
      setOrders(res.data.data)
    } catch (error) {
      console.error('Lỗi tải đơn hàng:', error)
      alert('Lỗi tải danh sách đơn hàng')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await API.put(`/admin/orders/${orderId}`, { TrangThai: newStatus })
      alert('Cập nhật trạng thái thành công!')
      fetchOrders()
    } catch (error) {
      alert('Lỗi cập nhật trạng thái')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Bạn có chắc muốn xóa đơn hàng này?')) return
    try {
      await API.delete(`/admin/orders/${id}`)
      alert('Xóa đơn hàng thành công!')
      fetchOrders()
    } catch (error) {
      alert('Lỗi xóa đơn hàng')
    }
  }

  const statusColors = {
    'Chờ xác nhận': 'bg-yellow-100 text-yellow-800',
    'Đang xử lý': 'bg-blue-100 text-blue-800',
    'Đang giao': 'bg-purple-100 text-purple-800',
    'Hoàn thành': 'bg-green-100 text-green-800',
    'Hủy': 'bg-red-100 text-red-800'
  }

  const normalizeText = (text = '') =>
    text
      .toString()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()

  const filteredOrders = orders.filter((order) => {
    if (!searchTerm.trim()) return true
    const query = normalizeText(searchTerm)
    const id = normalizeText(String(order.ID_DonHang))
    const name = normalizeText(order.KhachHang?.HoTen || '')
    const phone = normalizeText(order.KhachHang?.SoDienThoai || '')
    const status = normalizeText(order.TrangThai || '')
    const payment = normalizeText(order.PhuongThucThanhToan || '')
    return (
      id.includes(query) ||
      name.includes(query) ||
      phone.includes(query) ||
      status.includes(query) ||
      payment.includes(query)
    )
  })

  if (loading) return <div className="text-center py-8">Đang tải...</div>

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Quản lý Đơn hàng</h1>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-end w-full sm:w-auto">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo mã đơn, khách hàng, SĐT, trạng thái..."
            className="w-full sm:w-80 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mã đơn</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Khách hàng</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ngày đặt</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tổng tiền</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thanh toán</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sản phẩm</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thao tác</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredOrders.map((order) => (
              <tr key={order.ID_DonHang}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {order.ID_DonHang}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  <div>{order.KhachHang?.HoTen || '-'}</div>
                  <div className="text-xs text-gray-500">{order.KhachHang?.SoDienThoai || '-'}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(order.NgayDat).toLocaleDateString('vi-VN')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {new Intl.NumberFormat('vi-VN').format(order.TongTien)} đ
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {order.PhuongThucThanhToan}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <select
                    value={order.TrangThai}
                    onChange={(e) => handleStatusChange(order.ID_DonHang, e.target.value)}
                    className={`text-xs font-medium px-2 py-1 rounded-full ${statusColors[order.TrangThai] || 'bg-gray-100 text-gray-800'}`}
                  >
                    <option value="Chờ xác nhận">Chờ xác nhận</option>
                    <option value="Đang xử lý">Đang xử lý</option>
                    <option value="Đang giao">Đang giao</option>
                    <option value="Hoàn thành">Hoàn thành</option>
                    <option value="Hủy">Hủy</option>
                  </select>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {order.ChiTietDonHangs?.map((ct, idx) => (
                    <div key={idx} className="text-xs">
                      {ct.SanPham?.Ten} x{ct.SoLuong}
                    </div>
                  ))}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => handleDelete(order.ID_DonHang)}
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

export default Orders

