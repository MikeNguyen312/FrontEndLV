require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./models');
const path = require('path');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const jwt = require('jsonwebtoken');
const { KhachHang } = require('./models');
const { generateNextId } = require('./utils/idGenerator');

const app = express();
const PORT = process.env.PORT || 5000;
const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customers');
const adminProductRoutes = require('./routes/adminProducts');
const adminPromotionRoutes = require('./routes/adminPromotions');
const adminVariantRoutes = require('./routes/adminVariants');
const commentRoutes = require('./routes/comments');
const orderRoutes = require('./routes/orders');
const adminOrderRoutes = require('./routes/adminOrders');
const adminCommentRoutes = require('./routes/adminComments');
const cartRoutes = require('./routes/cart');
const uploadRoutes = require('./routes/upload');
const vnpayRoutes = require('./routes/vnpay');
const contactRoutes = require('./routes/contact');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(
  '/images/products',
  express.static(path.join(__dirname, '..', 'Images', 'Products'))
);
app.use(
  '/images/ui',
  express.static(path.join(__dirname, '..', 'Images', 'UI'))
);
app.use('/api/admin', adminProductRoutes);
app.use('/api/admin', adminPromotionRoutes);
app.use('/api/admin', adminCommentRoutes);
app.use('/api/admin', adminVariantRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api', commentRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin/orders', adminOrderRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/vnpay', vnpayRoutes);
app.use('/api', contactRoutes);

// Google OAuth2 configuration
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL:
        process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/auth/google/callback'
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails && profile.emails[0] && profile.emails[0].value;
        const name = profile.displayName || 'Người dùng Google';

        if (!email) {
          return done(new Error('Không lấy được email từ Google'), null);
        }

        let user = await KhachHang.findOne({ where: { Email: email } });

        if (!user) {
          const ID_KhachHang = await generateNextId({
            model: KhachHang,
            idField: 'ID_KhachHang',
            prefix: 'KH'
          });

          user = await KhachHang.create({
            ID_KhachHang,
            HoTen: name,
            GioiTinh: 'Khác',
            SoDienThoai: '',
            Email: email,
            Password: '',
            DiaChi: ''
          });
        }

        const isAdmin = user.Email === 'admin@sportshop.vn';

        const token = jwt.sign(
          {
            ID_KhachHang: user.ID_KhachHang,
            Email: user.Email,
            isAdmin: isAdmin
          },
          process.env.JWT_SECRET || 'your-secret-key-change-in-production',
          { expiresIn: '7d' }
        );

        const userPayload = {
          ID_KhachHang: user.ID_KhachHang,
          HoTen: user.HoTen,
          Email: user.Email,
          isAdmin: isAdmin
        };

        return done(null, { token, user: userPayload });
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

// Start Google OAuth login
app.get(
  '/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// Google OAuth callback
app.get(
  '/auth/google/callback',
  passport.authenticate('google', {
    session: false,
    failureRedirect: 'http://localhost:5173/login?error=google'
  }),
  (req, res) => {
    const { token, user } = req.user;

    const redirectUrl = new URL('http://localhost:5173/login');
    redirectUrl.searchParams.set('googleToken', token);
    redirectUrl.searchParams.set('googleUser', encodeURIComponent(JSON.stringify(user)));

    res.redirect(redirectUrl.toString());
  }
);

let productRoutes;
try {
  productRoutes = require('./routes/products'); 
  console.log('Routes đã được load thành công!');
} catch (err) {
  console.error('Lỗi load routes/products.js:', err.message);
  process.exit(1);
}

app.use('/api', productRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Backend bán đồ dùng thể thao đang chạy!' });
});

db.sequelize.sync()
  .then(() => {
    console.log('Database đã được đồng bộ!');
    app.listen(PORT, () => {
      console.log(`Server chạy tại: http://localhost:${PORT}`);
      console.log(`API: http://localhost:${PORT}/api/products`);
    });
  })
  .catch(err => {
      console.error('Lỗi kết nối CSDL:', err);
  });