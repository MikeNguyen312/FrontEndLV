import { useState } from 'react'
import API from '../services/api'

function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState(null) // { type: 'success' | 'error', message: string }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus(null)

    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus({ type: 'error', message: 'Vui lòng điền đầy đủ thông tin.' })
      return
    }

    setSubmitting(true)
    try {
      await API.post('/contact', {
        name,
        email,
        message,
        to: 'sportzone312@gmail.com'
      })
      setStatus({ type: 'success', message: 'Gửi liên hệ thành công. Chúng tôi sẽ phản hồi sớm nhất!' })
      setName('')
      setEmail('')
      setMessage('')
    } catch (error) {
      console.error('Lỗi gửi liên hệ:', error)
      setStatus({ type: 'error', message: error.response?.data?.message || 'Gửi liên hệ thất bại. Vui lòng thử lại.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-extrabold text-black mb-4 tracking-tight">Liên Hệ Với Chúng Tôi</h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Nếu bạn có câu hỏi về sản phẩm, đơn hàng hoặc cần hỗ trợ thêm, hãy gửi tin nhắn cho chúng tôi. 
              Chúng tôi sẽ phản hồi trong thời gian sớm nhất!
            </p>
          </div>

        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Contact Info */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold mb-4 text-gray-900">Thông Tin Liên Hệ</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <svg className="w-6 h-6 text-gray-600 mt-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <div>
                  <p className="font-semibold text-gray-900">Email</p>
                  <a href="mailto:sportzone312@gmail.com" className="text-blue-600 hover:underline">
                    sportzone312@gmail.com
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <svg className="w-6 h-6 text-gray-600 mt-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="font-semibold text-gray-900">Thời Gian Phản Hồi</p>
                  <p className="text-gray-600">24-48 giờ trong ngày làm việc</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Tips */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold mb-4 text-gray-900">Mẹo Để Nhận Phản Hồi Nhanh</h2>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-1">✓</span>
                <span>Điền đầy đủ thông tin liên hệ</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-1">✓</span>
                <span>Mô tả chi tiết vấn đề của bạn</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-1">✓</span>
                <span>Kiểm tra email thường xuyên</span>
              </li>
            </ul>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 bg-white border border-gray-200 rounded-xl p-8 shadow-lg">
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
              placeholder="Nguyễn Văn A"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ban@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="message">
              Nội dung
            </label>
            <textarea
              id="message"
              rows={5}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black focus:border-black resize-none"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Nhập nội dung tin nhắn của bạn..."
            />
          </div>

          {status && (
            <div
              className={
                status.type === 'success'
                  ? 'text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg px-3 py-2'
                  : 'text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2'
              }
            >
              {status.message}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center px-6 py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-900 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? 'Đang gửi...' : 'Gửi liên hệ'}
          </button>
        </form>

      </div>
    </div>
  )
}

export default Contact
