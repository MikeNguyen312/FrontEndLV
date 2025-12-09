import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API from '../services/api'

const statusStyles = {
  'Chờ xác nhận': 'bg-yellow-100 text-yellow-800',
  'Đang xử lý': 'bg-blue-100 text-blue-800',
  'Đang giao': 'bg-purple-100 text-purple-800',
  'Hoàn thành': 'bg-green-100 text-green-800',
  Hủy: 'bg-red-100 text-red-800'
}

const formatCurrency = (value) =>
  new Intl.NumberFormat('vi-VN').format(Number(value) || 0) + '₫'

function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [expandedOrder, setExpandedOrder] = useState(null)
  const [actionMessage, setActionMessage] = useState(null) // { type: 'success' | 'error', message: string }
  const navigate = useNavigate()

  const fetchOrders = useCallback(async () => {
    try {
      setError('')
      setLoading(true)
      const res = await API.get('/orders/my')
      setOrders(res.data.data || [])
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/login', { replace: true })
        return
      }
      setError(err.response?.data?.message || 'Không thể tải danh sách đơn hàng')
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      navigate('/login', { replace: true })
      return
    }
    fetchOrders()
  }, [fetchOrders, navigate])

  const toggleExpand = (orderId) => {
    setExpandedOrder((prev) => (prev === orderId ? null : orderId))
  }

  const handleCancelOrder = async (orderId, currentStatus) => {
    if (currentStatus !== 'Chờ xác nhận') return

    const confirmed = window.confirm('Bạn có chắc chắn muốn hủy đơn hàng này không?')
    if (!confirmed) return

    try {
      setActionMessage(null)
      const res = await API.put(`/orders/${orderId}/cancel`)

      if (res.data?.success) {
        setOrders((prev) =>
          prev.map((order) =>
            order.ID_DonHang === orderId ? { ...order, TrangThai: 'Hủy' } : order
          )
        )

        setActionMessage({ type: 'success', message: res.data.message || 'Hủy đơn hàng thành công.' })
      } else {
        setActionMessage({ type: 'error', message: res.data?.message || 'Không thể hủy đơn hàng.' })
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/login', { replace: true })
        return
      }
      setActionMessage({
        type: 'error',
        message: err.response?.data?.message || 'Lỗi server khi hủy đơn hàng. Vui lòng thử lại.'
      })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">Đang tải đơn hàng...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.4em] text-gray-400">SZ SportZone</p>
            <h1 className="text-3xl font-bold text-gray-900 mt-2">Đơn hàng của tôi</h1>
            <p className="text-sm text-gray-500 mt-1">
              Theo dõi trạng thái và chi tiết các đơn hàng đã đặt tại SportZone.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/products')}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Tiếp tục mua sắm
            </button>
            <button
              onClick={fetchOrders}
              className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
            >
              Tải lại
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {actionMessage && (
          <div
            className={
              actionMessage.type === 'success'
                ? 'bg-green-50 border border-green-100 text-green-700 px-4 py-3 rounded-lg text-sm'
                : 'bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-lg text-sm'
            }
          >
            {actionMessage.message}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="bg-white border border-dashed border-gray-300 rounded-xl p-10 text-center">
            <p className="text-lg font-medium text-gray-900 mb-2">Bạn chưa có đơn hàng nào</p>
            <p className="text-gray-500 mb-6">Hãy khám phá bộ sưu tập và chọn đôi giày yêu thích nhé.</p>
            <button
              onClick={() => navigate('/products')}
              className="px-6 py-3 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors"
            >
              Bắt đầu mua sắm
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.ID_DonHang} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.4em] text-gray-400">Mã đơn hàng</p>
                    <p className="text-lg font-semibold text-gray-900">{order.ID_DonHang}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyles[order.TrangThai] || 'bg-gray-100 text-gray-800'}`}
                  >
                    {order.TrangThai}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6 text-sm">
                  <div>
                    <p className="text-gray-500">Ngày đặt</p>
                    <p className="font-medium text-gray-900">
                      {order.NgayDat ? new Date(order.NgayDat).toLocaleDateString('vi-VN') : '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500">Tổng tiền</p>
                    <p className="font-semibold text-gray-900">{formatCurrency(order.TongTien)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Thanh toán</p>
                    <p className="font-medium text-gray-900">{order.PhuongThucThanhToan || 'Thanh toán khi nhận hàng'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Giao đến</p>
                    <p className="font-medium text-gray-900 line-clamp-2">
                      {order.DiaChiGiaoHang || 'Cập nhật sau'}
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-gray-100 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      onClick={() => toggleExpand(order.ID_DonHang)}
                      className="flex items-center text-sm font-semibold text-gray-900 gap-2 hover:opacity-70"
                    >
                      {expandedOrder === order.ID_DonHang ? 'Ẩn chi tiết' : 'Xem chi tiết sản phẩm'}
                      <svg
                        className={`w-4 h-4 transition-transform ${expandedOrder === order.ID_DonHang ? 'rotate-180' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {order.TrangThai === 'Chờ xác nhận' && (
                      <button
                        onClick={() => handleCancelOrder(order.ID_DonHang, order.TrangThai)}
                        className="px-3 py-1.5 text-xs font-semibold rounded-full border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                      >
                        Hủy đơn hàng
                      </button>
                    )}
                  </div>

                  {expandedOrder === order.ID_DonHang && (
                    <div className="mt-4 space-y-4">
                      {order.ChiTietDonHangs?.map((item) => (
                        <div
                          key={item.ID_ChiTiet}
                          className="flex flex-wrap items-start justify-between gap-3 rounded-lg bg-gray-50 p-4"
                        >
                          <div>
                            <p className="font-medium text-gray-900">{item.SanPham?.Ten || 'Sản phẩm'}</p>
                            <p className="text-sm text-gray-500 mt-1">Số lượng: {item.SoLuong}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-500">Giá</p>
                            <p className="font-semibold text-gray-900">{formatCurrency(item.GiaBan)}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              Thành tiền: {formatCurrency((item.GiaBan || 0) * (item.SoLuong || 0))}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyOrders

