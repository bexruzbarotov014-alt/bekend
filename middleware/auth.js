// middleware/auth.js
const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  try {
    // Headerdan tokenni olish
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Token topilmadi, kirish rad etildi' });
    }

    // Tokenni tekshirish
    const jwtSecret = process.env.JWT_SECRET;
    
    // JWT_SECRET tekshiruvi
    if (!jwtSecret) {
      console.error('❌ JWT_SECRET topilmadi! .env faylida JWT_SECRET ni belgilang.');
      return res.status(500).json({ 
        message: 'Server sozlamasi noto\'g\'ri', 
        error: 'JWT_SECRET topilmadi' 
      });
    }
    
    // Default qiymatlarni tekshirish
    const defaultSecrets = [
      'your_secret_key_here',
      'your_super_secret_jwt_key_change_this_in_production',
      'change_this_secret_key'
    ];
    
    if (defaultSecrets.includes(jwtSecret) && process.env.NODE_ENV === 'production') {
      console.error('❌ Production\'da default JWT_SECRET ishlatilmoqda! Bu xavfsizlik muammosi!');
      return res.status(500).json({ 
        message: 'Server sozlamasi noto\'g\'ri', 
        error: 'Production\'da default JWT_SECRET ishlatilmaydi' 
      });
    }
    
    // Token tekshirish
    const decoded = jwt.verify(token, jwtSecret);
    
    // Foydalanuvchi ma'lumotlarini requestga qo'shish
    req.admin = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token muddati tugagan' });
    }
    res.status(401).json({ message: 'Token noto\'g\'ri' });
  }
};

module.exports = authMiddleware;