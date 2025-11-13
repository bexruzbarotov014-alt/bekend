// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

// JWT_SECRET tekshiruvi
const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  console.error('❌ JWT_SECRET topilmadi! .env faylida JWT_SECRET ni belgilang.');
  console.error('❌ Server ishga tushmaydi. JWT_SECRET ni sozlang.');
  process.exit(1);
}

const defaultSecrets = [
  'your_secret_key_here',
  'your_super_secret_jwt_key_change_this_in_production',
  'change_this_secret_key'
];

if (defaultSecrets.includes(jwtSecret)) {
  console.warn('⚠️  JWT_SECRET default qiymatda! Production\'da xavfsiz secret key ishlating!');
  if (process.env.NODE_ENV === 'production') {
    console.error('❌ Production\'da default JWT_SECRET ishlatilmaydi! Server to\'xtatildi.');
    process.exit(1);
  }
} else {
  console.log('✅ JWT_SECRET to\'g\'ri sozlangan');
}

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB ulanish
const mongoURI = process.env.MONGO_URI;
if (!mongoURI) {
  console.warn('⚠️  MONGO_URI environment variable topilmadi. Standart MongoDB URI ishlatilmoqda.');
  console.warn('⚠️  MongoDB Cloud (Atlas) ishlatish uchun .env faylida MONGO_URI ni belgilang.');
}

mongoose.connect(mongoURI || 'mongodb://localhost:27017/alcohol_shop', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ MongoDB ulandi');
  if (mongoURI && mongoURI.includes('mongodb.net')) {
    console.log('✅ MongoDB Cloud (Atlas) ulanishi muvaffaqiyatli');
  }
})
.catch((err) => {
  console.error('❌ MongoDB xatolik:', err.message);
  console.error('❌ MongoDB Cloud ishlatayotgan bo\'lsangiz, MONGO_URI ni tekshiring.');
});

// Routes
app.use('/api/products', require('./routes/product'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/contact-messages', require('./routes/contactMessages'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/promocodes', require('./routes/promocodes'));
app.use('/api/notifications', require('./routes/notifications'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server ishlayapti' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint topilmadi' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Server xatolik', 
    error: process.env.NODE_ENV === 'development' ? err.message : undefined 
  });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🚀 Server ${PORT} portda ishlamoqda`);
});
