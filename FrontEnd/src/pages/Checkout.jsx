import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import API from '../services/api'

function Checkout() {
  const [cartItems, setCartItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('Thanh toán khi nhận hàng')
  const navigate = useNavigate()

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token) {
          navigate('/login')
          return
        }

        const res = await API.get('/cart')
        setCartItems(res.data.data || [])

        // Prefill from stored user if available
        const user = JSON.parse(localStorage.getItem('user') || '{}')
        if (user.HoTen) setName(user.HoTen)
        if (user.DiaChi) setAddress(user.DiaChi)
        if (user.SoDienThoai) setPhone(user.SoDienThoai)
      } catch (error) {
        console.error('Lỗi tải giỏ hàng:', error)
        if (error.response?.status === 401) {
          navigate('/login')
        }
      } finally {
        setLoading(false)
      }
    }

    fetchCart()
  }, [navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!cartItems.length) {
      alert('Giỏ hàng trống!')
      return
    }

    if (!name.trim() || !address.trim() || !phone.trim()) {
      alert('Vui lòng điền đầy đủ thông tin.')
      return
    }

    setSubmitting(true)
    try {
      const chiTiet = cartItems.map((item) => ({
        ID_BienThe: item.ID_BienThe,
        ID_SanPham: item.ID_SanPham,
        SoLuong: item.SoLuong,
      }))

      const orderRes = await API.post('/orders', {
        PhuongThucThanhToan: paymentMethod,
        DiaChiGiaoHang: address,
        chiTiet,
      })

      if (orderRes.data.paymentUrl) {
        // VNPay flow - redirect to VNPay gateway
        window.location.href = orderRes.data.paymentUrl
        return
      }

      if (orderRes.data.success) {
        try {
          await API.delete('/cart')
          window.dispatchEvent(new Event('cartUpdated'))
        } catch (cartError) {
          console.warn('Không thể làm trống giỏ hàng sau khi đặt COD:', cartError)
        }
        alert('Đặt hàng thành công!')
        navigate('/')
      } else {
        alert(orderRes.data.message || 'Đặt hàng thất bại')
      }
    } catch (error) {
      console.error('Lỗi đặt hàng:', error)
      alert(error.response?.data?.message || 'Đặt hàng thất bại')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Đang tải giỏ hàng...</div>
      </div>
    )
  }

  if (!cartItems.length) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="text-xl mb-4">Giỏ hàng trống</div>
        <button
          onClick={() => navigate('/products')}
          className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800"
        >
          Tiếp tục mua sắm
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-3 gap-8">
        {/* Checkout Form */}
        <div className="lg:col-span-2 bg-white border rounded-lg p-6">
          <h1 className="text-3xl font-bold mb-6">Thông Tin Đặt Hàng</h1>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="name">
                Họ và tên
              </label>
              <input
                id="name"
                type="text"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="phone">
                Số điện thoại
              </label>
              <input
                id="phone"
                type="tel"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="address">
                Địa chỉ giao hàng
              </label>
              <textarea
                id="address"
                rows={3}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black focus:border-black resize-none"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="payment">
                Phương thức thanh toán
              </label>
              <select
                id="payment"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="Thanh toán khi nhận hàng">Thanh toán khi nhận hàng (COD)</option>
                <option value="VNPay">Thanh toán qua VNPay</option>
              </select>
              {/* {paymentMethod === 'VNPay' && (
                <p className="text-sm text-blue-600 mt-2">
                  Bạn sẽ được chuyển tới cổng VNPay để hoàn tất thanh toán an toàn.
                </p>
              )} */}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center px-6 py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-900 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {submitting
                ? 'Đang xử lý...'
                : paymentMethod === 'VNPay'
                  ? 'Thanh toán qua VNPay'
                  : 'Xác nhận đặt hàng'}
            </button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="bg-white border rounded-lg p-6 h-fit">
          <h2 className="text-2xl font-bold mb-4">Đơn Hàng Của Bạn</h2>
          <div className="space-y-3 mb-4 max-h-72 overflow-y-auto">
            {cartItems.map((item) => (
              <div key={item.ID_GioHang} className="flex justify-between text-sm">
                <span className="mr-2 flex-1">
                  {item.TenSanPham} x {item.SoLuong}
                </span>
                <span className="font-medium">
                  {(item.Gia * item.SoLuong).toLocaleString()}₫
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checkout
