import { Link } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import API from '../services/api'
import CATEGORY_COLLECTIONS from '../data/categoryCollections'

function Header() {
  const [cartCount, setCartCount] = useState(0)
  const [cartItems, setCartItems] = useState([])
  const [cartLoading, setCartLoading] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [collections, setCollections] = useState({ nam: [], nu: [], all: [] })
  const [currentUser, setCurrentUser] = useState(null)
  const [authMenuOpen, setAuthMenuOpen] = useState(false)
  const authMenuRef = useRef(null)
  const [hoveredGender, setHoveredGender] = useState(null)
  const hoverTimeoutRef = useRef(null)
  const cartHoverTimeoutRef = useRef(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const searchInputRef = useRef(null)

  useEffect(() => {
    let mounted = true

    const fetchCollections = async () => {
      try {
        const res = await API.get('/products')
        const data = res.data.data || []

        const genderMap = {
          nam: new Set(),
          nu: new Set(),
          all: new Set()
        }

        data.forEach((product) => {
          const gender = (product.GioiTinh || '').toLowerCase()
          const category = product.Loai
          if (!category) return

          // Add to all categories
          genderMap.all.add(category)

          // Map product types to gender-specific collections
          if (gender === 'nam' || gender === 'male') {
            genderMap.nam.add(category)
          } else if (gender === 'nữ' || gender === 'nu' || gender === 'female') {
            genderMap.nu.add(category)
          } else {
            // Unisex or unknown: show in both
            genderMap.nam.add(category)
            genderMap.nu.add(category)
          }
        })

        if (mounted) {
          // Sort categories for consistent display
          const sortedNam = Array.from(genderMap.nam).sort()
          const sortedNu = Array.from(genderMap.nu).sort()
          const sortedAll = Array.from(genderMap.all).sort()

          setCollections({
            nam: sortedNam,
            nu: sortedNu,
            all: sortedAll
          })
        }
      } catch (error) {
        console.error('Không tải được danh mục theo giới tính:', error)
      }
    }

    fetchCollections()

    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus()
    }
  }, [searchOpen])

  useEffect(() => {
    // Check for user in localStorage (from login)
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser))
      } catch {
        setCurrentUser(null)
      }
    }
  }, [])

  useEffect(() => {
    const fetchCartCount = async () => {
      const token = localStorage.getItem('token')
      if (!token) {
        setCartCount(0)
        return
      }
      try {
        const res = await API.get('/cart/count')
        setCartCount(res.data.count || 0)
      } catch (error) {
        setCartCount(0)
      }
    }

    fetchCartCount()

    // Listen for custom cart update events
    const handleCartUpdate = () => {
      fetchCartCount()
      fetchCartPreview()
    }
    
    window.addEventListener('cartUpdated', handleCartUpdate)
    window.addEventListener('storage', handleCartUpdate)
    window.addEventListener('focus', handleCartUpdate)
    
    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate)
      window.removeEventListener('storage', handleCartUpdate)
      window.removeEventListener('focus', handleCartUpdate)
    }
  }, [])

  const fetchCartPreview = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      setCartItems([])
      return
    }
    try {
      setCartLoading(true)
      const res = await API.get('/cart')
      setCartItems(res.data.data || [])
    } catch (error) {
      setCartItems([])
    } finally {
      setCartLoading(false)
    }
  }
  
  // Listen for storage changes to update user when login/logout happens
  useEffect(() => {
    const handleStorageChange = () => {
      const storedUser = localStorage.getItem('user')
      if (storedUser) {
        try {
          setCurrentUser(JSON.parse(storedUser))
        } catch {
          setCurrentUser(null)
        }
      } else {
        setCurrentUser(null)
      }
    }
    
    window.addEventListener('storage', handleStorageChange)
    // Also check on focus in case of same-tab changes
    window.addEventListener('focus', handleStorageChange)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('focus', handleStorageChange)
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (authMenuRef.current && !authMenuRef.current.contains(event.target)) {
        setAuthMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSignOut = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setCurrentUser(null)
    setAuthMenuOpen(false)
  }

  const handleGenderMouseEnter = (genderKey) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current)
    }
    setHoveredGender(genderKey)
  }

  const handleGenderMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setHoveredGender(null)
    }, 300)
  }

  const handleDropdownMouseEnter = (genderKey) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current)
    }
    setHoveredGender(genderKey)
  }

  const handleDropdownMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setHoveredGender(null)
    }, 300)
  }

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current)
      }
      if (cartHoverTimeoutRef.current) {
        clearTimeout(cartHoverTimeoutRef.current)
      }
    }
  }, [])

  const handleCartMouseEnter = () => {
    if (cartHoverTimeoutRef.current) {
      clearTimeout(cartHoverTimeoutRef.current)
    }
    setCartOpen(true)
    if (!cartItems.length) {
      fetchCartPreview()
    }
  }

  const handleCartMouseLeave = () => {
    cartHoverTimeoutRef.current = setTimeout(() => {
      setCartOpen(false)
    }, 200)
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const query = searchQuery.trim()
    if (!query) return
    window.location.href = `/products?search=${encodeURIComponent(query)}`
  }

  const getImageUrl = (imagePath) => {
    if (!imagePath) return '/placeholder.jpg'
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath
    }
    return `http://localhost:5000${imagePath.startsWith('/') ? imagePath : '/' + imagePath}`
  }

  const getCollectionSlugByLoai = (loai) => {
    if (!loai) return null
    const entry = Object.values(CATEGORY_COLLECTIONS).find((c) => c.loaiMatch === loai)
    return entry ? entry.slug : null
  }

  const renderDropdown = (genderKey) => {
    // Show all product types in dropdown
    const items = collections[genderKey] || collections.all || []

    if (!items.length) return null

    const isVisible = hoveredGender === genderKey

    return (
      <div
        className={`absolute left-1/2 top-full mt-3 w-80 -translate-x-1/2 rounded-xl border border-gray-100 bg-white p-4 shadow-lg transition-all duration-200 ${
          isVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onMouseEnter={() => handleDropdownMouseEnter(genderKey)}
        onMouseLeave={handleDropdownMouseLeave}
      >
        <div className="grid grid-cols-2 gap-2">
          {items.map((loai) => {
            const slug = getCollectionSlugByLoai(loai)
            const href = slug
              ? `/collections/${slug}`
              : `/products?category=${genderKey}&loai=${encodeURIComponent(loai)}`
            return (
              <Link
                key={`${genderKey}-${loai}`}
                to={href}
                className="text-sm text-gray-700 hover:text-gray-900 hover:translate-x-0.5 transition-transform whitespace-nowrap overflow-hidden text-ellipsis"
                title={loai}
              >
                {loai}
              </Link>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="text-2xl font-bold">
              <span className="text-gray-900">SZ</span>
            </div>
            <div className="text-sm text-gray-600 hidden sm:block">SportZone</div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-700 hover:text-gray-900 font-medium">
              Trang Chủ
            </Link>
            <div
              className="relative"
              onMouseEnter={() => handleGenderMouseEnter('nam')}
              onMouseLeave={handleGenderMouseLeave}
            >
              <Link to="/products?category=nam" className="text-gray-700 hover:text-gray-900 font-medium flex items-center gap-1">
                Nam
              </Link>
              {renderDropdown('nam')}
            </div>
            <div
              className="relative"
              onMouseEnter={() => handleGenderMouseEnter('nu')}
              onMouseLeave={handleGenderMouseLeave}
            >
              <Link to="/products?category=nu" className="text-gray-700 hover:text-gray-900 font-medium flex items-center gap-1">
                Nữ
              </Link>
              {renderDropdown('nu')}
            </div>
            <Link to="/products?promotion=true" className="text-gray-700 hover:text-gray-900 font-medium">
              Khuyến Mãi
            </Link>
            <Link to="/contact" className="text-gray-700 hover:text-gray-900 font-medium">
              Liên Hệ
            </Link>
          </nav>

          {/* Icons */}
          <div className="flex items-center space-x-4">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center space-x-2"
            >
              {searchOpen && (
                <div className="hidden sm:flex items-center bg-gray-100 rounded-full px-3 py-1.5 max-w-xs transition-all">
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm kiếm..."
                    className="bg-transparent text-sm text-gray-900 placeholder-gray-500 focus:outline-none w-32 md:w-40"
                  />
                </div>
              )}

              <button
                type="submit"
                onClick={() => {
                  // First click opens the bar, next submits
                  if (!searchOpen) {
                    setSearchOpen(true)
                  }
                }}
                className="p-2 text-gray-700 hover:text-gray-900"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </form>
            <div
              className="relative"
              onMouseEnter={handleCartMouseEnter}
              onMouseLeave={handleCartMouseLeave}
            >
              <Link to="/cart" className="relative p-2 text-gray-700 hover:text-gray-900">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute top-5 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>

              {cartOpen && (
                <div className="absolute right-0 mt-3 w-80 rounded-xl border border-gray-100 bg-white shadow-lg p-4 z-50">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-gray-900">Giỏ hàng</span>
                    <Link to="/cart" className="text-xs text-blue-600 hover:underline">
                      Xem tất cả
                    </Link>
                  </div>
                  {cartLoading ? (
                    <div className="py-4 text-sm text-gray-500 text-center">Đang tải...</div>
                  ) : cartItems.length === 0 ? (
                    <div className="py-4 text-sm text-gray-500 text-center">Giỏ hàng trống</div>
                  ) : (
                    <div className="max-h-80 overflow-y-auto space-y-3">
                      {cartItems.slice(0, 5).map((item) => (
                        <Link
                          key={item.ID_GioHang}
                          to={`/products/${item.ID_SanPham}`}
                          className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                          onClick={() => setCartOpen(false)}
                        >
                          <img
                            src={getImageUrl(item.HinhAnh)}
                            alt={item.TenSanPham}
                            className="w-16 h-16 rounded-lg object-cover border border-gray-200 flex-shrink-0"
                            onError={(e) => {
                              e.target.src = '/placeholder.jpg'
                            }}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{item.TenSanPham}</p>
                            {item.Mau && (
                              <p className="text-xs text-gray-500">Màu: {item.Mau}</p>
                            )}
                            {item.KichThuoc && (
                              <p className="text-xs text-gray-500">Size: {item.KichThuoc}</p>
                            )}
                            <div className="mt-1">
                              {item.GiaKM ? (
                                <div>
                                  <p className="text-xs text-gray-500 line-through">
                                    {item.SoLuong} x {item.GiaGoc?.toLocaleString()}₫
                                  </p>
                                  <p className="text-xs text-red-600 font-semibold">
                                    {item.SoLuong} x {item.GiaKM?.toLocaleString()}₫
                                  </p>
                                </div>
                              ) : (
                                <p className="text-xs text-gray-500">
                                  {item.SoLuong} x {item.Gia?.toLocaleString()}₫
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="text-sm font-semibold text-gray-900 flex-shrink-0 text-right">
                            {item.GiaKM ? (
                              <div>
                                <p className="text-red-600">{(item.GiaKM * item.SoLuong).toLocaleString()}₫</p>
                                <p className="text-xs text-gray-400 line-through">
                                  {(item.GiaGoc * item.SoLuong).toLocaleString()}₫
                                </p>
                              </div>
                            ) : (
                              <p>{(item.Gia * item.SoLuong).toLocaleString()}₫</p>
                            )}
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="relative" ref={authMenuRef}>
              <button
                onClick={() => setAuthMenuOpen((prev) => !prev)}
                className="p-2 text-gray-700 hover:text-gray-900 transition"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </button>

              {authMenuOpen && (
                <div className="absolute right-0 mt-3 w-56 rounded-xl border border-gray-100 bg-white shadow-lg p-4 space-y-2">
                  {currentUser ? (
                    <>
                      <div className="pb-2 border-b border-gray-100">
                        <p className="text-sm text-gray-500">Xin chào</p>
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {currentUser.HoTen || currentUser.Email || 'Người dùng'}
                        </p>
                      </div>
                      <Link
                        to="/account"
                        className="block text-sm text-gray-700 hover:text-gray-900"
                        onClick={() => setAuthMenuOpen(false)}
                      >
                        Thông tin tài khoản
                      </Link>
                      <Link
                        to="/my-orders"
                        className="block text-sm text-gray-700 hover:text-gray-900"
                        onClick={() => setAuthMenuOpen(false)}
                      >
                        Đơn hàng của tôi
                      </Link>
                      <button
                        onClick={handleSignOut}
                        className="w-full text-left text-sm text-red-600 hover:text-red-700"
                      >
                        Đăng xuất
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        className="block text-sm text-gray-700 hover:text-gray-900"
                        onClick={() => setAuthMenuOpen(false)}
                      >
                        Đăng nhập
                      </Link>
                      <Link
                        to="/signup"
                        className="block text-sm text-gray-700 hover:text-gray-900"
                        onClick={() => setAuthMenuOpen(false)}
                      >
                        Đăng ký
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

    </header>
  )
}

export default Header
