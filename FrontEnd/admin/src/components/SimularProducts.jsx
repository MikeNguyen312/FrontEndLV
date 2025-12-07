import ProductCard from './ProductCard'

function SimularProducts({ products = [], title = 'Sản phẩm tương tự' }) {
  if (!products.length) return null

  return (
    <section className="mt-20 py-12 border-t">
      <div className="flex flex-col gap-2 mb-8">
        <p className="text-sm uppercase tracking-[0.3em] text-gray-400">
          Gợi ý dành cho bạn
        </p>
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard key={product.ID_SanPham} product={product} />
        ))}
      </div>
    </section>
  )
}

export default SimularProducts
