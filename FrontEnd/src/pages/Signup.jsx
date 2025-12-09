import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../services/api'

function Signup() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    HoTen: '',
    Email: '',
    Password: '',
    confirmPassword: '',
    GioiTinh: 'Khác',
    SoDienThoai: '',
    DiaChi: ''
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const LOGIN_BG_URL = 'http://localhost:5000/images/ui/loginpic.jpg'

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (formData.Password !== formData.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp')
      return
    }

    setLoading(true)
    try {
      const payload = {
        HoTen: formData.HoTen.trim(),
        Email: formData.Email.trim(),
        Password: formData.Password,
        GioiTinh: formData.GioiTinh,
        SoDienThoai: formData.SoDienThoai.trim(),
        DiaChi: formData.DiaChi.trim()
      }

      const res = await API.post('/auth/register', payload)
      if (res.data?.success) {
        setSuccess('Đăng ký thành công! Đang chuyển đến trang đăng nhập...')
        setTimeout(() => navigate('/login'), 1200)
      } else {
        setError(res.data?.message || 'Đăng ký thất bại')
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        (err.code === 'ERR_NETWORK'
          ? 'Không thể kết nối đến server. Vui lòng kiểm tra lại.'
          : 'Đăng ký thất bại. Vui lòng thử lại.')
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="grid min-h-screen md:grid-cols-2">
        <div className="flex items-center justify-center px-6 py-12 sm:px-12">
          <div className="w-full max-w-md space-y-8">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Welcome to SportZone!</h1>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-50 text-green-700 p-3 rounded-md text-sm">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <p className="text-sm font-medium text-gray-900">Đăng Ký</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Họ tên</label>
                  <input
                    type="text"
                    name="HoTen"
                    required
                    value={formData.HoTen}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600"
                    placeholder="Nguyễn Văn A"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Giới tính</label>
                  <select
                    name="GioiTinh"
                    value={formData.GioiTinh}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600"
                  >
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                    <option value="Khác">Khác</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Số điện thoại</label>
                  <input
                    type="tel"
                    name="SoDienThoai"
                    required
                    value={formData.SoDienThoai}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600"
                    placeholder="0901234567"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Email</label>
                  <input
                    type="email"
                    name="Email"
                    required
                    value={formData.Email}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600"
                    placeholder="you@sportzone.vn"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Địa chỉ</label>
                <input
                  type="text"
                  name="DiaChi"
                  required
                  value={formData.DiaChi}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600"
                  placeholder="123 Lê Lợi, Quận 1, TP.HCM"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Mật khẩu</label>
                  <input
                    type="password"
                    name="Password"
                    required
                    value={formData.Password}
                    onChange={handleChange}
                    minLength={6}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600"
                    placeholder="••••••"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Xác nhận mật khẩu</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    minLength={6}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600"
                    placeholder="••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-green-700 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2 disabled:opacity-50"
              >
                {loading ? 'Đang tạo tài khoản...' : 'Đăng Ký'}
              </button>
            </form>

            <p className="text-center text-sm text-gray-600">
              Đã có tài khoản?{' '}
              <Link to="/login" className="text-green-700 hover:text-green-800">
                Đăng nhập
              </Link>
            </p>
          </div>
        </div>

        <div className="relative hidden md:flex">
          <img
            src={LOGIN_BG_URL}
            alt="Jordan sneaker promotion"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/70" />
          <div className="absolute inset-0 flex flex-col justify-between p-10 text-white">
            <div className="text-right text-xs tracking-[0.4em] uppercase">Jordan</div>
            <div>
              <p className="text-sm tracking-[0.4em] text-gray-300">Sneaks Up.</p>
              <h3 className="mt-2 text-4xl font-semibold">Gia nhập SportZone ngay hôm nay</h3>
              <p className="mt-4 max-w-sm text-gray-200">
                Tạo tài khoản để nhận ưu đãi độc quyền, theo dõi đơn hàng và cập nhật những sản phẩm thể thao mới nhất.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Signup
