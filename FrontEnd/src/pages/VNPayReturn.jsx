import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import API from '../services/api'

const getQueryParams = (search) => {
  const params = new URLSearchParams(search)
  return Object.fromEntries(params.entries())
}

function VNPayReturn() {
  const location = useLocation()
  const navigate = useNavigate()
  const [status, setStatus] = useState({ loading: true, success: false, message: '' })

  useEffect(() => {
    const verifyPayment = async () => {
      if (!location.search) {
        setStatus({ loading: false, success: false, message: 'Không tìm thấy thông tin thanh toán.' })
        return
      }

      try {
        const params = getQueryParams(location.search)
        const res = await API.get('/vnpay/verify', { params })
        if (res.data.success) {
          try {
            await API.delete('/cart')
            window.dispatchEvent(new Event('cartUpdated'))
          } catch (error) {
            console.warn('Không thể làm trống giỏ hàng sau khi thanh toán VNPay', error)
          }
        }
        setStatus({ loading: false, success: res.data.success, message: res.data.message })
      } catch (error) {
        setStatus({
          loading: false,
          success: false,
          message: error.response?.data?.message || 'Thanh toán VNPay thất bại',
        })
      }
    }

    verifyPayment()
  }, [location.search])

  const handleBackToHome = () => {
    navigate('/')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-lg p-8 text-center">
        {status.loading ? (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Đang xác minh thanh toán VNPay...</p>
          </>
        ) : (
          <>
            <div
              className={`mx-auto mb-4 w-14 h-14 rounded-full flex items-center justify-center ${
                status.success ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
              }`}
            >
              {status.success ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-4a1 1 0 112 0 1 1 0 01-2 0zm.293-8.707a1 1 0 011.414 0l.007.007a1 1 0 010 1.414L10.414 9l1.3 1.293a1 1 0 01-1.414 1.414l-2-2a1 1 0 010-1.414l2-2z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
            <h1 className="text-2xl font-semibold mb-2">
              {status.success ? 'Thanh toán thành công' : 'Thanh toán không thành công'}
            </h1>
            <p className="text-gray-600 mb-6">{status.message}</p>
            <button
              onClick={handleBackToHome}
              className="px-6 py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-900 transition-colors"
            >
              Quay về trang chủ
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default VNPayReturn

