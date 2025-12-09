import { useState, useEffect, useRef } from 'react'

import { Link } from 'react-router-dom'
import API from '../services/api'
import ProductCard from '../components/ProductCard'
import CATEGORY_COLLECTIONS from '../data/categoryCollections'

function Home() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [collectionSlide, setCollectionSlide] = useState(0) // renamed to avoid conflict
  const [isDraggingCollectionBar, setIsDraggingCollectionBar] = useState(false)
  const collectionBarRef = useRef(null)
  const [heroSlide, setHeroSlide] = useState(0)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const res = await API.get('/products')
      const productsData = res.data.data || []
      setProducts(productsData)
      
      // Debug: Check promotions
      const productsWithPromotions = productsData.filter((p) => p.giaKM && p.giaGoc && p.giaKM < p.giaGoc)
      console.log('Total products:', productsData.length)
      console.log('Products with promotions:', productsWithPromotions.length)
      if (productsWithPromotions.length > 0) {
        console.log('Promoted products:', productsWithPromotions.map(p => ({
          id: p.ID_SanPham,
          name: p.Ten,
          giaGoc: p.giaGoc,
          giaKM: p.giaKM,
          tyLeGiam: p.tyLeGiam
        })))
      } else {
        console.log('No products with promotions found. Sample product:', productsData[0] ? {
          id: productsData[0].ID_SanPham,
          name: productsData[0].Ten,
          giaGoc: productsData[0].giaGoc,
          giaKM: productsData[0].giaKM,
          tyLeGiam: productsData[0].tyLeGiam,
          KhuyenMais: productsData[0].KhuyenMais
        } : 'No products')
      }
    } catch (error) {
      console.error('Lỗi tải sản phẩm:', error)
    } finally {
      setLoading(false)
    }
  }

  const featuredProduct = products[0] || null
  const trendingProducts = products.slice(0, 4)
  const latestProducts = products.length > 4
    ? products.slice(4, 12)
    : products.slice(0, Math.min(products.length, 4))

  // Simple placeholder SVG as data URI
  const placeholderImage = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAwIiBoZWlnaHQ9IjYwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNjAwIiBoZWlnaHQ9IjYwMCIgZmlsbD0iI2YzZjRmNiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IiM5Y2EzYWYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5Qcm9kdWN0IEltYWdlPC90ZXh0Pjwvc3ZnPg=='

  const getImageUrl = (imagePath) => {
    if (!imagePath) return placeholderImage
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath
    return `http://localhost:5000${imagePath.startsWith('/') ? imagePath : '/' + imagePath}`
  }

  const firstImage = featuredProduct?.BienThes?.[0]?.Anhs?.[0]?.TenAnh || featuredProduct?.BienThes?.[0]?.Anh?.[0]?.TenAnh
    ? getImageUrl(featuredProduct.BienThes[0].Anhs?.[0]?.TenAnh || featuredProduct.BienThes[0].Anh?.[0]?.TenAnh)
    : placeholderImage

  // === COLLECTIONS LOGIC ===
  const getProductType = (p) =>
    p?.LoaiSanPham || p?.Loai || p?.Nhom || p?.type || p?.TenLoai || 'Other'

  // Map product types to actual collection image filenames
  const getCollectionImage = (productType) => {
    const collectionImageMap = {
      'Bóng Đá': 'Bóng Đá.jpg',
      'Bóng Rổ': 'Bóng Rổ.jpg',
      'Cầu Lông': 'Cầu Lông.jpg',
      'Giày Thể Thao': 'Giày.jpg',
      'Gym': 'Gym.jpg',
      'PickleBall': 'PickleBall.jpg',
      'Quần Áo': 'Quần Áo.jpg'
    }
    
    // Return the mapped image or use the product type as fallback
    const imageName = collectionImageMap[productType] || `${productType}.jpg`
    return `/images/products/Collections/${imageName}`
  }

  const getCollectionSlug = (productType) => {
    if (!productType) return null
    const entry = Object.values(CATEGORY_COLLECTIONS).find((c) => c.loaiMatch === productType)
    return entry ? entry.slug : null
  }

  const collectionsMap = products.reduce((acc, p) => {
    const type = getProductType(p) || 'Other'
    if (!acc[type]) {
      acc[type] = {
        type,
        products: [],
        image: getCollectionImage(type)
      }
    }
    acc[type].products.push(p)
    return acc
  }, {})

  const collections = Object.values(collectionsMap)
    .sort((a, b) => b.products.length - a.products.length)

  // Create representative banner items: 1 product per collection type and limit to 7
  const rawBannerItems = collections.map((col) => ({
    type: col.type,
    product: col.products[0],
  }))

  const bannerItems = rawBannerItems.slice(0, 7)

  // Responsive cards per view
  const getCardsPerView = () => {
    if (typeof window === 'undefined') return 4
    if (window.innerWidth >= 1280) return 4   // xl+
    if (window.innerWidth >= 1024) return 3   // lg
    if (window.innerWidth >= 640) return 2    // sm
    return 1
  }

  // Auto-rotate hero slider every 4 seconds
  useEffect(() => {
    if (bannerItems.length === 0) return

    const auto = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % bannerItems.length)
    }, 4000)

    return () => clearInterval(auto)
  }, [bannerItems.length])

  const cardsPerView = getCardsPerView()
  const maxCollectionSlides = Math.max(0, collections.length - cardsPerView)

  // Reset slide on resize or data change
  useEffect(() => {
    setCollectionSlide(prev => Math.min(prev, maxCollectionSlides))
  }, [collections.length, cardsPerView, maxCollectionSlides])

  // Optional: handle window resize
  useEffect(() => {
    const handler = () => {
      const newCardsPerView = getCardsPerView()
      const newMax = Math.max(0, collections.length - newCardsPerView)
      setCollectionSlide(prev => Math.min(prev, newMax))
    }
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [collections.length])

  const getSlideFromClientX = (clientX) => {
    const bar = collectionBarRef.current
    if (!bar || maxCollectionSlides === 0) return 0
    const rect = bar.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
    return Math.round(ratio * maxCollectionSlides)
  }

  // Drag handling for collections progress bar
  useEffect(() => {
    if (!isDraggingCollectionBar) return

    const handleMove = (e) => {
      setCollectionSlide(getSlideFromClientX(e.clientX))
    }

    const handleUp = () => {
      setIsDraggingCollectionBar(false)
    }

    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', handleUp)

    return () => {
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseup', handleUp)
    }
  }, [isDraggingCollectionBar, maxCollectionSlides])

  return (
    <div className="min-h-screen bg-white font-sans">
    {/* === HERO SECTION === */}
    <section className="relative h-[700px] bg-black overflow-hidden font-sans">
  {/* --- LAYER 1 & 2: Full Screen Background Images & Gradient Overlay --- */}
  <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
    {bannerItems.length > 0 ? (
      bannerItems.map((item, index) => {
        const isActive = index === heroSlide;
        const product = item.product;
        const img =
          product?.BienThes?.[0]?.Anhs?.[0]?.TenAnh ||
          product?.BienThes?.[0]?.Anh?.[0]?.TenAnh;
        const imgURL = img ? getImageUrl(img) : placeholderImage;

        return (
          <div
            key={index}
            className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out
            ${isActive ? "opacity-100" : "opacity-0"}`}
          >
            {/* Ảnh nền full màn hình */}
            <img
              src={imgURL}
              alt="Hero background"
              className="w-full h-full object-cover object-center scale-105" // scale nhẹ để tạo cảm giác sâu hơn
              onError={(e) => { e.target.src = placeholderImage; }}
            />

            {/* LAYER 2: Gradient Overlay - Tạo hiệu ứng tối/mờ dần về bên trái */}
            {/* Bạn có thể điều chỉnh các mốc màu (via-black/XX) để tăng giảm độ tối */}
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent/10 z-[1]"></div>

            {/* (Tùy chọn) Nếu bạn muốn ảnh thực sự bị "blur" (nhòe) chứ không chỉ tối đi, hãy uncomment dòng dưới */}
            {/* <div className="absolute inset-0 backdrop-blur-[4px] mask-image-gradient-left z-[2]"></div> */}
          </div>
        );
      })
    ) : (
      <div className="absolute inset-0 bg-gray-900 w-full h-full"></div>
    )}
  </div>

  {/* --- LAYER 3: Main Content (Text & Button) --- */}
  {/* Sử dụng container để căn lề nội dung vào giữa màn hình, nhưng text nằm bên trái */}
  <div className="relative z-10 h-full max-w-7xl mx-auto px-6 lg:px-8 flex flex-col justify-center">
    <div className="max-w-xl space-y-8">
        {/* Text Slogan */}
      <p className="text-sm uppercase tracking-[0.2em] text-gray-300 font-semibold animate-fade-in-up">
        Featured Products
      </p>

      <h1
        className="text-[42px] md:text-[80px] font-black text-white leading-[0.95] uppercase drop-shadow-lg animate-fade-in-up delay-100"
        style={{ letterSpacing: "-2px" }}
      >
        STEP INTO <br />
        YOUR <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
          NEW ENERGY
        </span>
      </h1>

      {/* Nút Shop Now - Cần Link tới sản phẩm hiện tại */}
      <div className="animate-fade-in-up delay-200">
         {bannerItems.length > 0 && (
            <Link
            // Lấy ID sản phẩm đang active để link tới
                to={`/products/${bannerItems[heroSlide]?.product?.ID_SanPham}`}
                className="group inline-flex items-center bg-white text-black px-8 py-4 rounded-full font-bold uppercase tracking-wider hover:bg-gray-200 transition-all duration-300 transform hover:scale-105"
            >
                Shop Now
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
            </Link>
         )}
      </div>
    </div>
  </div>

  {/* --- LAYER 4: Navigation Arrows (Bottom Right) --- */}
  <div className="absolute bottom-1 right-10 flex space-x-4 z-30">
  <button
    onClick={() => setHeroSlide((prev) => (prev - 1 + bannerItems.length) % bannerItems.length)}
    className="group relative flex items-center justify-center w-12 h-12 rounded-full 
               border border-white/30 bg-black/20 backdrop-blur-md 
               text-white transition-all duration-300 ease-out
               hover:bg-white hover:text-black hover:scale-110 hover:border-transparent
               focus:outline-none"
    aria-label="Previous Slide"
  >
    <svg 
      className="w-5 h-5 transition-transform duration-300 group-hover:-translate-x-0.5" 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
    </svg>
  </button>

  <button
    onClick={() => setHeroSlide((prev) => (prev + 1) % bannerItems.length)}
    className="group relative flex items-center justify-center w-12 h-12 rounded-full 
               border border-white/30 bg-black/20 backdrop-blur-md 
               text-white transition-all duration-300 ease-out
               hover:bg-white hover:text-black hover:scale-110 hover:border-transparent
               focus:outline-none"
    aria-label="Next Slide"
  >
    <svg 
      className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-0.5" 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
    </svg>
  </button>
</div>

  {/* --- LAYER 4: Pagination Dots (Bottom Center) --- */}
  <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex space-x-3 z-20">
    {bannerItems.map((_, i) => (
      <button
        key={i}
        onClick={() => setHeroSlide(i)}
        className={`h-1.5 rounded-full transition-all duration-500 ${
          i === heroSlide ? "w-8 bg-white" : "w-4 bg-white/40 hover:bg-white/70"
        }`}
      />
    ))}
  </div>
</section>

{/* Collections Section - Fixed & Responsive Slider */}

<section className="py-16 bg-white">

<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

<div className="flex items-center justify-between mb-8">

<h2 className="text-3xl font-extrabold text-gray-900">Collections</h2>



{collections.length > cardsPerView && (

<div className="flex space-x-2">

<button

onClick={() => setCollectionSlide(prev => Math.max(0, prev - 1))}

disabled={collectionSlide === 0}

className="p-3 rounded-full bg-white border-2 border-gray-300 hover:border-black hover:bg-black hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"

aria-label="Previous"

>

<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">

<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />

</svg>

</button>

<button

onClick={() => setCollectionSlide(prev => Math.min(maxCollectionSlides, prev + 1))}

disabled={collectionSlide === maxCollectionSlides}

className="p-3 rounded-full bg-white border-2 border-gray-300 hover:border-black hover:bg-black hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"

aria-label="Next"

>

<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">

<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />

</svg>

</button>

</div>

)}

</div>



{loading ? (

<div className="text-center py-12 text-lg">Loading collections...</div>

) : collections.length === 0 ? (

<div className="text-center py-12 text-gray-500">No collections available</div>

) : (

<div className="relative">

<div className="overflow-hidden">

<div

className="flex transition-transform duration-500 ease-in-out"

style={{

transform: `translateX(-${collectionSlide * (100 / cardsPerView)}%)`,

}}

>

{collections.map((col) => (

<div

key={col.type}

className="flex-shrink-0 px-3"

style={{ width: `${100 / cardsPerView}%` }}

>

<Link

to={(() => {
  const slug = getCollectionSlug(col.type)
  return slug
    ? `/collections/${slug}`
    : `/products?collection=${encodeURIComponent(col.type)}`
})()}

className="group block"

>

<div className="relative overflow-hidden rounded-xl aspect-[4/5] mb-4 bg-gray-100">

<img

src={getImageUrl(col.image)}

alt={col.type}

className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"

onError={(e) => {

const fallback = placeholderImage

if (col.products?.[0]?.BienThes?.[0]?.Anhs?.[0]?.TenAnh) {

e.target.src = getImageUrl(col.products[0].BienThes[0].Anhs[0].TenAnh)

} else if (col.products?.[0]?.BienThes?.[0]?.Anh?.[0]?.TenAnh) {

e.target.src = getImageUrl(col.products[0].BienThes[0].Anh[0].TenAnh)

} else if (e.target.src !== fallback) {

e.target.src = fallback

}

}}

/>

</div>

<h3 className="text-lg font-semibold text-gray-900 line-clamp-2">{col.type}</h3>

<p className="text-sm text-gray-600 mt-1">{col.products.length} items</p>

</Link>

</div>

))}

</div>

</div>



{/* Simple Progress Bar (like Nike slider) */}

{collections.length > cardsPerView && (

<div className="mt-10">

<div

ref={collectionBarRef}

className="w-full h-[3px] bg-gray-300 rounded-full cursor-pointer"

onMouseDown={(e) => {

setIsDraggingCollectionBar(true)

setCollectionSlide(getSlideFromClientX(e.clientX))

}}

onClick={(e) => {

setCollectionSlide(getSlideFromClientX(e.clientX))

}}

>

<div

className="h-full bg-gray-800 rounded-full transition-all duration-500"

style={{

width: `${((collectionSlide + 1) / (maxCollectionSlides + 1)) * 100}%`,

}}

/>

</div>

</div>

)}

</div>

)}

</div>

</section>

      {/* Trending Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-extrabold text-black mb-10 tracking-tight">Trending</h2>
          {loading ? (
            <div className="text-center py-12 text-lg">Loading...</div>
          ) : trendingProducts.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {trendingProducts.map((product) => (
                <ProductCard key={product.ID_SanPham} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">No products yet</div>
          )}
        </div>
      </section>

      {/* Latest Products */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-extrabold text-black mb-10 tracking-tight">New Arrivals</h2>
          {loading ? (
            <div className="text-center py-12 text-lg">Loading...</div>
          ) : latestProducts.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {latestProducts.map((product) => (
                <ProductCard key={`${product.ID_SanPham}-latest`} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">No products</div>
          )}
        </div>
      </section>

      {/* Promotions Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-extrabold text-black mb-10 tracking-tight">Promotions</h2>
          {loading ? (
            <div className="text-center py-12 text-lg">Loading...</div>
          ) : (() => {
            const promotionProducts = products.filter((p) => p.giaKM && p.giaGoc && p.giaKM < p.giaGoc);
            return promotionProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {promotionProducts.slice(0, 8).map((product) => (
                  <ProductCard key={product.ID_SanPham} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="inline-block p-6 bg-gray-50 rounded-lg">
                  <p className="text-gray-600 text-lg mb-2">Hiện tại không có khuyến mãi nào</p>
                  <p className="text-gray-500 text-sm">Vui lòng tạo khuyến mãi mới trong phần quản trị</p>
                </div>
              </div>
            );
          })()}
        </div>
      </section>
    </div>
  )
}

export default Home