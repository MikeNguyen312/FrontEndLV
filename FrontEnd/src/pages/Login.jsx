// src/pages/Login.jsx
import { useState, useEffect } from 'react';
import API from '../services/api';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
  const [formData, setFormData] = useState({
    Email: '',     // VIẾT HOA E
    Password: ''  // VIẾT HOA P
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const navigate = useNavigate();
  const LOGIN_BG_URL = 'http://localhost:5000/images/ui/loginpic.jpg';

  // Check if already logged in
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    // Handle redirect from Google OAuth
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const googleToken = searchParams.get('googleToken');
      const googleUserParam = searchParams.get('googleUser');

      if (googleToken && googleUserParam) {
        const decodedUser = decodeURIComponent(googleUserParam);
        const userData = JSON.parse(decodedUser);

        if (userData && userData.Email) {
          localStorage.setItem('token', googleToken);
          localStorage.setItem('user', JSON.stringify(userData));

          setIsLoggedIn(true);
          setCurrentUser(userData);

          // Clear query params from URL
          window.history.replaceState(null, '', window.location.pathname);

          if (userData.isAdmin && userData.Email === 'admin@sportshop.vn') {
            navigate('/admin', { replace: true });
          } else {
            navigate('/', { replace: true });
          }

          return; // bỏ qua phần kiểm tra localStorage phía dưới
        }
      }
    } catch (err) {
      console.error('Error handling Google OAuth redirect:', err);
    }

    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
      try {
        const userData = JSON.parse(user);
        if (userData && userData.Email) {
          setIsLoggedIn(true);
          setCurrentUser(userData);
        }
      } catch (e) {
        // Invalid user data, clear it
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
  }, []);

  const handleGoogleLogin = () => {
    try {
      window.location.href = 'http://localhost:5000/auth/google';
    } catch (err) {
      console.error('Google login redirect error:', err);
      setError('Không thể chuyển đến đăng nhập Google. Vui lòng thử lại sau.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('Attempting login with:', { Email: formData.Email });
      const res = await API.post('/auth/login', formData);
      console.log('Login response:', res.data);

      if (res.data.success) {
        // Store JWT token and user data
        if (res.data.token) {
          localStorage.setItem('token', res.data.token);
        }
        localStorage.setItem('user', JSON.stringify(res.data.user));
        console.log('Login successful, user saved:', res.data.user);
        
        // Update state
        setIsLoggedIn(true);
        setCurrentUser(res.data.user);
        
        // Redirect based on user type
        if (res.data.user.isAdmin && res.data.user.Email === 'admin@sportshop.vn') {
          // Admin users go to admin panel
          console.log('Navigating to /admin...');
          setTimeout(() => {
            navigate('/admin', { replace: true });
          }, 100);
        } else {
          // Customer users go to home page
          console.log('Navigating to home...');
          setTimeout(() => {
            navigate('/', { replace: true });
          }, 100);
        }
      } else {
        setError(res.data.message || 'Đăng nhập thất bại');
      }
    } catch (err) {
      console.error('Login error:', err);
      console.error('Error response:', err.response);
      console.error('Error details:', err.response?.data);
      
      let errorMessage = 'Đăng nhập thất bại';
      
      if (err.code === 'ERR_NETWORK' || err.message.includes('Network Error')) {
        errorMessage = 'Không thể kết nối đến server. Vui lòng kiểm tra xem backend server đã chạy chưa (port 5000)';
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setCurrentUser(null);
    setError('');
    setFormData({ Email: '', Password: '' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="grid min-h-screen md:grid-cols-2">
        <div className="flex items-center justify-center px-6 py-12 sm:px-12">
          <div className="w-full max-w-md space-y-8">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Welcome to SportZone!</h1>
            </div>

            {isLoggedIn && currentUser && (
              <div className="bg-green-50 border border-green-200 rounded-md p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-900">Đã đăng nhập</p>
                    <p className="text-sm text-green-700">{currentUser.Email}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate('/admin', { replace: true })}
                      className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
                    >
                      Vào Admin
                    </button>
                    <button
                      onClick={handleLogout}
                      className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                    >
                      Đăng xuất
                    </button>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <p className="text-sm font-medium text-gray-900">Đăng Nhập</p>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  required
                  value={formData.Email}
                  onChange={(e) => setFormData({ ...formData, Email: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600"
                  placeholder="you@sportzone.vn"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <label className="font-medium text-gray-700">Mật khẩu</label>
                  <Link to="/forgot-password" className="text-green-700 hover:text-green-800">
                    Quên mật khẩu?
                  </Link>
                </div>
                <input
                  type="password"
                  required
                  value={formData.Password}
                  onChange={(e) => setFormData({ ...formData, Password: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600"
                  placeholder="••••••"
                />
              </div>

              <div className="flex items-center justify-between text-sm text-gray-600">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                  />
                  Lưu tài khoản
                </label>
                <Link to="/support" className="text-green-700 hover:text-green-800">
                  Cần trợ giúp?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-green-700 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2 disabled:opacity-50"
              >
                {loading ? 'Đang đăng nhập...' : 'Đăng Nhập'}
              </button>

              <div className="relative text-center text-xs uppercase tracking-[0.3em] text-gray-400">
                <span className="absolute top-1/2 left-0 h-px w-full bg-gray-200" aria-hidden />
                <span className="relative bg-white px-3">or</span>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-sm hover:border-gray-300"
                >
                  <svg viewBox="0 0 533.5 544.3" className="h-5 w-5" aria-hidden>
                    <path fill="#4285f4" d="M533.5 278.4c0-18.6-1.5-37.2-4.7-55.2H272v104.5h146.9c-6.3 34.3-26.6 63.2-56.6 82.6v68h91.5c53.7-49.4 84.7-122.3 84.7-199.9z" />
                    <path fill="#34a853" d="M272 544.3c76.6 0 140.8-25.3 187.7-68.9l-91.5-68c-25.4 17.1-58.1 27-96.2 27-73.9 0-136.5-49.9-158.9-117.1H18.8v73.5c47.7 94.7 146 153.5 253.2 153.5z" />
                    <path fill="#fbbc05" d="M113.1 317.3c-11.3-33.8-11.3-70.3 0-104.1V139.7H18.8c-39.9 79.4-39.9 173.6 0 253z" />
                    <path fill="#ea4335" d="M272 107.7c40.8-.6 80 15 109.7 43.7l81.6-81.6C417.1 24 350.1-.6 272 0 164.8 0 66.5 58.8 18.8 153.5l94.3 73.5c22.4-67.1 85-117 158.9-117z" />
                  </svg>
                  Sign in with Google
                </button>
              </div>
            </form>

            <p className="text-center text-sm text-gray-600">
              Chưa có tài khoản?{' '}
              <Link to="/signup" className="text-green-700 hover:text-green-800">
                Đăng ký ngay
              </Link>
            </p>

            <p className="text-center text-xs text-gray-500">
              Admin? Đăng nhập với email <code>admin@gmail.com</code> để truy cập bảng điều khiển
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
              <h3 className="mt-2 text-4xl font-semibold">Khám phá BST Jordan mới</h3>
              <p className="mt-4 max-w-sm text-gray-200">
                Chất liệu cao cấp, hiệu năng đỉnh cao. Tự tin thể hiện phong cách trong từng bước chạy.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;