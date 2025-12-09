// src/components/UserMenu.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isAdmin = user?.role === 'admin';

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center space-x-3 hover:bg-gray-100 rounded-full px-4 py-2 transition"
      >
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
          {user?.HoTen?.[0] || 'U'}
        </div>
        <span className="hidden md:block font-medium text-gray-700">
          {user?.HoTen || 'Tài khoản'}
        </span>
        <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)}></div>
          <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
            <div className="py-2">
              <div className="px-4 py-3 border-b">
                <p className="text-sm font-semibold text-gray-900">{user?.HoTen}</p>
                <p className="text-xs text-gray-500">{user?.Email}</p>
              </div>

              <Link to="/profile" className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100">
                Thông tin tài khoản
              </Link>
              <Link to="/orders" className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100">
                Đơn hàng của tôi
              </Link>
              <Link to="/change-password" className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100">
                Đổi mật khẩu
              </Link>

              {isAdmin && (
                <>
                  <div className="border-t my-1"></div>
                  <Link to="/admin" className="block px-4 py-2.5 text-sm font-medium text-blue-600 hover:bg-blue-50">
                    Quản trị hệ thống
                  </Link>
                </>
              )}

              <div className="border-t mt-1 pt-1">
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                >
                  Đăng xuất
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}