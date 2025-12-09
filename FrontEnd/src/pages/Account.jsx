import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import API from '../services/api'

function Account() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ HoTen: '', SoDienThoai: '', DiaChi: '' })
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState(null) // { type: 'success' | 'error', message: string }
  const navigate = useNavigate()

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token')
    const userStr = localStorage.getItem('user')
    
    if (!token || !userStr) {
      navigate('/login', { replace: true })
      return
    }

    fetchUserProfile()
  }, [navigate])

  const fetchUserProfile = async () => {
    try {
      const res = await API.get('/auth/profile')
      if (res.data.success && res.data.data) {
        const profile = res.data.data
        setUser(profile)
        setForm({
          HoTen: profile.HoTen || '',
          SoDienThoai: profile.SoDienThoai || '',
          DiaChi: profile.DiaChi || ''
        })

        const userData = {
          ID_KhachHang: profile.ID_KhachHang,
          HoTen: profile.HoTen,
          Email: profile.Email,
          isAdmin: profile.Email === 'admin@sportshop.vn'
        }
        localStorage.setItem('user', JSON.stringify(userData))
      }
    } catch (err) {
      console.error('Error fetching profile:', err)
      if (err.response?.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/login', { replace: true })
      } else {
        setError('Không thể tải thông tin tài khoản')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login', { replace: true })
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaveMessage(null)

    if (!form.HoTen.trim() || !form.SoDienThoai.trim() || !form.DiaChi.trim()) {
      setSaveMessage({ type: 'error', message: 'Vui lòng điền đầy đủ Họ tên, Số điện thoại và Địa chỉ.' })
      return
    }

    setSaving(true)
    try {
      const payload = {
        HoTen: form.HoTen.trim(),
        SoDienThoai: form.SoDienThoai.trim(),
        DiaChi: form.DiaChi.trim()
      }

      const res = await API.put('/auth/profile', payload)

      if (res.data?.success) {
        const updatedUser = {
          ...user,
          ...payload
        }
        setUser(updatedUser)

        const storedUser = JSON.parse(localStorage.getItem('user') || '{}')
        const newStoredUser = {
          ...storedUser,
          HoTen: updatedUser.HoTen,
          Email: updatedUser.Email
        }
        localStorage.setItem('user', JSON.stringify(newStoredUser))

        setSaveMessage({ type: 'success', message: res.data.message || 'Cập nhật thông tin thành công!' })
      } else {
        setSaveMessage({ type: 'error', message: res.data?.message || 'Cập nhật thất bại. Vui lòng thử lại.' })
      }
    } catch (err) {
      setSaveMessage({
        type: 'error',
        message: err.response?.data?.message || 'Lỗi server khi cập nhật thông tin. Vui lòng thử lại.'
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg">Đang tải...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-4">{error}</div>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Về trang chủ
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Thông tin tài khoản</h1>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Đăng xuất
            </button>
          </div>

          {user && (
            <div className="space-y-6">
              <form onSubmit={handleSave} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="HoTen">
                      Họ và tên
                    </label>
                    <input
                      id="HoTen"
                      name="HoTen"
                      type="text"
                      value={form.HoTen}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-green-600"
                      placeholder="Nguyễn Văn A"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <div className="px-4 py-2 bg-gray-50 rounded-lg border border-gray-200 text-gray-700">
                      {user.Email}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="SoDienThoai">
                      Số điện thoại
                    </label>
                    <input
                      id="SoDienThoai"
                      name="SoDienThoai"
                      type="tel"
                      value={form.SoDienThoai}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-green-600"
                      placeholder="0901234567"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="DiaChi">
                      Địa chỉ
                    </label>
                    <input
                      id="DiaChi"
                      name="DiaChi"
                      type="text"
                      value={form.DiaChi}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-green-600"
                      placeholder="123 Lê Lợi, Quận 1, TP.HCM"
                    />
                  </div>
                </div>

                {saveMessage && (
                  <div
                    className={
                      saveMessage.type === 'success'
                        ? 'text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2'
                        : 'text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2'
                    }
                  >
                    {saveMessage.message}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 transition-colors disabled:opacity-60 disabled:cursor-not-allowed text-sm font-semibold"
                  >
                    {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                  </button>
                  <button
                    type="button"
                    onClick={fetchUserProfile}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Tải lại thông tin
                  </button>
                </div>
              </form>

              <div className="pt-6 border-t border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Thao tác</h2>
                <div className="flex gap-4 flex-wrap">
                  <button
                    onClick={() => navigate('/my-orders')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold"
                  >
                    Xem đơn hàng của tôi
                  </button>
                  <button
                    onClick={() => navigate('/')}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium"
                  >
                    Về trang chủ
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Account

