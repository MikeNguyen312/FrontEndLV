import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Header from './components/Header'
import Home from './pages/Home'
import ShopProducts from './pages/ShopProducts'
import Contact from './pages/Contact'
import Checkout from './pages/Checkout'
import Layout from './components/Layout'
import AdminProducts from './pages/Products'
import ProductForm from './pages/ProductForm'
import ProductDetail from './pages/ProductDetail'
import Orders from './pages/Orders'
import Customers from './pages/Customers'
import Promotions from './pages/Promotions'
import PromotionForm from './pages/PromotionForm'
import Comments from './pages/Comments'
import Login from './pages/Login'
import ProductD from './pages/ProductD'
import VNPayReturn from './pages/VNPayReturn'
import CategoryPage from './pages/CategoryPage'
import Cart from './pages/Cart'
import Signup from './pages/Signup'
import Account from './pages/Account'
import MyOrders from './pages/MyOrders'
function PrivateRoute({ children }) {
  const token = localStorage.getItem('token')
  return token ? children : <Navigate to="/login" />
}

function WebsiteLayout({ children }) {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      {children}
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Website Routes */}
        <Route
          path="/"
          element={
            <WebsiteLayout>
              <Home />
            </WebsiteLayout>
          }
        />
        <Route
          path="/collections/:slug"
          element={
            <WebsiteLayout>
              <CategoryPage />
            </WebsiteLayout>
          }
        />
        <Route
          path="/products"
          element={
            <WebsiteLayout>
              <ShopProducts />
            </WebsiteLayout>
          }
        />
        <Route
          path="/contact"
          element={
            <WebsiteLayout>
              <Contact />
            </WebsiteLayout>
          }
        />
        <Route
          path="/login"
          element={<Login />}
        />
        <Route
          path="/signup"
          element={<Signup />}
        />
        <Route
          path="/register"
          element={<Signup />}
        />
        <Route
          path="/cart"
          element={
            <WebsiteLayout>
              <Cart />
            </WebsiteLayout>
          }
        />
        <Route
          path="/checkout"
          element={
            <WebsiteLayout>
              <Checkout />
            </WebsiteLayout>
          }
        />
        <Route
          path="/account"
          element={
            <PrivateRoute>
              <WebsiteLayout>
                <Account />
              </WebsiteLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/my-orders"
          element={
            <PrivateRoute>
              <WebsiteLayout>
                <MyOrders />
              </WebsiteLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/vnpay-return"
          element={
            <WebsiteLayout>
              <VNPayReturn />
            </WebsiteLayout>
          }
        />
        <Route
          path="/products/:id"
          element={
            <WebsiteLayout>
              <ProductD />
            </WebsiteLayout>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<AdminProducts />} />
          <Route path="products/new" element={<ProductForm />} />
          <Route path="products/edit/:id" element={<ProductForm />} />
          <Route path="products/:id" element={<ProductDetail />} />
          <Route path="orders" element={<Orders />} />
          <Route path="customers" element={<Customers />} />
          <Route path="promotions" element={<Promotions />} />
          <Route path="promotions/new" element={<PromotionForm />} />
          <Route path="promotions/edit/:id" element={<PromotionForm />} />
          <Route path="comments" element={<Comments />} />
          <Route path="products/:id" element={<ProductD />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
